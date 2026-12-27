from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.config import settings

# Shared limiter: the default limit applies to every route via SlowAPIMiddleware
# (registered in main.py); auth routes add a stricter per-route limit.
#
# Keyed on the client address, so behind a reverse proxy uvicorn must be started
# with --proxy-headers/--forwarded-allow-ips (see docker-compose.prod.yml), or
# every user would share the proxy's IP and a single bucket.
#
# Storage is in-memory, i.e. per worker process: with N workers the effective
# limit is up to N x the configured value.
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[f"{settings.RATE_LIMIT_PER_MINUTE}/minute"],
    enabled=settings.RATE_LIMIT_ENABLED,
)
