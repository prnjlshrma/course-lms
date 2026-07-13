# LearnPath — LMS (Learning Management System)

A full-featured Learning Management System built as a Python developer portfolio project. Flask + SQLAlchemy backend, React + Vite frontend.

## Run & Operate

- `cd /home/runner/workspace && python -m flask_lms.main` — Flask API server (port 8080, serves `/api`)
- `pnpm --filter @workspace/lms-frontend run dev` — React frontend (served at `/`)
- `python -m flask_lms.seed` — Reseed the database with demo data (drops & recreates all tables)
- `pnpm --filter @workspace/api-spec run codegen` — Regenerate React Query hooks from OpenAPI spec

## Demo Accounts

| Role       | Email                  | Password     |
|------------|------------------------|--------------|
| Admin      | admin@lms.dev          | admin123     |
| Instructor | sarah@lms.dev          | password123  |
| Student    | alice@lms.dev          | password123  |

## Stack

- **Backend:** Python 3.13, Flask 3, SQLAlchemy 2, Flask-SQLAlchemy, PyJWT, Werkzeug
- **Database:** SQLite (dev) — SQLAlchemy makes it trivially switchable to MySQL (set `LMS_DATABASE_URL=mysql+pymysql://...`)
- **Frontend:** React 18, Vite, TypeScript, TanStack React Query, wouter, Tailwind CSS, shadcn/ui
- **API Contract:** OpenAPI 3.1 spec → Orval codegen → typed React Query hooks

## Where things live

```
flask_lms/              # Flask application package
  app.py                # Application factory (create_app)
  config.py             # Config (DATABASE_URL, JWT secrets, PORT)
  models.py             # SQLAlchemy models: User, Course, Lesson, Enrollment, Assignment, Submission, Resume
  auth.py               # JWT helpers + require_auth / require_role decorators
  seed.py               # Demo data seeder
  main.py               # Entry point
  routes/
    auth.py             # POST /api/auth/register, /login, GET /api/auth/me
    courses.py          # CRUD /api/courses + /api/courses/{id}/lessons
    enrollments.py      # /api/enrollments + progress updates
    assignments.py      # /api/assignments + /api/submissions
    users.py            # /api/users CRUD
    dashboard.py        # /api/dashboard/stats, /api/dashboard/student
    resume.py           # /api/resume CRUD

lib/api-spec/openapi.yaml     # Single source of truth for all API contracts
lib/api-client-react/         # Generated React Query hooks (from codegen)
artifacts/lms-frontend/src/   # React frontend
```

## Architecture Decisions

- **SQLAlchemy over raw SQL** — ORM provides clean model definitions, relationship management, and one-line database switching (SQLite ↔ MySQL ↔ PostgreSQL via connection string)
- **JWT in localStorage** — stateless auth; token sent as `Authorization: Bearer <token>` on every API request
- **OpenAPI-first contract** — spec written first, hooks generated via Orval; frontend never guesses API shape
- **SQLite default, MySQL-ready** — set `LMS_DATABASE_URL=mysql+pymysql://user:pass@host/dbname` to switch; no code changes needed
- **Role-based access** — three roles (student/instructor/admin) enforced in both Flask decorators and React UI routing

## To switch to MySQL

1. Install: `pip install pymysql`
2. Set env var: `LMS_DATABASE_URL=mysql+pymysql://user:password@host:3306/lms_db`
3. Create the MySQL database, then run: `python -m flask_lms.seed`

## Features

- **Students:** Browse/search courses, enroll, track progress, submit assignments, build resume/profile
- **Instructors:** Create/edit courses, manage lessons, create assignments, grade submissions
- **Admins:** Platform stats dashboard, user management
- **Resume Builder:** Structured profile with headline, summary, skills, experience, education, certifications, LinkedIn/GitHub/portfolio links

## User Preferences

_Populate as needed._

## Gotchas

- The Flask server reads `PORT` from the environment (Replit injects this); default is 8080
- `flask_lms.db` (SQLite file) lives at the workspace root — delete it and re-run seed to reset data
- After changing `lib/api-spec/openapi.yaml`, always re-run codegen before editing frontend code
