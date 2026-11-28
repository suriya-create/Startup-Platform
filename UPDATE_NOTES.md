# Startup Project - Update Notes

## What changed in this version
**Frontend (startup-website-react-updated/frontend/react-app)**
- Removed: Ask AI floating button, `.site-nav .navbar-top::before`, the whole top bar (logo-top).
- Removed nav links: Home, Pricing, Documentation, Features, Login (Sign In) and the Ask AI buttons.
- Removed pages: Home, Pricing, Documentation, Features, Login, /ask-ai, /ai-get-started.
- `/` now redirects to `/about-us`. Protected pages redirect to `/get-started`.
- Clean source restored (no Git conflict markers).

**Backend (startup-backend/backend/startup_backend)**
- New `registrations` app: shared Registration model + 8 role profile models, step saving,
  progress/status tracking, submit, View/Edit details API, secure document uploads,
  admin review endpoint. See `REGISTRATION_API.md`. 16 automated tests included.
- Security fix: sign-up can no longer assign admin roles; `role` can't be changed via /auth/me/.

## Not done yet (next phases)
Get Started -> Sign Up / Sign In page, the 8 registration wizards connected to the new API,
role dashboards (View/Edit Details), Sign Out menu, Freelancer dashboard page.

## How to run (keep your own .env, venv and node_modules)
Backend (CMD 1):
    cd startup-backend\backend\startup_backend
    venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py test registrations
    python manage.py runserver 8000
Frontend (CMD 2):
    cd startup-website-react-updated\frontend\react-app
    npm install
    npm run dev

## Not included on purpose
`.env` (your secrets), `venv`, `node_modules`, `db.sqlite3` (your data), `.git`.
Copy `.env.example` to `.env` if you don't have one.
