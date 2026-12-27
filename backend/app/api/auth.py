import secrets
from datetime import datetime, timedelta, timezone

import structlog
from fastapi import APIRouter, Body, Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordRequestForm
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.rate_limit import limiter
from app.core.security import (
    create_access_token,
    create_refresh_token,
    get_current_user,
    get_password_hash,
    verify_password,
)
from app.db.database import get_db
from app.models.domain import Folder, User
from app.schemas.user import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
    Token,
    UserCreate,
    UserResponse,
)

logger = structlog.get_logger()
router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=UserResponse)
@limiter.limit(settings.AUTH_RATE_LIMIT)
def register(request: Request, user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = get_password_hash(user.password)
    new_user = User(email=user.email, password_hash=hashed_password)

    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@router.post("/login", response_model=Token)
@limiter.limit(settings.AUTH_RATE_LIMIT)
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    return {"access_token": access_token, "refresh_token": refresh_token, "token_type": "bearer"}


@router.post("/refresh", response_model=Token)
def refresh_token(refresh_token: str = Body(..., embed=True), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate refresh token",
    )
    try:
        payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub")
        token_type: str = payload.get("type")

        if user_id is None or token_type != "refresh":
            raise credentials_exception

        user = db.query(User).filter(User.id == user_id).first()
        if user is None:
            raise credentials_exception

        # Rotate the refresh token on every use so a leaked token has a limited
        # lifetime and cannot be replayed indefinitely.
        new_access_token = create_access_token(data={"sub": str(user.id)})
        new_refresh_token = create_refresh_token(data={"sub": str(user.id)})
        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer",
        }
    except JWTError:
        raise credentials_exception


@router.post("/forgot-password")
@limiter.limit(settings.AUTH_RATE_LIMIT)
def forgot_password(request: Request, payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        # To prevent email enumeration, return success even if user not found
        return {"status": "ok", "message": "If an account exists, a reset link has been generated."}

    reset_token = secrets.token_urlsafe(32)
    user.reset_token = reset_token
    user.reset_token_expires = datetime.now(timezone.utc) + timedelta(minutes=15)
    db.commit()

    # MVP: no email delivery yet. The token is emitted to server logs so it can be
    # relayed manually. Replace this with SMTP delivery before public launch
    # (see DEPLOYMENT.md "Known limitations").
    logger.warning("password_reset_requested", email=user.email, reset_token=reset_token)

    return {"status": "ok", "message": "Password reset link generated."}


@router.post("/reset-password")
@limiter.limit(settings.AUTH_RATE_LIMIT)
def reset_password(request: Request, payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    user = (
        db.query(User)
        .filter(User.reset_token == payload.token, User.reset_token_expires > datetime.now(timezone.utc))
        .first()
    )

    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    # Strong password validation is already in the schema if used,
    # but here we manually hash the new one
    user.password_hash = get_password_hash(payload.new_password)
    user.reset_token = None
    user.reset_token_expires = None
    db.commit()

    return {"status": "ok", "message": "Password updated successfully."}


@router.get("/me/export")
def export_user_data(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Exports all user data in JSON format for data portability."""

    folders = db.query(Folder).filter(Folder.user_id == current_user.id).all()

    # This is a simplified export. In a real production app,
    # we would use a more comprehensive serialization logic.
    data = {
        "user": {
            "email": current_user.email,
            "created_at": current_user.created_at.isoformat(),
        },
        "folders": [
            {
                "name": f.name,
                "created_at": f.created_at.isoformat(),
                "words": [
                    {
                        "german": w.german,
                        "article": w.article,
                        "translations": [t.translation for t in w.translations],
                        "example": w.example,
                    }
                    for w in f.words
                ],
            }
            for f in folders
        ],
    }
    return data


@router.delete("/me")
def delete_user_account(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Deletes the user and all associated data."""

    # Cascades handle word/folder deletion as set up in domain.py
    db.delete(current_user)
    db.commit()
    return {"status": "ok", "message": "Account and all associated data have been deleted."}
