import sentry_sdk
import structlog
from fastapi import Depends, FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware

from app.api import auth, folders, review, words
from app.core.config import settings
from app.core.logging import setup_logging
from app.core.rate_limit import limiter
from app.db.database import get_db

# Initialize Logging
setup_logging()
logger = structlog.get_logger()

# Initialize Sentry
if settings.SENTRY_DSN:
    sentry_sdk.init(
        dsn=settings.SENTRY_DSN,
        environment=settings.ENV,
        traces_sample_rate=1.0 if settings.ENV != "production" else 0.1,
        profiles_sample_rate=1.0 if settings.ENV != "production" else 0.1,
    )


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Adds essential security headers to all outgoing responses."""

    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none';"
        return response


class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(
            method=request.method,
            path=request.url.path,
            client_host=request.client.host if request.client else "unknown",
        )
        response = await call_next(request)
        logger.info("request_finished", status_code=response.status_code)
        return response


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="A secure and scalable API for German vocabulary management.",
    version=settings.VERSION,
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("unhandled_exception", error=str(exc), path=request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal server error occurred. Our team has been notified."},
    )


# Middleware Stack
# SlowAPIMiddleware is what actually enforces the limiter's default limit on
# every route; without it only explicitly decorated routes are limited.
app.add_middleware(SlowAPIMiddleware)
app.add_middleware(LoggingMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Security: CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth.router)
app.include_router(folders.router)
app.include_router(words.router)
app.include_router(review.router)


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Status endpoint for infrastructure components."""
    health_status = {
        "status": "healthy",
        "version": settings.VERSION,
        "environment": settings.ENV,
        "components": {
            "database": "unhealthy",
        },
    }

    try:
        db.execute(text("SELECT 1"))
        health_status["components"]["database"] = "healthy"
    except Exception as e:
        logger.error("health_check_db_failed", error=str(e))
        # The database is a hard dependency: report unhealthy so orchestrators
        # (compose/k8s/load balancers) can pull this instance out of rotation.
        health_status["status"] = "unhealthy"

    if health_status["status"] != "healthy":
        return JSONResponse(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content=health_status)

    return health_status
