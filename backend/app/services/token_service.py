import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import as_utc, create_access_token, create_refresh_token, issued_before_revocation
from app.models.domain import RefreshToken, User

# A revoked token presented again within this window is treated as a benign race
# (e.g. two tabs refreshing at once) and simply rejected. Later reuse means the
# token was copied, so the whole session family is revoked.
REUSE_GRACE = timedelta(seconds=30)


class InvalidRefreshToken(Exception):
    pass


def issue_token_pair(db: Session, user: User, family_id: Optional[str] = None) -> dict:
    """Issue an access + refresh token and record the refresh token. Caller commits."""
    now = datetime.now(timezone.utc)
    jti = secrets.token_urlsafe(24)
    db.add(
        RefreshToken(
            jti=jti,
            user_id=user.id,
            family_id=family_id or secrets.token_urlsafe(24),
            created_at=now,
            expires_at=now + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
    )
    # Opportunistic cleanup so the table doesn't grow without bound.
    db.query(RefreshToken).filter(RefreshToken.user_id == user.id, RefreshToken.expires_at < now).delete(
        synchronize_session=False
    )
    return {
        "access_token": create_access_token(data={"sub": str(user.id)}),
        "refresh_token": create_refresh_token(data={"sub": str(user.id)}, jti=jti),
        "token_type": "bearer",
    }


def _decode_refresh(token: str) -> dict:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError:
        raise InvalidRefreshToken()
    if payload.get("type") != "refresh" or not payload.get("sub"):
        raise InvalidRefreshToken()
    return payload


def _revoke_family(db: Session, family_id: str, now: datetime) -> None:
    db.query(RefreshToken).filter(RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None)).update(
        {RefreshToken.revoked_at: now}, synchronize_session=False
    )


def rotate_refresh_token(db: Session, token: str) -> dict:
    """Exchange a refresh token for a new pair, revoking the presented one. Commits."""
    payload = _decode_refresh(token)
    now = datetime.now(timezone.utc)

    user = db.query(User).filter(User.id == payload["sub"]).first()
    if user is None or issued_before_revocation(payload, user):
        raise InvalidRefreshToken()

    record = db.get(RefreshToken, payload.get("jti")) if payload.get("jti") else None
    if record is None:
        # Signed by us but never recorded: issued before server-side tracking
        # existed. Accept it once and move it into a tracked family. These all
        # expire within REFRESH_TOKEN_EXPIRE_DAYS of the rollout.
        pair = issue_token_pair(db, user)
        db.commit()
        return pair

    if str(record.user_id) != str(user.id):
        raise InvalidRefreshToken()

    if record.revoked_at is not None:
        if now - as_utc(record.revoked_at) > REUSE_GRACE:
            _revoke_family(db, record.family_id, now)
            db.commit()
        raise InvalidRefreshToken()

    record.revoked_at = now
    pair = issue_token_pair(db, user, family_id=record.family_id)
    db.commit()
    return pair


def revoke_session(db: Session, token: str) -> None:
    """Log out: revoke the session (family) the refresh token belongs to. Commits."""
    try:
        payload = _decode_refresh(token)
    except InvalidRefreshToken:
        return
    record = db.get(RefreshToken, payload.get("jti")) if payload.get("jti") else None
    if record is not None:
        _revoke_family(db, record.family_id, datetime.now(timezone.utc))
        db.commit()


def revoke_all_sessions(db: Session, user: User) -> None:
    """Sign the user out everywhere (access and refresh tokens). Caller commits."""
    now = datetime.now(timezone.utc)
    user.tokens_revoked_at = now
    db.query(RefreshToken).filter(RefreshToken.user_id == user.id, RefreshToken.revoked_at.is_(None)).update(
        {RefreshToken.revoked_at: now}, synchronize_session=False
    )
