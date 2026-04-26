from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from app.api import auth, folders, words, review

app = FastAPI(
    title="German Vocab API",
    description="A secure and scalable API for German vocabulary management.",
    version="1.0.0"
)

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

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "version": "1.0.0",
        "uptime_info": "Operational"
    }
