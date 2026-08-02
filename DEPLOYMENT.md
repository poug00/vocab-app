# Deployment Guide

This project ships as three containers — PostgreSQL, the FastAPI backend, and the
Next.js frontend — orchestrated by `docker-compose.prod.yml`.

## Prerequisites

- A host with Docker + Docker Compose v2.
- A domain (recommended) and a TLS-terminating reverse proxy in front of the app
  (Caddy, Nginx, or a cloud load balancer). The containers serve plain HTTP; TLS is
  expected to be terminated at the proxy.

## 1. Configure secrets

```bash
cp .env.example .env
```

Edit `.env` and set at minimum:

| Variable | Notes |
|---|---|
| `SECRET_KEY` | **Required.** `openssl rand -hex 32`. App won't boot in prod otherwise. |
| `POSTGRES_PASSWORD` | **Required.** Strong DB password. |
| `BACKEND_CORS_ORIGINS` | **Required.** Public frontend origin(s), e.g. `https://app.example.com`. No localhost. |
| `NEXT_PUBLIC_API_URL` | **Required.** Public backend URL the browser calls, e.g. `https://api.example.com`. Baked in at build time. |
| `COOKIE_SECURE` | Set `True` (HTTPS). Enforced in production. |
| `SENTRY_DSN` | Optional error monitoring. |

The production config guard (`backend/app/core/config.py`) fails fast if `SECRET_KEY`
is weak, `COOKIE_SECURE` is False, or CORS includes localhost.

## 2. Build & start

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

On startup the backend runs `alembic upgrade head` (via `entrypoint.sh`) to create/upgrade
the schema, then launches uvicorn with `WEB_CONCURRENCY` workers.

> `NEXT_PUBLIC_API_URL` is inlined into the frontend bundle at build time. If you change
> it, rebuild the frontend image (`--build`).

## 3. Verify

```bash
curl -f http://localhost:${BACKEND_PORT:-8000}/health   # {"status":"healthy",...}
docker compose -f docker-compose.prod.yml ps            # all services healthy/up
```

The `/health` endpoint returns HTTP 503 if the database is unreachable — wire it to your
load balancer / uptime checks.

## 4. Reverse proxy (example routes)

- `https://app.example.com`  → frontend container `:3000`
- `https://api.example.com`  → backend container `:8000`

Ensure the proxy forwards `X-Forwarded-For` so rate limiting keys on the real client IP.

## Operations

- **Migrations** run automatically on deploy. To run manually:
  ```bash
  docker compose -f docker-compose.prod.yml run --rm backend alembic upgrade head
  ```
- **Backups**: `backend/backup_db.sh` (pg_dump). Schedule via cron on the host.
- **Logs**: JSON structured logs on stdout (`docker compose ... logs -f backend`).
- **Updates**: `git pull && docker compose -f docker-compose.prod.yml up -d --build`.

## Known limitations (MVP)

- **Password reset has no email delivery.** `/auth/forgot-password` generates a token and
  logs it server-side; wire up SMTP before exposing this feature to real users.
- Refresh tokens are stateless (rotated on use, but not server-revocable). Acceptable for
  MVP; add a token denylist for stricter revocation.
- Single backend instance runs migrations on boot. For multi-replica rollouts, run
  migrations as a separate one-shot step instead.
