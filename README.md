# Wortschatz - German Vocabulary Trainer

A professional vocabulary management application built with FastAPI and Next.js, featuring a robust Spaced Repetition System (SRS).

## Key Features
- **Spaced Repetition:** SM-2-inspired scheduling. Each grade sets a base interval
  (Again ≈1 min, Hard 1 day, Good 3, Very good 7, Perfect 14) that grows on repeated
  success via a per-word ease factor, so well-known words resurface less often.
- **Practice Mode:** Review any folder on-demand, even if no words are strictly due.
- **Performance:** Folder statistics aggregated in SQL with indexed review-state lookups.
- **GDPR Ready:** Built-in data portability (JSON export) and right to erasure.
- **Secure by Design:** Environment-driven CORS, a production config guard, hardened
  cookie flags, refresh-token rotation, and modern password hashing (pbkdf2_sha256).

## Tech Stack
- **Backend:** Python (FastAPI), SQLAlchemy, PostgreSQL (Docker).
- **Frontend:** TypeScript, Next.js (App Router), TailwindCSS, Framer Motion.
- **Observability:** Structured JSON logging (Structlog), Sentry error tracking.
- **DevOps:** GitHub Actions CI, Pre-commit hooks (Ruff, ESLint).

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 20+
- Python 3.11+

### Local Development
1. **Start Infrastructure:**
   ```bash
   docker-compose up -d
   ```
2. **Setup Backend:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```
3. **Setup Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Running Tests
We maintain a suite of integration, performance, and security tests.
```bash
./verify.sh
```
> Backend tests require **Python 3.11** (pinned dependencies don't build on 3.12+).
> To run in Docker: `docker run --rm -v "$PWD/backend":/app -w /app python:3.11-slim
> bash -c "pip install -q -r requirements.txt && DATABASE_URL=sqlite:///./test.db pytest"`

## Deployment
Production runs the three-container stack via `docker-compose.prod.yml`. See
**[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full first-deploy checklist (secrets,
build, migrations, health checks, reverse proxy). Repo conventions and architecture
notes for contributors live in **[CLAUDE.md](./CLAUDE.md)**.

## Contributing
We enforce strict code standards via `pre-commit`. Please ensure you have it installed:
```bash
pip install pre-commit
pre-commit install
```
