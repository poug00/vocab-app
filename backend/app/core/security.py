import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models.domain import User

# Supporting both pbkdf2_sha256 and bcrypt.
# We use pbkdf2_sha256 as the default for new hashes,
# but keep bcrypt to support existing user accounts.
pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")


oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    # `jti` (unique token id) + `iat` guarantee each issued token is distinct even
    # when two are minted in the same second, and give us a handle for revocation.
    to_encode.update({"exp": expire, "iat": now, "jti": secrets.token_urlsafe(16), "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(data: dict, jti: Optional[str] = None) -> str:
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    expire = now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "iat": now, "jti": jti or secrets.token_urlsafe(16), "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def as_utc(value: datetime) -> datetime:
    """DateTime columns are stored naive (in UTC); make them comparable with aware datetimes."""
    return value if value.tzinfo else value.replace(tzinfo=timezone.utc)


def issued_before_revocation(payload: dict, user: User) -> bool:
    """True if the token predates the user's last "sign out everywhere" (e.g. password reset)."""
    if not user.tokens_revoked_at:
        return False
    # `iat` has whole-second precision, so compare at that granularity.
    return int(payload.get("iat", 0)) < int(as_utc(user.tokens_revoked_at).timestamp())


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type")

        if user_id is None or token_type != "access":
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    user = db.query(User).filter(User.id == user_id).first()
    if user is None or issued_before_revocation(payload, user):
        raise credentials_exception
    return user
