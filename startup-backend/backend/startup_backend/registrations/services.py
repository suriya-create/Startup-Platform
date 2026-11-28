import logging
import os
import secrets
from decimal import Decimal

from django.db import models as dj
from django.utils import timezone
from django.utils.html import strip_tags
from rest_framework import serializers

from . import models as m
from .config import DOC_KINDS, MAX_DOCS_PER_KIND, ROLE_CONFIG, all_fields, get_step

log = logging.getLogger(__name__)
TEAM_KEYS = {"name", "role", "email", "linkedin", "skills"}
EMPTY = (None, "", [], {})


class RegistrationError(Exception):
    def __init__(self, detail, status=400):
        self.detail, self.status = detail, status


# ---------------------------------------------------------------- state
def config_for(reg):
    return ROLE_CONFIG[reg.role]


def role_profile(reg, create=False):
    model = config_for(reg)["model"]
    try:
        return model.objects.get(registration=reg)
    except model.DoesNotExist:
        if not create:
            return None
        return model.objects.create(registration=reg, user=reg.user)


def start_registration(user):
    if user.role not in ROLE_CONFIG:
        raise RegistrationError({"role": "This account type does not have a registration process."}, 400)
    reg, _ = m.Registration.objects.get_or_create(user=user, defaults={"role": user.role})
    if reg.role != user.role:  # account role is fixed at sign-up; keep registration consistent with it
        raise RegistrationError({"role": "Registration role does not match the account role."}, 409)
    role_profile(reg, create=True)
    sync_status(reg)
    return reg


def completed_keys(reg):
    keys = {s["key"] for s in config_for(reg)["steps"] if s["key"] in set(reg.completed_steps or [])}
    keys.add("register")
    if reg.user.is_email_verified:
        keys.add("verify_email")
    if reg.status in m.LOCKED_STATUSES:
        keys.update({"review", "submitted"})
    return keys


def data_steps(reg):
    return [s for s in config_for(reg)["steps"] if s["kind"] == "data"]


def sync_status(reg):
    """Derive the in-progress status. Never touches submitted/under_review/approved/rejected."""
    if reg.status in m.LOCKED_STATUSES:
        return reg
    done = set(reg.completed_steps or [])
    steps = data_steps(reg)
    if not reg.user.is_email_verified:
        new = m.RegistrationStatus.EMAIL_PENDING
    elif not any(s["key"] in done for s in steps):
        new = m.RegistrationStatus.NOT_STARTED
    elif steps and steps[0]["key"] not in done:
        new = m.RegistrationStatus.PROFILE_INCOMPLETE
    else:
        new = m.RegistrationStatus.IN_PROGRESS
    steps_all = config_for(reg)["steps"]
    keys = completed_keys(reg)
    nxt = next((i for i, s in enumerate(steps_all, 1) if s["key"] not in keys), len(steps_all))
    if reg.status != new or reg.current_step != nxt:
        reg.status, reg.current_step = new, nxt
        reg.save(update_fields=["status", "current_step", "updated_at"])
    return reg


def progress(reg):
    steps = config_for(reg)["steps"]
    return round(100 * len(completed_keys(reg)) / len(steps))


# ---------------------------------------------------------------- validation
def _clean(value):
    if isinstance(value, str):
        return strip_tags(value).strip()
    if isinstance(value, list):
        return [_clean(v) for v in value]
    if isinstance(value, dict):
        return {k: _clean(v) for k, v in value.items()}
    return value


def build_serializer(model, fields):
    declared = {}
    for name in fields:
        mf = model._meta.get_field(name)
        if isinstance(mf, dj.JSONField):
            if name == "team_members":
                child = serializers.DictField(child=serializers.CharField(allow_blank=True, max_length=300))
                declared[name] = serializers.ListField(child=child, required=False, max_length=30)
            elif name == "team_linkedin_profiles":
                declared[name] = serializers.ListField(child=serializers.URLField(max_length=300), required=False, max_length=30)
            else:
                declared[name] = serializers.ListField(child=serializers.CharField(max_length=150), required=False, max_length=50)
    meta = type("Meta", (), {"model": model, "fields": list(fields)})

    def validate_team_members(self, value):
        for member in value:
            bad = set(member) - TEAM_KEYS
            if bad:
                raise serializers.ValidationError(f"Unknown team member field(s): {', '.join(sorted(bad))}.")
        return value

    def validate(self, attrs):
        for k, v in attrs.items():
            if isinstance(v, Decimal) and v < 0:
                raise serializers.ValidationError({k: "Must not be negative."})
            if k == "years_experience" and v is not None and v > 80:
                raise serializers.ValidationError({k: "Enter a realistic number of years."})
        return attrs

    return type("StepSerializer", (serializers.ModelSerializer,), {"Meta": meta, "validate_team_members": validate_team_members, "validate": validate, **declared})


def _is_empty(v):
    return v in EMPTY


def validate_and_save(reg, fields, required, data, enforce_required):
    """Validate `data` against `fields` (only), save onto the role profile and return it."""
    unknown = set(data) - set(fields)
    if unknown:
        raise RegistrationError({k: "This field is not part of this step." for k in sorted(unknown)})
    profile = role_profile(reg, create=True)
    ser = build_serializer(config_for(reg)["model"], fields)(profile, data=_clean(data), partial=True)
    if not ser.is_valid():
        raise RegistrationError(ser.errors)
    merged = {f: ser.validated_data.get(f, getattr(profile, f)) for f in fields}
    if enforce_required:
        missing = {f: "This field is required." for f in required if _is_empty(merged.get(f))}
        if missing:
            raise RegistrationError(missing)
    _cross_check(reg.role, {**{f: getattr(profile, f) for f in all_fields(reg.role)}, **ser.validated_data})
    ser.save()
    return profile


def _cross_check(role, v):
    pairs = {"investor": ("min_investment", "max_investment"), "client": ("salary_min", "salary_max")}
    if role in pairs:
        lo, hi = (v.get(pairs[role][0]), v.get(pairs[role][1]))
        if lo is not None and hi is not None and lo > hi:
            raise RegistrationError({pairs[role][1]: "Maximum must be greater than or equal to the minimum."})


def save_step(reg, key, data, complete=True):
    if reg.user.role != reg.role:
        raise RegistrationError({"detail": "Role mismatch."}, 409)
    _, st = get_step(reg.role, key)
    if st is None or st["kind"] != "data":
        raise RegistrationError({"detail": "Unknown step."}, 404)
    if not reg.user.is_email_verified:
        raise RegistrationError({"detail": "Verify your email before continuing."}, 403)
    if reg.status == m.RegistrationStatus.UNDER_REVIEW:
        raise RegistrationError({"detail": "This registration is locked while it is under review."}, 409)
    if st["fields"]:
        validate_and_save(reg, st["fields"], st["required"], data, enforce_required=complete)
    elif data:
        raise RegistrationError({"detail": "This step only accepts file uploads."})
    done = set(reg.completed_steps or [])
    if complete:
        done.add(key)
    else:
        done.discard(key)
    reg.completed_steps = [s["key"] for s in config_for(reg)["steps"] if s["key"] in done]
    reg.save(update_fields=["completed_steps", "updated_at"])
    return sync_status(reg)


def update_details(reg, data, account=None):
    """Edit saved details after (or before) submission. Required fields can't be blanked."""
    if not reg.user.is_email_verified:
        raise RegistrationError({"detail": "Verify your email first."}, 403)
    allowed = all_fields(reg.role)
    required = {f for s in data_steps(reg) for f in s["required"]}
    if data:
        blanked = {f: "This field is required." for f in data if f in required and _is_empty(data[f])}
        if blanked:
            raise RegistrationError(blanked)
        unknown = set(data) - set(allowed)
        if unknown:
            raise RegistrationError({k: "Unknown field." for k in sorted(unknown)})
        validate_and_save(reg, [f for f in allowed if f in data], [], data, enforce_required=False)
    if account:
        user = reg.user
        errs = {}
        for k in ("full_name", "phone_number", "country"):
            if k in account:
                v = _clean(account[k]) if isinstance(account[k], str) else account[k]
                if k == "full_name" and not v:
                    errs[k] = "This field is required."
                elif isinstance(v, str) and len(v) > (150 if k == "full_name" else 100 if k == "country" else 20):
                    errs[k] = "Too long."
                else:
                    setattr(user, k, v)
        if set(account) - {"full_name", "phone_number", "country"}:
            errs["account"] = "Only full_name, phone_number and country can be edited here."
        if errs:
            raise RegistrationError(errs)
        user.save(update_fields=[k for k in account if k in ("full_name", "phone_number", "country")])
    reg.save(update_fields=["updated_at"])
    return reg


def submit(reg):
    if not reg.user.is_email_verified:
        raise RegistrationError({"detail": "Verify your email before submitting."}, 403)
    if reg.status in (m.RegistrationStatus.SUBMITTED, m.RegistrationStatus.UNDER_REVIEW, m.RegistrationStatus.APPROVED):
        raise RegistrationError({"detail": "This registration has already been submitted."}, 409)
    profile = role_profile(reg, create=True)
    problems = {}
    for s in data_steps(reg):
        missing = [f for f in s["required"] if _is_empty(getattr(profile, f))]
        if missing:
            problems[s["key"]] = missing
    if problems:
        raise RegistrationError({"detail": "Some required information is missing.", "missing": problems})
    reg.completed_steps = [s["key"] for s in data_steps(reg)]
    reg.status = m.RegistrationStatus.SUBMITTED
    reg.submitted_at = timezone.now()
    if not reg.reference_id:
        for _ in range(5):
            ref = f"SP-{reg.role[:3].upper()}-{timezone.now():%Y}-{secrets.token_hex(4).upper()}"
            if not m.Registration.all_objects.filter(reference_id=ref).exists():
                reg.reference_id = ref
                break
    reg.reviewed_at, reg.reviewed_by = None, None
    reg.save()
    sync_status(reg)
    return reg


def set_review_status(reg, new_status, reviewer, note=""):
    allowed = {m.RegistrationStatus.UNDER_REVIEW, m.RegistrationStatus.APPROVED, m.RegistrationStatus.REJECTED}
    if new_status not in allowed:
        raise RegistrationError({"status": f"Must be one of: {', '.join(sorted(allowed))}."})
    if reg.status == m.RegistrationStatus.NOT_STARTED or reg.submitted_at is None:
        raise RegistrationError({"detail": "Only submitted registrations can be reviewed."}, 409)
    reg.status, reg.reviewed_by, reg.reviewed_at, reg.review_note = new_status, reviewer, timezone.now(), _clean(note)[:2000]
    reg.save()
    return reg


# ---------------------------------------------------------------- documents
def delete_document(doc):
    """Remove the record first, then the file. A locked file (Windows keeps just-opened files
    locked) must never turn the user's delete into a server error."""
    storage, name = doc.file.storage, doc.file.name
    doc.delete()
    try:
        storage.delete(name)
    except OSError:
        log.warning("Could not remove stored file %s (it may be in use); it can be cleaned up later.", name)


def _sniff_ok(ext, head):
    if ext == ".pdf": return head.startswith(b"%PDF-")
    if ext in (".docx", ".pptx"): return head.startswith(b"PK")
    if ext in (".doc", ".ppt"): return head.startswith(b"\xd0\xcf\x11\xe0")
    return True  # images are verified with Pillow below


def add_document(reg, kind, upload):
    rules = DOC_KINDS.get(kind)
    allowed_kinds = {d for s in config_for(reg)["steps"] for d in s["docs"]}
    if rules is None or kind not in allowed_kinds:
        raise RegistrationError({"kind": "Unsupported document type for this registration."})
    if not reg.user.is_email_verified:
        raise RegistrationError({"detail": "Verify your email before uploading files."}, 403)
    if reg.status == m.RegistrationStatus.UNDER_REVIEW:
        raise RegistrationError({"detail": "Documents are locked while under review."}, 409)
    ext = os.path.splitext(upload.name)[1].lower()
    if ext not in rules["exts"]:
        raise RegistrationError({"file": f"Allowed file types: {', '.join(sorted(rules['exts']))}."})
    if upload.size > rules["max_mb"] * 1024 * 1024:
        raise RegistrationError({"file": f"File is too large (max {rules['max_mb']} MB)."})
    if upload.size == 0:
        raise RegistrationError({"file": "File is empty."})
    head = upload.read(8); upload.seek(0)
    if not _sniff_ok(ext, head):
        raise RegistrationError({"file": "File content does not match its extension."})
    if rules.get("image") or ext in (".jpg", ".jpeg", ".png", ".webp"):
        from PIL import Image
        try:
            Image.open(upload).verify()
        except Exception:
            raise RegistrationError({"file": "Not a valid image."})
        finally:
            upload.seek(0)
    existing = reg.documents.filter(kind=kind)
    if rules["single"]:
        for old in list(existing):
            delete_document(old)
    elif existing.count() >= MAX_DOCS_PER_KIND:
        raise RegistrationError({"file": f"You can upload at most {MAX_DOCS_PER_KIND} files of this type."})
    name = os.path.basename(upload.name)[:200]
    return m.RegistrationDocument.objects.create(
        registration=reg, kind=kind, file=upload, original_name=_clean(name),
        content_type=(upload.content_type or "")[:100], size=upload.size,
    )
