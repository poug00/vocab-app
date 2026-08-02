# Deployment Guide

Production runs five containers via `docker-compose.prod.yml`:

```
browser ──HTTPS──▶ caddy (:80/:443) ──▶ frontend (:3000)
                                    └──▶ backend  (:8000) ──▶ db (postgres)
                                                  backup ──▶ (scheduled pg_dump)
```

**Caddy** terminates TLS (automatic Let's Encrypt) and is the only edge-facing
service — the app containers are not published to the host.

## Prerequisites

- A host with Docker + Docker Compose v2, ports **80 and 443** open.
- Two DNS records pointing at the host:
  - `APP_DOMAIN` (e.g. `app.example.com`) → frontend
  - `API_DOMAIN` (e.g. `api.example.com`) → backend

## 1. Configure secrets

```bash
./scripts/gen-secrets.sh
```

This creates `.env` from `.env.example` with a strong `SECRET_KEY` and
`POSTGRES_PASSWORD`, and sets `ENV=production` / `COOKIE_SECURE=True`. Then edit
`.env` and fill in the deployment-specific values:

| Variable | Notes |
|---|---|
| `APP_DOMAIN` / `API_DOMAIN` | **Required.** Your two public domains (must resolve to this host). |
| `ACME_EMAIL` | **Required.** Let's Encrypt contact for cert issuance/renewal. |
| `BACKEND_CORS_ORIGINS` | **Required.** `https://$APP_DOMAIN`. No localhost in prod. |
| `NEXT_PUBLIC_API_URL` | **Required.** `https://$API_DOMAIN`. Baked into the bundle at build time. |
| `SENTRY_DSN` | Recommended — set it so errors are visible. |
| `NEXT_PUBLIC_PASSWORD_RESET_ENABLED` | Leave `false` until email is wired (Phase 1); keeps the dead "forgot password" flow hidden. |

The production config guard (`backend/app/core/config.py`) refuses to boot if
`SECRET_KEY` is weak, `COOKIE_SECURE` is False, or CORS includes localhost.

## 2. Build & start

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

On start the backend runs `alembic upgrade head` (via `entrypoint.sh`), then
launches uvicorn with `WEB_CONCURRENCY` workers. Caddy fetches TLS certificates
on first request (allow a few seconds; the domains must resolve first).

> `NEXT_PUBLIC_*` values are inlined into the frontend bundle at build time.
> Changing them requires `--build`.

## 3. Verify

```bash
docker compose -f docker-compose.prod.yml ps          # all services up/healthy
curl -fsS https://$API_DOMAIN/health                  # {"status":"healthy",...}
curl -fsSI https://$APP_DOMAIN                         # 200, valid TLS cert
```

`/health` returns HTTP 503 if the database is unreachable — point uptime checks at it.

## Operations

- **Migrations** run automatically on deploy. Manually:
  ```bash
  docker compose -f docker-compose.prod.yml run --rm backend alembic upgrade head
  ```
- **Backups**: the `backup` sidecar runs `pg_dump | gzip` every
  `BACKUP_INTERVAL_SECONDS` into the `backups` volume, keeping
  `BACKUP_RETENTION_DAYS` of history. Restore a dump:
  ```bash
  # list dumps
  docker compose -f docker-compose.prod.yml exec backup ls -1 /backups
  # restore one into the running database
  docker compose -f docker-compose.prod.yml exec -T db \
    sh -c 'psql -U $POSTGRES_USER -d $POSTGRES_DB' \
    < <(docker compose -f docker-compose.prod.yml exec -T backup \
          sh -c 'gunzip -c /backups/vocab_YYYYMMDD_HHMMSS.sql.gz')
  ```
  Test a restore into a throwaway DB periodically — a backup you haven't restored
  isn't a backup.
- **Logs**: `docker compose -f docker-compose.prod.yml logs -f backend` (structured JSON).
- **Updates**: `git pull && docker compose -f docker-compose.prod.yml up -d --build`.

## Phase 0 — private-beta go-live checklist

- [ ] DNS: `APP_DOMAIN` and `API_DOMAIN` resolve to the host; ports 80/443 open.
- [ ] `./scripts/gen-secrets.sh` run; `.env` domains/CORS/API URL filled in.
- [ ] `SENTRY_DSN` set (so you're not blind to errors).
- [ ] Stack up; TLS certs issued; `/health` green over HTTPS.
- [ ] Register → review → logout smoke test on the real domain.
- [ ] One **backup restored** into a throwaway DB successfully.
- [ ] `NEXT_PUBLIC_PASSWORD_RESET_ENABLED=false` (reset UI hidden).

## Known limitations (address before a public launch — see Phase 1)

- **Password reset / email verification need an email provider** (none wired). The
  reset UI is hidden by default; accounts are unverified at signup.
- **Rate limiting is in-memory and per-worker** (resets on restart; effective limit
  scales with `WEB_CONCURRENCY`). Move to Redis-backed storage and add a stricter
  per-`/auth/login` limit before public exposure.
- Refresh tokens are stateless (rotated, but not server-revocable).
- German public sites legally require an **Impressum** and **Datenschutzerklärung**.
- Single backend instance runs migrations on boot; for multi-replica rollouts run
  migrations as a separate one-shot step.
