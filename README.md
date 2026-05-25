# Wortschatz - German Vocabulary Trainer

A professional vocabulary management application built with FastAPI and Next.js, featuring a robust Spaced Repetition System (SRS).

## Key Features
- **Spaced Repetition:** Automatic scheduling of reviews based on your performance.
- **Practice Mode:** Review any folder on-demand, even if no words are strictly due.
- **High Performance:** Optimized data layer handling 1,000+ words with sub-10ms latency.
- **GDPR Ready:** Built-in data portability (JSON export) and right to erasure.
- **Secure by Design:** Strict CORS policies, hardened cookie flags, and modern password hashing.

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

## Contributing
We enforce strict code standards via `pre-commit`. Please ensure you have it installed:
```bash
pip install pre-commit
pre-commit install
```
