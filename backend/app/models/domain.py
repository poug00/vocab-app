import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    CHAR,
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Table,
    TypeDecorator,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.database import Base


# Cross-platform GUID type for SQLite & Postgres
class GUID(TypeDecorator):

    """Platform-independent GUID type.
    Uses PostgreSQL's UUID type, otherwise uses CHAR(32), storing as string without hyphens.
    """

    impl = CHAR
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(UUID(as_uuid=True))
        else:
            return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == "postgresql":
            return str(value)
        else:
            if not isinstance(value, uuid.UUID):
                return str(uuid.UUID(value))
            else:
                return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        else:
            if not isinstance(value, uuid.UUID):
                value = uuid.UUID(value)
            return value


word_folder = Table(
    "word_folder",
    Base.metadata,
    Column("word_id", Integer, ForeignKey("words.id", ondelete="CASCADE"), primary_key=True),
    Column("folder_id", Integer, ForeignKey("folders.id", ondelete="CASCADE"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"
    id = Column(GUID(), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    reset_token = Column(String, nullable=True, index=True)
    reset_token_expires = Column(DateTime, nullable=True)

    # Tokens (access and refresh) issued before this instant are rejected. Set on
    # password reset to sign the user out everywhere.
    tokens_revoked_at = Column(DateTime, nullable=True)

    # Relationships for automated cleanup (GDPR compliance)
    folders = relationship("Folder", backref="user", cascade="all, delete-orphan", passive_deletes=True)
    words = relationship("Word", backref="user", cascade="all, delete-orphan", passive_deletes=True)
    refresh_tokens = relationship("RefreshToken", backref="user", cascade="all, delete-orphan", passive_deletes=True)


class Folder(Base):
    __tablename__ = "folders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    words = relationship("Word", secondary=word_folder, back_populates="folders")

    # Cleanup associations
    review_states = relationship("ReviewState", backref="folder", cascade="all, delete-orphan", passive_deletes=True)

    review_logs = relationship("ReviewLog", backref="folder", cascade="all, delete-orphan", passive_deletes=True)


class Word(Base):
    __tablename__ = "words"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), index=True)
    german = Column(String, index=True)
    article = Column(String)
    plural = Column(String, nullable=True)
    part_of_speech = Column(String, index=True)
    example = Column(String, nullable=True)
    note = Column(String, nullable=True)
    is_separable = Column(Boolean, default=False)
    is_reflexive = Column(Boolean, default=False)
    perfekt = Column(String, nullable=True)
    praeteritum = Column(String, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    translations = relationship(
        "Translation", back_populates="word", cascade="all, delete-orphan", passive_deletes=True
    )
    folders = relationship("Folder", secondary=word_folder, back_populates="words")
    review_states = relationship("ReviewState", backref="word", cascade="all, delete-orphan", passive_deletes=True)
    review_logs = relationship("ReviewLog", backref="word", cascade="all, delete-orphan", passive_deletes=True)


class Translation(Base):
    __tablename__ = "translations"
    id = Column(Integer, primary_key=True, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), index=True)
    translation = Column(String, index=True)
    word = relationship("Word", back_populates="translations")


class ReviewState(Base):
    __tablename__ = "review_states"
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), primary_key=True)
    folder_id = Column(Integer, ForeignKey("folders.id", ondelete="CASCADE"), primary_key=True, index=True)
    score = Column(Integer, default=0, index=True)
    review_count = Column(Integer, default=0)
    last_reviewed = Column(DateTime, nullable=True, index=True)
    next_review = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    # Spaced-repetition state (SM-2 inspired). ease_factor grows/shrinks with
    # performance; interval_days is the length of the current review interval.
    ease_factor = Column(Float, default=2.5)
    interval_days = Column(Float, default=0.0)


class ReviewLog(Base):
    __tablename__ = "review_logs"
    id = Column(Integer, primary_key=True, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), index=True)
    folder_id = Column(Integer, ForeignKey("folders.id", ondelete="CASCADE"), index=True)
    score = Column(Integer)
    reviewed_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)


class RefreshToken(Base):
    """Server-side record of an issued refresh token, so rotation can revoke it.

    Every login starts a new `family_id`; each rotation issues a new token in the
    same family and revokes the old one. Presenting an already-revoked token
    means it was copied, so the whole family (that login session) is revoked.
    """

    __tablename__ = "refresh_tokens"
    jti = Column(String(64), primary_key=True)
    user_id = Column(GUID(), ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    family_id = Column(String(64), index=True, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    expires_at = Column(DateTime, nullable=False)
    revoked_at = Column(DateTime, nullable=True)
