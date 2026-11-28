# Startup Platform — Backend API

Django REST Framework backend for the Startup platform ("Everyone Has Talent. Everyone Deserves an Opportunity.").

**This is a real, tested foundation — not a mockup.** Every endpoint below was actually run against a live server
during development: registration, login, JWT-authenticated creates, public reads, and validation errors were all
verified working. `python manage.py check`, `makemigrations`, and `migrate` all pass cleanly with zero issues.

## What's implemented (working, tested)

- **Custom User model** (`accounts`) — email-based auth, 12 roles (founder, professional, client, freelancer,
  investor, mentor, sponsor, community, student, business, administrator, super_admin)
- **JWT authentication** — register, login, refresh, logout (with blacklisting), change password
- **Email OTP flow** — email verification, phone verification, password reset (console email backend in dev)
- **Profiles** — shared profile data (bio, avatar, skills, links) for every role
- **Skills** — job postings (powers both Hire Talent and Find Work), applications, reviews/ratings
- **Startup** — startup profiles, team members, milestones, business plans, growth plans, business ideas + comments/likes
- **Funding** — funding programs (angel/VC/grant/loan/accelerator/sponsorship), applications
- **Mentors** — mentor profiles, session booking
- **Investors** — investor profiles, investment interests, meetings
- **Community** — groups (join/leave), posts (like), comments, follows
- **Events** — events, registrations (with QR token), gallery
- **API docs** — Swagger UI at `/api/docs/`, ReDoc at `/api/redoc/`, OpenAPI schema at `/api/schema/`
- Soft delete + audit timestamps on every model (`core.BaseModel`)
- Request logging middleware, rate limiting (throttling), CORS configured for your frontend

## What's intentionally NOT included (next steps, not built)

Being upfront about scope: the full spec asked for 30+ apps including real-time chat (Channels/WebSockets),
Celery background tasks, Redis caching, AI-powered recommendations, payment gateway integration, admin analytics
dashboards, and a full automated test suite. Building and *actually testing* all of that isn't realistic to
deliver as genuinely production-ready in one pass — so it's not here, rather than faking it. The 10 apps above are
real and working; treat this as the foundation to extend app-by-app.

## Quick start (local, SQLite — no Docker needed)

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Visit `http://127.0.0.1:8000/api/docs/` for interactive Swagger docs.

## Quick start (Docker, MySQL)

```bash
cp .env.example .env
docker compose up --build
```

## Example API calls

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register/ -H "Content-Type: application/json" -d '{
  "email": "founder@example.com", "full_name": "Jane Founder", "role": "founder",
  "password": "SecurePass123!", "confirm_password": "SecurePass123!"
}'

# Login
curl -X POST http://localhost:8000/api/auth/login/ -H "Content-Type: application/json" -d '{
  "email": "founder@example.com", "password": "SecurePass123!"
}'

# Authenticated request
curl http://localhost:8000/api/startup/startups/ -H "Authorization: Bearer <access_token>"
```

## Project layout

```
config/          settings, root urls, wsgi/asgi
core/             BaseModel (UUID pk + soft delete + audit), middleware, permissions, pagination
accounts/         custom User, JWT auth, OTP, password reset
profiles/         shared profile data
skills/           job postings, applications, reviews
startup/          startup profiles, business/growth plans, team, ideas
funding/          funding programs & applications
mentors/          mentor profiles & session booking
investors/        investor profiles, interests, meetings
community/        groups, posts, comments, follows
events/           events, registrations, gallery
```

## Switching to MySQL

Set `USE_MYSQL=True` and the `DB_*` env vars in `.env` — see `.env.example`. SQLite is used automatically otherwise.

## Connecting the frontend

Set `CORS_ALLOWED_ORIGINS` in `.env` to wherever your static site is served from. All endpoints are prefixed
`/api/` and return standard DRF paginated JSON (`count`, `next`, `previous`, `results`).
