#!/usr/bin/env bash
# Bootstrap a production .env with strong, randomly-generated secrets.
#
#   ./scripts/gen-secrets.sh
#
# Creates .env from .env.example (if missing) and fills in SECRET_KEY and
# POSTGRES_PASSWORD with fresh random values. Existing .env files are never
# overwritten without a timestamped backup. Domains/CORS still need editing by
# hand afterwards (the script prints which).
set -euo pipefail

cd "$(dirname "$0")/.."

ENV_FILE=".env"
EXAMPLE_FILE=".env.example"

if ! command -v openssl >/dev/null 2>&1; then
  echo "error: openssl is required" >&2
  exit 1
fi

SECRET_KEY="$(openssl rand -hex 32)"                       # 64 hex chars
POSTGRES_PASSWORD="$(openssl rand -base64 24 | tr -d '/+=' | cut -c1-32)"

if [ -f "$ENV_FILE" ]; then
  backup="${ENV_FILE}.bak.$(date +%Y%m%d_%H%M%S)"
  cp "$ENV_FILE" "$backup"
  echo "Existing $ENV_FILE backed up to $backup"
else
  cp "$EXAMPLE_FILE" "$ENV_FILE"
  echo "Created $ENV_FILE from $EXAMPLE_FILE"
fi

# Portable in-place edit (works on both GNU and BSD sed).
set_kv() {
  key="$1"; val="$2"
  if grep -qE "^${key}=" "$ENV_FILE"; then
    tmp="$(mktemp)"
    sed "s|^${key}=.*|${key}=\"${val}\"|" "$ENV_FILE" > "$tmp" && mv "$tmp" "$ENV_FILE"
  else
    echo "${key}=\"${val}\"" >> "$ENV_FILE"
  fi
}

set_kv "SECRET_KEY" "$SECRET_KEY"
set_kv "POSTGRES_PASSWORD" "$POSTGRES_PASSWORD"
set_kv "ENV" "production"
set_kv "COOKIE_SECURE" "True"

echo
echo "✅ Generated SECRET_KEY and POSTGRES_PASSWORD, set ENV=production, COOKIE_SECURE=True."
echo
echo "⚠️  Still edit $ENV_FILE by hand before deploying:"
echo "    APP_DOMAIN, API_DOMAIN, ACME_EMAIL"
echo "    BACKEND_CORS_ORIGINS   (e.g. https://\$APP_DOMAIN)"
echo "    NEXT_PUBLIC_API_URL    (e.g. https://\$API_DOMAIN)"
echo
echo "Then: docker compose -f docker-compose.prod.yml up -d --build"
