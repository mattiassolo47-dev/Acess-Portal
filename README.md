# Access Portal

A role-based access control app I built to learn how authentication and authorization work together. The backend is FastAPI + PostgreSQL, the frontend is Next.js. Users get one of three roles and can only do what their role allows.

## Roles

| Role | Read | Write | Manage Users |
| --- | --- | --- | --- |
| Read Only | ✓ | ✗ | ✗ |
| Read & Write | ✓ | ✓ | ✗ |
| Admin | ✓ | ✓ | ✓ |

## Getting Started

You can run everything with Docker or set things up manually. Docker is easier is quicker but requires installation.

### Docker (recommended)

```bash
docker-compose up --build
```

This spins up Postgres, the backend (`:8000`), and the frontend (`:3000`). Migrations run automatically.

### Manual Setup

You'll need Python 3.11+, Node 20+, and PostgreSQL.

**Database:**

```bash
createuser rbac_user -P
createdb rbac_portal -O rbac_user
```

**Backend:**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill in JWT_SECRET_KEY (see .env.example for instructions)
alembic upgrade head
uvicorn app.main:app --reload
```

**Frontend:**

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Seed Data

To get some test accounts and sample records without registering manually:

```bash
cd backend
python -m scripts.seed
```

This creates three users:

- `admin@example.com` / `Admin123!` — admin
- `editor@example.com` / `Editor123!` — read & write
- `viewer@example.com` / `Viewer123!` — read only

## How Auth Works

1. You log in, backend gives you a short-lived JWT access token
2. A refresh token gets stored as a hashed value in the database and sent to the browser as an httpOnly cookie
3. The frontend keeps the access token in memory (not localStorage)
4. When the access token expires, the frontend hits `/api/auth/refresh` to get a new one
5. The frontend hides/shows UI elements based on role, but the backend is what actually enforces permissions

The first person to register with the `FIRST_ADMIN_EMAIL` address automatically gets the admin role. After that, it's just a normal registration.

## Environment Variables

Both `.env.example` files have comments explaining each variable. The important ones:

- `DATABASE_URL` — Postgres connection string
- `JWT_SECRET_KEY` — signing key for tokens, generate with `python -c "import secrets; print(secrets.token_urlsafe(64))"`
- `FIRST_ADMIN_EMAIL` — which email gets auto-promoted to admin on first registration
- `COOKIE_SECURE` — `false` for local dev, `true` in production behind HTTPS

## Running Tests

```bash
# backend
cd backend
pytest -v

# frontend
cd frontend
npm test
```

## Project Layout

```
backend/
  app/
    api/          # routes (auth, data, users)
    core/         # auth dependencies, JWT helpers
    models/       # SQLAlchemy models
    schemas/      # Pydantic request/response models
  alembic/        # database migrations
  scripts/        # seed script
  tests/

frontend/
  src/
    app/          # pages (login, register, dashboard)
    components/   # reusable UI (DataTable, Sidebar, etc.)
    context/      # React auth context
    lib/           # types, API helpers, auth utils
```

## Troubleshooting

**Frontend can't reach the backend** — make sure the backend is running on `:8000`, `CORS_ORIGINS` includes `http://localhost:3000`, and `frontend/.env.local` has the right API URL.

**Cookies aren't working locally** — set `COOKIE_SECURE=false` in the backend `.env`. That flag needs to be `false` for plain HTTP.

**No admin account** — register with the email from `FIRST_ADMIN_EMAIL` before anyone else does, or just run the seed script.
