from .config import ROLE_CONFIG, all_fields
from . import models as m
from .services import build_serializer, completed_keys, config_for, progress, role_profile


def _label(name):
    return name.replace("_", " ").replace("url", "URL").title().replace("Url", "URL")


def doc_json(d):
    return {
        "id": str(d.id), "kind": d.kind, "name": d.original_name, "size": d.size,
        "content_type": d.content_type, "uploaded_at": d.created_at,
        "download_url": f"/api/registrations/me/documents/{d.id}/download/",
    }


def present(reg):
    cfg = config_for(reg)
    profile = role_profile(reg)
    keys = completed_keys(reg)
    docs = list(reg.documents.all())
    fields = all_fields(reg.role)
    data = build_serializer(cfg["model"], fields)(profile).data if profile else {}
    steps, sections = [], []
    for i, s in enumerate(cfg["steps"], start=1):
        steps.append({
            "index": i, "key": s["key"], "title": s["title"], "kind": s["kind"], "completed": s["key"] in keys,
            "fields": s["fields"], "required": s["required"], "doc_kinds": s["docs"],
        })
        if s["kind"] == "data":
            sections.append({
                "key": s["key"], "title": s["title"], "completed": s["key"] in keys,
                "items": [{"field": f, "label": _label(f), "value": data.get(f), "required": f in s["required"]} for f in s["fields"]],
                "documents": [doc_json(d) for d in docs if d.kind in s["docs"]],
            })
    u = reg.user
    return {
        "registration": {
            "id": str(reg.id), "role": reg.role, "role_label": cfg["label"], "status": reg.status,
            "status_label": m.RegistrationStatus(reg.status).label, "current_step": reg.current_step,
            "total_steps": len(cfg["steps"]), "progress": progress(reg), "reference_id": reg.reference_id,
            "submitted_at": reg.submitted_at, "reviewed_at": reg.reviewed_at, "review_note": reg.review_note,
            "editable": reg.status != m.RegistrationStatus.UNDER_REVIEW,
        },
        "account": {
            "full_name": u.full_name, "email": u.email, "phone_number": u.phone_number or "",
            "country": u.country, "is_email_verified": u.is_email_verified,
        },
        "dashboard_path": cfg["dashboard"],
        "steps": steps, "data": data, "sections": sections, "documents": [doc_json(d) for d in docs],
    }
