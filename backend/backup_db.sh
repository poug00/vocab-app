#!/bin/bash

# Configuration
BACKUP_DIR="/app/backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${BACKUP_DIR}/vocab_db_backup_${TIMESTAMP}.sql.gz"

# Create backup directory if it doesn't exist
mkdir -p "${BACKUP_DIR}"

echo "📅 Starting database backup: ${TIMESTAMP}"

# Run pg_dump (Assumes environment variables for DB access are set or using local socket)
# When running inside Docker, it will use the DATABASE_URL or link to the db service
pg_dump "${DATABASE_URL}" | gzip > "${BACKUP_FILE}"

if [ $? -eq 0 ]; then
    echo "✅ Backup successful: ${BACKUP_FILE}"
else
    echo "❌ Backup failed!"
    exit 1
fi

# Clean up backups older than 7 days
echo "🧹 Cleaning up old backups..."
find "${BACKUP_DIR}" -name "vocab_db_backup_*.sql.gz" -mtime +7 -delete

echo "✨ Done."
