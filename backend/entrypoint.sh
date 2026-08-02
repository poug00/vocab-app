#!/bin/sh
# Container entrypoint: apply database migrations, then hand off to the CMD.
# The database is expected to be reachable (compose `depends_on` waits for the
# db healthcheck before this runs).
set -e

echo "Applying database migrations (alembic upgrade head)..."
alembic upgrade head

echo "Starting application: $*"
exec "$@"
