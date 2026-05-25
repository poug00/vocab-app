from typing import List, Optional

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # App Settings
    PROJECT_NAME: str = "German Vocab MVP"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENV: str = "development"  # development, staging, production

    # Security Settings
    SECRET_KEY: str = "supersecretkey_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # CORS Settings
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8000"]

    # Cookie Settings
    COOKIE_SECURE: bool = False  # Set to True in production (HTTPS only)
    COOKIE_SAMESITE: str = "lax"  # "lax", "strict", or "none"
    COOKIE_DOMAIN: Optional[str] = None

    # Database Settings
    DATABASE_URL: str = "postgresql://vocab_user:vocab_password@localhost:5432/vocab_db"

    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    # Error Monitoring
    SENTRY_DSN: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)


settings = Settings()
