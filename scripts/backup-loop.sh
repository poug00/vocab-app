#!/bin/sh
# Scheduled Postgres backup sidecar. Runs pg_dump on an interval to /backups,
# gzips it, and prunes dumps older than the retention window.
#
# Connection comes from the standard PG* env vars (set in docker-compose.prod.yml).
set -eu

: "${BACKUP_INTERVAL_SECONDS:=86400}"
: "${BACKUP_RETENTION_DAYS:=7}"
BACKUP_DIR=/backups

mkdir -p "$BACKUP_DIR"
echo "[backup] started: interval=${BACKUP_INTERVAL_SECONDS}s retention=${BACKUP_RETENTION_DAYS}d"

while true; do
  ts=$(date +%Y%m%d_%H%M%S)
  file="${BACKUP_DIR}/vocab_${ts}.sql.gz"
  echo "[backup] dumping ${PGDATABASE}@${PGHOST} -> ${file}"
  if pg_dump | gzip > "$file"; then
    echo "[backup] ok ($(du -h "$file" | cut -f1))"
  else
    echo "[backup] FAILED — removing partial file" >&2
    rm -f "$file"
  fi
  # Prune old backups.
  find "$BACKUP_DIR" -name 'vocab_*.sql.gz' -type f -mtime "+${BACKUP_RETENTION_DAYS}" -delete
  sleep "$BACKUP_INTERVAL_SECONDS"
done
