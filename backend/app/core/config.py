from typing import List, Optional, Union

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Default secret shipped for local development only. The production guard below
# refuses to boot if this value is still in use when ENV == "production".
INSECURE_DEFAULT_SECRET = "supersecretkey_change_in_production"


class Settings(BaseSettings):
    # App Settings
    PROJECT_NAME: str = "German Vocab MVP"
    VERSION: str = "1.0.0"
    DEBUG: bool = False
    ENV: str = "development"  # development, staging, production

    # Security Settings
    SECRET_KEY: str = INSECURE_DEFAULT_SECRET
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    REFRESH_TOKEN_EXPIRE_DAYS: int = 30

    # CORS Settings. Accepts a comma-separated string (from env) or a list.
    BACKEND_CORS_ORIGINS: Union[str, List[str]] = ["http://localhost:3000", "http://localhost:8000"]

    # Cookie Settings
    COOKIE_SECURE: bool = False  # Set to True in production (HTTPS only)
    COOKIE_SAMESITE: str = "lax"  # "lax", "strict", or "none"
    COOKIE_DOMAIN: Optional[str] = None

    # Database Settings
    DATABASE_URL: str = "postgresql://vocab_user:vocab_password@localhost:5432/vocab_db"

    # Rate Limiting
    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_PER_MINUTE: int = 60
    # Stricter limit for credential endpoints (login, register, password reset).
    AUTH_RATE_LIMIT: str = "10/minute"

    # Error Monitoring
    SENTRY_DSN: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        """Allow a comma-separated env string, e.g. "https://a.com,https://b.com"."""
        if isinstance(v, str) and not v.startswith("["):
            return [origin.strip() for origin in v.split(",") if origin.strip()]
        return v

    @property
    def is_production(self) -> bool:
        return self.ENV.lower() == "production"

    @model_validator(mode="after")
    def enforce_production_hardening(self) -> "Settings":
        """Fail fast on insecure production configuration."""
        if self.is_production:
            errors = []
            if self.SECRET_KEY == INSECURE_DEFAULT_SECRET or len(self.SECRET_KEY) < 32:
                errors.append("SECRET_KEY must be a unique value of at least 32 characters in production.")
            if not self.COOKIE_SECURE:
                errors.append("COOKIE_SECURE must be True in production (HTTPS only).")
            if any("localhost" in origin for origin in self.BACKEND_CORS_ORIGINS):
                errors.append("BACKEND_CORS_ORIGINS must not include localhost in production.")
            if errors:
                raise ValueError("Insecure production configuration:\n  - " + "\n  - ".join(errors))
        return self


settings = Settings()
