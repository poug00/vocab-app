# CLAUDE.md

Guidance for working in this repository.

## Project

**Wortschatz** — a German vocabulary trainer with a spaced-repetition system (SRS).
Backend: FastAPI + SQLAlchemy + PostgreSQL. Frontend: Next.js (App Router) + React + TailwindCSS.

## Layout

```
backend/
  app/
    api/         # FastAPI routers: auth, folders, words, review
    core/        # config (pydantic-settings), security (JWT/passlib), logging (structlog)
    db/          # SQLAlchemy engine + session (get_db)
    models/      # domain.py: User, Folder, Word, Translation, ReviewState, ReviewLog
    schemas/     # Pydantic request/response models
    services/    # review_service.py: SRS scheduling + next-word selection
  alembic/       # migrations (the ONLY way the prod schema is created)
  tests/         # pytest; SQLite in-memory via conftest fixtures
frontend/
  src/app/       # App Router pages + middleware.ts (cookie-based route guard)
  src/hooks/     # useAuth, useFolders, useReview
  src/lib/api.ts # axios instance + auth interceptor
docker-compose.yml         # local dev (hot reload)
docker-compose.prod.yml    # production
```

## Running

- **Tests** (Python 3.11 required; deps don't build on 3.14):
  ```bash
  cd backend && DATABASE_URL="sqlite:///./test.db" pytest
  # or in Docker:
  docker run --rm -v "$PWD":/app -w /app python:3.11-slim \
    bash -c "pip install -q -r requirements.txt && DATABASE_URL=sqlite:///./test.db pytest"
  ```
- **Full verification**: `./verify.sh` (backend tests + frontend lint).
- **Local dev stack**: `docker compose up --build` → frontend :3000, backend :8000.
- **Production**: see `DEPLOYMENT.md`.

## Key facts / gotchas

- **Schema comes from Alembic, not `create_all`.** The app never creates tables at
  runtime. Containers run `alembic upgrade head` via `backend/entrypoint.sh` on start.
  Tests are the exception: `conftest.py` builds the schema with `create_all` on SQLite.
- **Migrations target Postgres.** The initial migration uses Postgres's native `UUID`,
  so `alembic upgrade` does not run on SQLite. Validate migrations against a real
  Postgres container.
- **Models and migrations can drift silently.** Relationships use `passive_deletes=True`,
  so deletes rely on `ON DELETE CASCADE` in the *database*. `create_all` (tests) takes
  that from the models, but prod only gets what migrations create — the original
  migrations lacked it and every delete of reviewed data 500'd in prod.
  `tests/test_migrations.py` runs `alembic upgrade head` on a real Postgres and checks
  this; it is skipped unless `MIGRATIONS_DATABASE_URL` is set (CI sets it). Any new FK
  needs `ondelete="CASCADE"` in both the model and the migration.
- **Rate limiting** (`core/rate_limit.py`): `SlowAPIMiddleware` applies
  `RATE_LIMIT_PER_MINUTE` to every route; auth routes add `AUTH_RATE_LIMIT`. Keyed on
  client IP, which needs uvicorn `--proxy-headers --forwarded-allow-ips` behind Caddy.
  Disabled in tests via `conftest.py`; re-enable per test with `limiter.enabled = True`.
- **Sessions** (`services/token_service.py`): refresh tokens are recorded in
  `refresh_tokens`; each login is a family, rotation revokes the presented token, and
  replaying a revoked one (after a 30s race grace) revokes the family. `POST /auth/logout`
  revokes the session; password reset sets `users.tokens_revoked_at`, which also
  invalidates outstanding *access* tokens. Untracked legacy tokens are accepted once.
- **Every word belongs to a folder**: `POST /words` requires `folder_id`; deleting a
  folder deletes words not linked to another folder.
- **Practice mode** (`review?force=true`) sends `practice: true`; ratings on words
  that aren't due are logged but don't reschedule (`practice_keeps_schedule`).
- **Stats** take a `tz` query param and bucket by the user's local day in Python
  (`get_daily_review_counts`), since `reviewed_at` is naive UTC and SQLite lacks tz.
- **Frontend is dark-only.** `<html class="dark">` + `@custom-variant dark` in
  `globals.css` bind `dark:` classes to that class, not the OS setting. Avoid
  `backdrop-blur`/`blur-*` filters on large or scrolling elements and framer-motion
  `layout` on list items — they were the main source of jank on low-end devices.
- **`GUID` TypeDecorator** (models/domain.py) makes UUIDs work on both Postgres and
  SQLite so the ORM/tests are cross-dialect even though migrations are Postgres-only.
- **SRS lives in `review_service.schedule_review`.** First graded review uses a base
  interval per grade (1≈1min, 2=1d, 3=3d, 4=7d, 5=14d); later reviews grow the interval
  by the ease factor. `ReviewState.ease_factor` / `interval_days` persist this. If you
  change base intervals, update `tests/test_vocab.py::test_srs_logic_intervals`.
- **Production config guard** (`core/config.py`) refuses to boot when `ENV=production`
  if `SECRET_KEY` is default/short, `COOKIE_SECURE` is False, or CORS contains localhost.
- **Auth**: access + refresh JWTs; refresh rotates on use. Frontend stores the token in
  localStorage and mirrors it into a `vocab_token` cookie that `middleware.ts` reads for
  route protection.

## Conventions

- Ruff (line length 120, double quotes) — `ruff check` and `ruff format` are enforced by
  pre-commit and CI. ESLint on the frontend with `--max-warnings 0`.
- Keep SRS/business logic in `services/`, not in routers.
