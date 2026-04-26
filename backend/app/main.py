from fastapi import FastAPI, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from app.api import auth, folders, words, review
import html

app = FastAPI(
    title="German Vocab API",
    description="A secure and scalable API for German vocabulary management.",
    version="1.0.0"
)

# 🛡️ Security Middleware: Input Sanitization
@app.middleware("http")
async def sanitize_inputs(request: Request, call_next):
    # This middleware can be expanded to sanitize JSON bodies
    # For now, it adds security headers to all responses
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response

# Compression for faster data transfer
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Security: CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(folders.router)
app.include_router(words.router)
app.include_router(review.router)

from sqlalchemy.orm import Session
from sqlalchemy import text
from app.db.database import get_db

@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        # Ping database
        db.execute(text("SELECT 1"))
        return {
            "status": "healthy",
            "database": "connected",
            "version": "1.0.0"
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }
