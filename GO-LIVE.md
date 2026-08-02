# Go‑Live Guide (for first‑time deployers)

A complete, copy‑paste walkthrough to put Wortschatz online with HTTPS — assuming
**no prior server experience**. Anything you must replace is written in `CAPITALS`.

Throughout, the examples use the domain `wortschatz.app` and server IP
`203.0.113.10`. **Replace these with your real ones everywhere.**

---

## 0. The big picture

You'll rent a small computer in a data center ("a server"), point your domain at
it, copy your code onto it, and run **one command** that starts everything —
website, backend, **database**, HTTPS, and automatic backups.

**What runs on the server (5 containers, started together):**

```
browser ──HTTPS──▶ caddy (:80/:443) ──▶ frontend  (the website)
                                    └──▶ backend   (the API)
                                              │
                                              ▼
                                            db      (PostgreSQL — your data)
                                            backup  (saves the database daily)
```

**What you need to buy (~€10 to start):**
- A **domain name** (~€1–12/year) — e.g. [Namecheap](https://namecheap.com) or [Cloudflare](https://cloudflare.com).
- A **server (VPS)** (~€4.50/month) — recommended: **[Hetzner Cloud](https://hetzner.com/cloud)**, plan **CX22** (2 vCPU / **4 GB RAM** — the 4 GB matters, the website build needs it).

Total setup time: ~45 minutes, most of it waiting for DNS.

---

## About the database — read this first

You might expect to install and configure a database yourself. **You don't.**
Here's how it actually works in this project, so nothing is a mystery:

- **It runs as a container**, defined in `docker-compose.prod.yml` (the `db`
  service, PostgreSQL 15). Docker starts it automatically — you never install
  Postgres by hand.
- **It creates itself.** On first launch, Postgres creates the database and user
  from three values in your `.env` file:
  - `POSTGRES_USER` (default `vocab_user`)
  - `POSTGRES_PASSWORD` (**generated for you** by `gen-secrets.sh`)
  - `POSTGRES_DB` (default `vocab_db`)
- **The tables create themselves too.** When the backend starts, it runs the
  database migrations (`alembic upgrade head`) before serving traffic. You never
  write SQL or create tables manually.
- **The backend finds it automatically.** They talk over a private network inside
  Docker; the backend reaches the database at the hostname `db`. You don't
  configure connection strings by hand — the compose file builds `DATABASE_URL`
  from the three values above.
- **It is NOT exposed to the internet.** The database has no public port. Only the
  other containers on the server can reach it. This is deliberate and safe.
- **Your data lives in a Docker "volume"** called `postgres_data`. A volume is
  disk storage that **survives restarts, reboots, and redeploys.** Rebuilding or
  updating the app does **not** erase your data.

So your entire "database configuration" is: **run `gen-secrets.sh` once** (Part F)
— that's it. Everything else is automatic.

> ⚠️ **The one rule that protects your data:** never run `docker compose ... down -v`
> in production. The `-v` flag **deletes the volumes**, which **permanently erases
> your database.** To stop the app, use `down` **without** `-v` (see Part H).

> 💡 **Advanced alternative (optional):** if you'd rather not run the database
> yourself, you can use a *managed* Postgres (e.g. Neon, Supabase, DigitalOcean
> Managed Databases). You'd delete the `db` and `backup` services and set
> `DATABASE_URL` in `.env` to the provider's connection string. Not needed for a
> beta — the built‑in database is simpler and free.

---

## Part A — Put your code on GitHub (do this on your Mac)

Your latest work needs to be on GitHub so the server can download it.

```bash
cd /Users/pouyagoudarzinekou/Documents/personal/projects/vocab-app
git checkout main
git merge mvp-hardening-and-frontend-fixes
git push origin main
```

Your code is now at `github.com/poug00/vocab-app`.

> Is the repo **private**? Fine — you'll use a token when cloning (see Part F).

---

## Part B — Buy a domain

1. Go to your registrar, search a name, buy it.
2. Nothing else yet — you'll configure DNS in Part D once you have a server IP.

---

## Part C — Rent the server

1. Sign up at the [Hetzner Cloud Console](https://console.hetzner.cloud).
2. **New Project** → **Add Server**.
3. Choose:
   - **Location:** closest to your users (e.g. Nuremberg/Falkenstein for Germany).
   - **Image:** **Ubuntu 24.04**.
   - **Type:** **CX22** (4 GB RAM).
   - **SSH key:** add one if you have it; otherwise Hetzner emails you a root
     password — also fine.
4. **Create & Buy now.**
5. Copy the **IP address** it gives you (e.g. `203.0.113.10`). **Write it down.**

---

## Part D — Point your domain at the server (DNS)

In your registrar's **DNS settings**, add **two records** (remove any conflicting
default/parking records):

| Type | Name / Host | Value / Points to | TTL |
|------|-------------|-------------------|-----|
| `A`  | `app`       | `203.0.113.10`    | Auto |
| `A`  | `api`       | `203.0.113.10`    | Auto |

This makes `app.wortschatz.app` → the website and `api.wortschatz.app` → the API.

**Then wait 5–30 minutes.** Verify from your Mac:
```bash
ping app.wortschatz.app
```
When it shows your server's IP, continue. **Don't skip this wait** — the HTTPS
certificate step later fails if the domain doesn't resolve yet.

---

## Part E — Connect to the server and install Docker

**Connect** from your Mac's Terminal:
```bash
ssh root@203.0.113.10
```
- First time: type `yes` when asked.
- If given a password, paste it (characters won't show — that's normal). You may
  be asked to set a new password on first login.

Your prompt now starts with `root@...` — you're on the server. Run these **one
block at a time**:

**1. Update the system:**
```bash
apt update && apt upgrade -y
```

**2. Install Docker:**
```bash
curl -fsSL https://get.docker.com | sh
```

**3. Firewall (allow SSH + web only):**
```bash
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw --force enable
```

**4. Check it worked:**
```bash
docker --version && docker compose version
```
Both should print version numbers.

---

## Part F — Get the code and configure it (incl. the database password)

**1. Download your code:**
```bash
cd /opt
git clone https://github.com/poug00/vocab-app.git
cd vocab-app
```
> **Private repo?** When it asks for a password, GitHub won't accept your account
> password. Create a **Fine‑grained Personal Access Token** (github.com → Settings
> → Developer settings → Tokens) with read access to the repo, and paste that as
> the password. (Or make the repo public — it holds no secrets; real secrets live
> only in `.env`, which is never committed.)

**2. Generate all secrets — including the database password:**
```bash
./scripts/gen-secrets.sh
```
This creates a `.env` file and fills in a strong `SECRET_KEY` **and your
`POSTGRES_PASSWORD`** automatically. **This is your entire database setup.**

**3. Add your domains.** Open the file:
```bash
nano .env
```
Change these to **your** values (keep the quotes):
```
APP_DOMAIN="app.wortschatz.app"
API_DOMAIN="api.wortschatz.app"
ACME_EMAIL="you@youremail.com"
BACKEND_CORS_ORIGINS="https://app.wortschatz.app"
NEXT_PUBLIC_API_URL="https://api.wortschatz.app"
```
Optional: paste a `SENTRY_DSN="..."` (free [Sentry](https://sentry.io) account) to
get error alerts.

Save & exit nano: **Ctrl+O**, **Enter**, **Ctrl+X**.

> 🔒 **Database password note:** set it once (gen-secrets did) and leave it. The
> database stores its password on first launch; changing `POSTGRES_PASSWORD` in
> `.env` **later** won't update the already‑created database and will cause login
> errors. If you ever must rotate it, that's a deliberate procedure — ask first.

---

## Part G — Launch 🚀

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

**First run takes 3–8 minutes** (it builds everything and the database sets itself
up). Check all five pieces are running:
```bash
docker compose -f docker-compose.prod.yml ps
```
You want `db`, `backend`, `frontend`, `caddy`, `backup` all `Up`/`running`.
(The backend automatically created all database tables during this step.)

---

## Part H — Verify it works

Give Caddy ~30 seconds to obtain HTTPS certificates, then:
```bash
curl -fsS https://api.wortschatz.app/health
```
Expect: `{"status":"healthy","components":{"database":"healthy"},...}` — note
`"database":"healthy"` confirms the backend is talking to the database.

Now open **`https://app.wortschatz.app`** in your browser. Register an account,
create a folder, add a word, run a review. If that works end‑to‑end, **you're
live.** 🎉

**To stop the app safely** (keeps all data):
```bash
docker compose -f docker-compose.prod.yml down
```
(Never add `-v` — see the warning in the database section.)

---

## Part I — Everyday operations

Run these on the server (`ssh root@203.0.113.10`, then `cd /opt/vocab-app`).

**Watch logs / debug:**
```bash
docker compose -f docker-compose.prod.yml logs -f backend
```
(Ctrl+C to stop watching.)

**Deploy an update** (after pushing new code to GitHub from your Mac):
```bash
cd /opt/vocab-app
git pull
docker compose -f docker-compose.prod.yml up -d --build
```
Any new database changes apply automatically on restart. Your data is untouched.

### Database operations

**Confirm the database is healthy:**
```bash
docker compose -f docker-compose.prod.yml exec db pg_isready -U vocab_user
```

**Open a database shell** (to look around — optional):
```bash
docker compose -f docker-compose.prod.yml exec db psql -U vocab_user -d vocab_db
```
Useful commands inside it: `\dt` (list tables), `SELECT count(*) FROM users;`,
`\q` (quit).

**Backups run automatically every 24h.** List them:
```bash
docker compose -f docker-compose.prod.yml exec backup ls -lh /backups
```

**Restore the database from a backup** (⚠️ overwrites current data — only if
something went wrong). Replace the filename with a real one from the list above:
```bash
docker compose -f docker-compose.prod.yml exec backup \
  sh -c 'gunzip -c /backups/vocab_YYYYMMDD_HHMMSS.sql.gz' \
| docker compose -f docker-compose.prod.yml exec -T db \
  psql -U vocab_user -d vocab_db
```

**Download a backup to your Mac** (off‑server safety copy — run on your Mac):
```bash
# copies the whole backups folder from the container to your current directory
docker -H ssh://root@203.0.113.10 compose -f /opt/vocab-app/docker-compose.prod.yml \
  cp backup:/backups ./vocab-backups
```
(If that command feels advanced, skip it — the automated on‑server backups are
enough for a beta. Just take an occasional manual copy.)

**Restart everything:**
```bash
docker compose -f docker-compose.prod.yml restart
```

---

## Part J — If something goes wrong

| Symptom | Cause & fix |
|---|---|
| Browser shows "not secure" / cert error | DNS wasn't ready when Caddy started. Wait until `ping app.YOURDOMAIN` shows your IP, then `docker compose -f docker-compose.prod.yml restart caddy`. |
| `/health` shows `"database":"unhealthy"` | The database container isn't ready/healthy. Check `docker compose -f docker-compose.prod.yml logs db` and `... ps`. |
| `backend` keeps restarting | `docker compose -f docker-compose.prod.yml logs backend`. Usually a `.env` typo: `SECRET_KEY` too short, `COOKIE_SECURE` not `True`, `BACKEND_CORS_ORIGINS` contains `localhost`, or the DB password was changed after first launch. |
| Site won't load at all | Firewall — re‑run the `ufw allow 80/443` commands (Part E). |
| Build fails / server freezes during build | Out of RAM — use the 4 GB (CX22) server, not a 2 GB one. |

---

## Important reminders

- 🔴 **Never** run `docker compose ... down -v` in production — the `-v` deletes
  your database volume permanently.
- 🟡 **Password reset is intentionally hidden** for now — it needs an email service
  (Phase 1). If a beta user forgets their password, reset it for them manually or
  ask for the email integration.
- 🟢 **Backups are automatic**, but a backup you've never restored isn't a real
  backup — do one test restore into a throwaway state early on.

You're ready. Take it slow, do the DNS wait, and the rest is copy‑paste.
