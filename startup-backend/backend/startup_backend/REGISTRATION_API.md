# Registration API (new `registrations` app)

All endpoints need `Authorization: Bearer <access token>` and only ever act on the signed-in user's own data.

| Method | URL | Purpose |
|---|---|---|
| GET | /api/registrations/me/ | View Details: status, progress %, steps, saved data, sections, documents, dashboard_path |
| POST | /api/registrations/me/start/ | Create the registration for the user's role (safe to call again) |
| PUT | /api/registrations/me/steps/<step_key>/ | Save & continue. Body `{"data": {...}, "complete": true}` (`false` = save draft) |
| PATCH | /api/registrations/me/details/ | Edit Details. Body `{"data": {...}, "account": {"full_name": ...}}` |
| POST | /api/registrations/me/submit/ | Submit (status becomes `submitted`, reference id issued) |
| GET/POST | /api/registrations/me/documents/ | List / upload (multipart: `kind`, `file`) |
| DELETE | /api/registrations/me/documents/<id>/ | Remove a document |
| GET | /api/registrations/me/documents/<id>/download/ | Authenticated download (files are not publicly served) |
| PATCH | /api/registrations/admin/<registration_id>/status/ | Admin only: `under_review` / `approved` / `rejected` (+ `note`) |

Roles: founder, professional, freelancer, client (= Hire Talent / Employer), investor, mentor, sponsor, community.
Step keys per role: see `registrations/config.py` (also returned in `GET /me/` -> `steps`).
Statuses: not_started, in_progress, email_verification_pending, profile_incomplete, submitted, under_review, approved, rejected.

Security changes in `accounts`: sign-up can no longer assign administrator/super_admin, and `role` can no longer be changed through PATCH /api/auth/me/.
