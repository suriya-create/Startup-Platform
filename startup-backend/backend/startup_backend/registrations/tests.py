import io
import shutil
import tempfile

from django.core.files.storage import FileSystemStorage
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework.test import APIClient, APITestCase

from accounts.models import EmailOTP, User, UserRole

from . import models as m
from .config import ROLE_CONFIG

PW = "Str0ng-Passw0rd!"

SAMPLES = {
    "founder": {
        "profile": {"location": "Chennai", "professional_title": "CEO", "bio": "Builder", "linkedin_url": "https://linkedin.com/in/x", "website_url": "https://x.com"},
        "startup_info": {"startup_name": "Acme", "industry": "SaaS", "startup_stage": "mvp", "founded_date": "2025-01-31", "startup_description": "We build things", "startup_website": "https://acme.io", "startup_location": "Chennai"},
        "business_info": {"business_model": "B2B", "problem_statement": "p", "proposed_solution": "s", "target_audience": "t", "market_opportunity": "m", "competitors": "c", "revenue_model": "r"},
        "business_plan": {"executive_summary": "e", "vision_mission": "v", "products_services": "p", "marketing_strategy": "m", "business_strategy": "b", "financial_overview": "f"},
        "team": {"founder_details": "Me", "cofounder_details": "Co", "team_members": [{"name": "A", "role": "CTO", "email": "a@x.com"}], "team_roles": "r", "skills_experience": "s", "team_linkedin_profiles": ["https://linkedin.com/in/a"]},
        "funding": {"funding_requirement": "Seed", "funding_stage": "seed", "investment_amount": "500000.00", "current_funding_status": "none", "previous_investments": "", "use_of_funds": "Hiring"},
        "documents": {},
    },
    "professional": {
        "personal_profile": {"location": "Chennai", "professional_title": "Dev"},
        "professional_info": {"current_company": "Co", "years_experience": 3, "industry": "IT", "employment_status": "employed"},
        "skills_experience": {"skills": ["Python", "Django"], "work_experience": "3y"},
        "portfolio": {"portfolio_url": "https://p.dev", "github_url": "https://github.com/x"},
        "education": {"education": "Diploma", "certifications": "PCAP"},
        "career_preferences": {"preferred_roles": ["Backend"], "employment_type": "full_time", "preferred_locations": ["Chennai"], "expected_salary": "600000", "salary_currency": "INR", "notice_period": "30d"},
        "documents": {},
    },
    "freelancer": {
        "personal_profile": {"location": "Chennai", "professional_title": "Designer"},
        "freelance_info": {"business_name": "Solo", "years_freelancing": 2, "industry": "Design"},
        "services": {"services_offered": ["Logo", "UI"], "service_description": "d"},
        "skills_experience": {"skills": ["Figma"], "work_experience": "w"},
        "portfolio": {"portfolio_url": "https://p.dev", "project_examples": "x"},
        "pricing_availability": {"hourly_rate": "25", "project_rate": "500", "rate_currency": "USD", "availability": "20h/week", "preferred_work_type": "remote", "payment_preferences": "bank"},
        "documents": {},
    },
    "client": {
        "company_profile": {"company_name": "HireCo", "company_website": "https://h.co", "company_location": "Mumbai", "industry": "Retail", "company_size": "50", "professional_title": "HR"},
        "hiring_info": {"hiring_requirements": "Devs", "positions_open": 3},
        "job_details": {"job_title": "Dev", "job_description": "Build", "experience_level": "mid", "employment_type": "full_time", "salary_min": "100", "salary_max": "200", "work_location": "Mumbai"},
        "required_skills": {"required_skills": ["Python"]},
        "employment_preferences": {"work_mode": "hybrid", "benefits": "health"},
        "documents": {},
    },
    "investor": {
        "personal_profile": {"location": "Mumbai"},
        "investor_info": {"investor_type": "angel", "organization": "Org", "investment_experience": "5y"},
        "investment_preferences": {"startup_stages": ["seed"], "investment_location": "India", "previous_investments": "x"},
        "industry_preferences": {"preferred_industries": ["SaaS"]},
        "investment_range": {"min_investment": "10000", "max_investment": "50000", "investment_currency": "USD"},
        "portfolio": {"portfolio_website": "https://i.vc", "portfolio_description": "d"},
        "documents": {},
    },
    "mentor": {
        "personal_profile": {"location": "Pune", "professional_title": "CTO"},
        "professional_experience": {"current_organization": "Org", "years_experience": 12},
        "expertise": {"expertise": ["Cloud"], "industry_knowledge": ["Fintech"], "mentorship_topics": ["Scaling"]},
        "mentorship_preferences": {"mentorship_mode": "online", "mentorship_goals": "g"},
        "availability": {"availability": "weekends", "hours_per_week": 4, "time_zone": "IST"},
        "documents": {},
    },
    "sponsor": {
        "organization_profile": {"contact_person": "Pat", "organization_name": "SponsorCo", "organization_type": "corporate", "industry": "Finance", "website_url": "https://s.co", "location": "Delhi"},
        "sponsorship_info": {"sponsorship_type": "events", "sponsorship_description": "d"},
        "sponsorship_interests": {"preferred_programs": ["Hackathon"]},
        "budget_contributions": {"sponsorship_budget": "100000", "budget_currency": "INR", "contribution_type": "cash"},
        "benefits_preferences": {"sponsorship_benefits": "branding", "sponsorship_preferences": "p"},
        "documents": {},
    },
    "community": {
        "personal_profile": {"location": "Chennai"},
        "professional_interests": {"interests": ["AI"], "industry": "IT"},
        "skills": {"skills": ["Python"]},
        "community_preferences": {"community_groups": ["Builders"], "preferred_activities": ["Meetups"]},
    },
}
DASHBOARDS = {"founder": "/founder-dashboard", "professional": "/professional-dashboard", "freelancer": "/freelancer-dashboard",
              "client": "/employer-dashboard", "investor": "/investor-dashboard", "mentor": "/mentor-dashboard",
              "sponsor": "/sponsor-dashboard", "community": "/community-dashboard"}
FOUNDER_KEYS = ["register", "verify_email", "profile", "startup_info", "business_info", "business_plan", "team", "funding", "documents", "review", "submitted"]


def png_bytes():
    buf = io.BytesIO(); Image.new("RGB", (4, 4), "red").save(buf, "PNG"); return buf.getvalue()


class Base(APITestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self._old = m.RegistrationDocument._meta.get_field("file").storage
        m.RegistrationDocument._meta.get_field("file").storage = FileSystemStorage(location=self.tmp)

    def tearDown(self):
        m.RegistrationDocument._meta.get_field("file").storage = self._old
        shutil.rmtree(self.tmp, ignore_errors=True)

    def signup(self, role, email=None, verify=True):
        email = email or f"{role}-{User.objects.count()}@example.com"
        c = APIClient()
        r = c.post("/api/auth/register/", {"email": email, "full_name": "Test User", "phone_number": "9999999999", "role": role,
                                           "password": PW, "confirm_password": PW}, format="json")
        self.assertEqual(r.status_code, 201, r.content)
        c.credentials(HTTP_AUTHORIZATION="Bearer " + r.data["access"])
        if verify:
            code = EmailOTP.objects.filter(user__email=email, purpose="email_verify").latest("created_at").code
            v = APIClient().post("/api/auth/otp/verify/", {"email": email, "code": code, "purpose": "email_verify"}, format="json")
            self.assertEqual(v.status_code, 200, v.content)
        return c, email

    def put_step(self, c, key, data, complete=True):
        return c.put(f"/api/registrations/me/steps/{key}/", {"data": data, "complete": complete}, format="json")


class AllRolesFlowTests(Base):
    def test_every_role_full_journey(self):
        for role, samples in SAMPLES.items():
            with self.subTest(role=role):
                c, email = self.signup(role, verify=False)
                start = c.post("/api/registrations/me/start/")
                self.assertEqual(start.status_code, 201, start.content)
                self.assertEqual(start.data["registration"]["status"], "email_verification_pending")
                self.assertEqual(start.data["registration"]["total_steps"], len(ROLE_CONFIG[role]["steps"]))
                first_data = next(k for k, v in samples.items())
                # nothing can be saved before the email is verified
                self.assertEqual(self.put_step(c, first_data, samples[first_data]).status_code, 403)
                code = EmailOTP.objects.filter(user__email=email, purpose="email_verify").latest("created_at").code
                self.assertEqual(APIClient().post("/api/auth/otp/verify/", {"email": email, "code": code, "purpose": "email_verify"}, format="json").status_code, 200)
                me = c.get("/api/registrations/me/")
                self.assertEqual(me.data["registration"]["status"], "not_started")
                last = 0
                for key, data in samples.items():
                    r = self.put_step(c, key, data)
                    self.assertEqual(r.status_code, 200, f"{role}/{key}: {r.content}")
                    prog = r.data["registration"]["progress"]
                    self.assertGreaterEqual(prog, last); last = prog
                # progress survives a "refresh" (fresh GET) and data is saved per role
                again = c.get("/api/registrations/me/")
                self.assertEqual(again.data["registration"]["status"], "in_progress")
                for key, data in samples.items():
                    sec = next(s for s in again.data["sections"] if s["key"] == key)
                    self.assertTrue(sec["completed"], f"{role}/{key}")
                    saved = {i["field"]: i["value"] for i in sec["items"]}
                    for f, v in data.items():
                        if isinstance(v, (str, list, int)) and f not in ("founded_date",) and not str(v).replace(".", "").isdigit():
                            self.assertEqual(saved[f], v, f"{role}.{f}")
                # submit: SUBMITTED with a reference id, never auto-approved
                sub = c.post("/api/registrations/me/submit/")
                self.assertEqual(sub.status_code, 200, sub.content)
                self.assertEqual(sub.data["registration"]["status"], "submitted")
                self.assertTrue(sub.data["registration"]["reference_id"].startswith("SP-"))
                self.assertNotEqual(sub.data["registration"]["status"], "approved")
                self.assertEqual(sub.data["registration"]["progress"], 100)
                self.assertEqual(sub.data["dashboard_path"], DASHBOARDS[role])
                self.assertEqual(c.post("/api/registrations/me/submit/").status_code, 409)
                # Edit Details after submission, no re-registration
                key, data = next((k, d) for k, d in samples.items() if d)
                field = next(f for f, v in data.items() if isinstance(v, str) and not v.replace(".", "").isdigit() and not v.startswith("http") and f != "founded_date" and v)
                ed = c.patch("/api/registrations/me/details/", {"data": {field: "Updated value"}, "account": {"full_name": "New Name"}}, format="json")
                self.assertEqual(ed.status_code, 200, ed.content)
                self.assertEqual(ed.data["account"]["full_name"], "New Name")
                got = {i["field"]: i["value"] for s in c.get("/api/registrations/me/").data["sections"] for i in s["items"]}
                self.assertEqual(got[field], "Updated value")
                self.assertEqual(c.get("/api/registrations/me/").data["registration"]["status"], "submitted")

    def test_founder_has_exact_eleven_steps(self):
        self.assertEqual([s["key"] for s in ROLE_CONFIG["founder"]["steps"]], FOUNDER_KEYS)
        counts = {r: len(c["steps"]) for r, c in ROLE_CONFIG.items()}
        self.assertEqual(counts, {"founder": 11, "professional": 11, "freelancer": 11, "client": 10, "investor": 11, "mentor": 10, "sponsor": 10, "community": 8})


class ValidationTests(Base):
    def setUp(self):
        super().setUp()
        self.c, _ = self.signup("founder"); self.c.post("/api/registrations/me/start/")

    def test_required_fields_block_continue_but_draft_saves(self):
        bad = self.put_step(self.c, "startup_info", {"industry": "SaaS"})
        self.assertEqual(bad.status_code, 400)
        self.assertIn("startup_name", bad.data)
        draft = self.put_step(self.c, "startup_info", {"industry": "SaaS"}, complete=False)
        self.assertEqual(draft.status_code, 200)
        self.assertFalse(next(s for s in draft.data["steps"] if s["key"] == "startup_info")["completed"])
        self.assertEqual(draft.data["data"]["industry"], "SaaS")

    def test_bad_input_rejected(self):
        self.assertEqual(self.put_step(self.c, "profile", {"linkedin_url": "not a url", "location": "x", "professional_title": "y"}).status_code, 400)
        self.assertEqual(self.put_step(self.c, "funding", {"investment_amount": "-5"}, complete=False).status_code, 400)
        self.assertEqual(self.put_step(self.c, "profile", {"hacker_field": "x"}, complete=False).status_code, 400)
        self.assertEqual(self.put_step(self.c, "no_such_step", {}).status_code, 404)
        self.assertEqual(self.put_step(self.c, "team", {"team_members": [{"name": "A", "evil": "x"}]}, complete=False).status_code, 400)

    def test_html_is_stripped(self):
        r = self.put_step(self.c, "profile", {"location": "L", "professional_title": "T", "bio": "<script>alert(1)</script><b>Hi</b>"})
        self.assertEqual(r.status_code, 200)
        self.assertNotIn("<", r.data["data"]["bio"])

    def test_submit_lists_missing(self):
        r = self.c.post("/api/registrations/me/submit/")
        self.assertEqual(r.status_code, 400)
        self.assertIn("startup_info", r.data["missing"])

    def test_investor_range_order(self):
        c, _ = self.signup("investor"); c.post("/api/registrations/me/start/")
        r = self.put_step(c, "investment_range", {"min_investment": "500", "max_investment": "100"}, complete=False)
        self.assertEqual(r.status_code, 400)

    def test_non_registrable_role_cannot_start(self):
        c, _ = self.signup("student")
        self.assertEqual(c.post("/api/registrations/me/start/").status_code, 400)


class SecurityTests(Base):
    def test_unauthenticated_blocked(self):
        c = APIClient()
        for url in ("/api/registrations/me/", "/api/registrations/me/documents/"):
            self.assertEqual(c.get(url).status_code, 401)
        self.assertEqual(c.post("/api/registrations/me/start/").status_code, 401)

    def test_cannot_self_assign_admin_role(self):
        r = APIClient().post("/api/auth/register/", {"email": "evil@example.com", "full_name": "E", "role": "super_admin", "password": PW, "confirm_password": PW}, format="json")
        self.assertEqual(r.status_code, 400)
        c, _ = self.signup("community")
        c.patch("/api/auth/me/", {"role": "super_admin", "full_name": "Still Me"}, format="json")
        u = User.objects.get(email=_)
        self.assertEqual(u.role, "community"); self.assertEqual(u.full_name, "Still Me")

    def test_users_cannot_see_or_touch_each_others_data(self):
        a, _ = self.signup("founder", "a@example.com"); b, _ = self.signup("founder", "b@example.com")
        a.post("/api/registrations/me/start/"); b.post("/api/registrations/me/start/")
        self.put_step(a, "profile", {"location": "A-City", "professional_title": "A-Title"})
        up = a.post("/api/registrations/me/documents/", {"kind": "profile_photo", "file": SimpleUploadedFile("p.png", png_bytes(), "image/png")}, format="multipart")
        self.assertEqual(up.status_code, 201, up.content)
        doc = up.data["id"]
        mine = b.get("/api/registrations/me/").data
        self.assertEqual(mine["data"]["location"], "")
        self.assertEqual(mine["documents"], [])
        self.assertEqual(b.get(f"/api/registrations/me/documents/{doc}/download/").status_code, 404)
        self.assertEqual(b.delete(f"/api/registrations/me/documents/{doc}/").status_code, 404)
        b.patch("/api/registrations/me/details/", {"data": {"location": "B-City"}}, format="json")
        self.assertEqual(a.get("/api/registrations/me/").data["data"]["location"], "A-City")
        self.assertEqual(a.get(f"/api/registrations/me/documents/{doc}/download/").status_code, 200)
        # every private endpoint is scoped to request.user: there is no id-in-URL route to someone else's registration
        self.assertEqual(APIClient().get(f"/api/registrations/me/documents/{doc}/download/").status_code, 401)

    def test_only_admin_can_review(self):
        c, email = self.signup("mentor"); c.post("/api/registrations/me/start/")
        reg = User.objects.get(email=email).registration
        self.assertEqual(c.patch(f"/api/registrations/admin/{reg.id}/status/", {"status": "approved"}, format="json").status_code, 403)
        admin = User.objects.create_user("admin@example.com", PW, full_name="Admin", role=UserRole.ADMIN, is_email_verified=True)
        ac = APIClient(); ac.force_authenticate(admin)
        self.assertEqual(ac.patch(f"/api/registrations/admin/{reg.id}/status/", {"status": "approved"}, format="json").status_code, 409)  # not submitted yet


class ReviewLifecycleTests(Base):
    def test_status_lifecycle_never_auto_approves(self):
        c, email = self.signup("community"); c.post("/api/registrations/me/start/")
        for k, d in SAMPLES["community"].items():
            self.put_step(c, k, d)
        self.assertEqual(c.post("/api/registrations/me/submit/").data["registration"]["status"], "submitted")
        reg = User.objects.get(email=email).registration
        admin = User.objects.create_user("admin2@example.com", PW, full_name="Admin", role=UserRole.ADMIN, is_email_verified=True)
        ac = APIClient(); ac.force_authenticate(admin)
        url = f"/api/registrations/admin/{reg.id}/status/"
        self.assertEqual(ac.patch(url, {"status": "under_review"}, format="json").status_code, 200)
        self.assertEqual(self.put_step(c, "skills", {"skills": ["Go"]}).status_code, 409)  # locked while under review
        self.assertEqual(ac.patch(url, {"status": "rejected", "note": "Need more info"}, format="json").status_code, 200)
        self.assertEqual(c.get("/api/registrations/me/").data["registration"]["review_note"], "Need more info")
        self.assertEqual(ac.patch(url, {"status": "submitted"}, format="json").status_code, 400)
        self.assertEqual(c.post("/api/registrations/me/submit/").data["registration"]["status"], "submitted")  # resubmit after rejection
        self.assertEqual(ac.patch(url, {"status": "approved"}, format="json").status_code, 200)
        self.assertEqual(c.get("/api/registrations/me/").data["registration"]["status"], "approved")


class DocumentTests(Base):
    def setUp(self):
        super().setUp()
        self.c, _ = self.signup("founder"); self.c.post("/api/registrations/me/start/")

    def up(self, kind, name, content, ctype="application/octet-stream"):
        return self.c.post("/api/registrations/me/documents/", {"kind": kind, "file": SimpleUploadedFile(name, content, ctype)}, format="multipart")

    def test_valid_and_invalid_uploads(self):
        self.assertEqual(self.up("profile_photo", "a.png", png_bytes()).status_code, 201)
        self.assertEqual(self.up("profile_photo", "a.exe", b"MZ....").status_code, 400)
        self.assertEqual(self.up("profile_photo", "a.png", b"not really a png").status_code, 400)
        self.assertEqual(self.up("pitch_deck", "d.pdf", b"not a pdf").status_code, 400)
        self.assertEqual(self.up("pitch_deck", "d.pdf", b"%PDF-1.4 hello").status_code, 201)
        self.assertEqual(self.up("pitch_deck", "big.pdf", b"%PDF-1.4" + b"0" * (11 * 1024 * 1024)).status_code, 400)
        self.assertEqual(self.up("resume", "r.pdf", b"%PDF-1.4 x").status_code, 400)  # kind not part of the founder flow
        self.assertEqual(self.up("bogus", "r.pdf", b"%PDF-1.4 x").status_code, 400)
        self.assertEqual(self.c.post("/api/registrations/me/documents/", {"kind": "pitch_deck"}, format="multipart").status_code, 400)

    def test_single_kind_replaces_and_download_and_delete(self):
        first = self.up("profile_photo", "a.png", png_bytes()).data["id"]
        second = self.up("profile_photo", "b.png", png_bytes()).data["id"]
        ids = [d["id"] for d in self.c.get("/api/registrations/me/documents/").data]
        self.assertEqual(ids, [second]); self.assertNotEqual(first, second)
        dl = self.c.get(f"/api/registrations/me/documents/{second}/download/")
        self.assertEqual(dl.status_code, 200); self.assertEqual(dl["X-Content-Type-Options"], "nosniff")
        dl.close()  # the test client never closes streamed files; Windows then refuses to delete them
        self.assertEqual(self.c.delete(f"/api/registrations/me/documents/{second}/").status_code, 204)
        self.assertEqual(self.c.get("/api/registrations/me/documents/").data, [])

    def test_delete_survives_a_locked_file(self):
        from unittest import mock
        doc = self.up("profile_photo", "a.png", png_bytes()).data["id"]
        with mock.patch.object(FileSystemStorage, "delete", side_effect=PermissionError("in use")):
            self.assertEqual(self.c.delete(f"/api/registrations/me/documents/{doc}/").status_code, 204)
        self.assertEqual(self.c.get("/api/registrations/me/documents/").data, [])
        with mock.patch.object(FileSystemStorage, "delete", side_effect=PermissionError("in use")):
            self.up("profile_photo", "b.png", png_bytes())
            self.assertEqual(self.up("profile_photo", "c.png", png_bytes()).status_code, 201)  # replacing also survives

    def test_uploads_need_verified_email(self):
        c, _ = self.signup("founder", "unverified@example.com", verify=False); c.post("/api/registrations/me/start/")
        r = c.post("/api/registrations/me/documents/", {"kind": "profile_photo", "file": SimpleUploadedFile("a.png", png_bytes(), "image/png")}, format="multipart")
        self.assertEqual(r.status_code, 403)
