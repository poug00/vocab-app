import uuid
from datetime import datetime, timedelta
from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, DateTime, Table
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.database import Base

word_folder = Table(
    'word_folder',
    Base.metadata,
    Column('word_id', Integer, ForeignKey('words.id', ondelete="CASCADE"), primary_key=True),
    Column('folder_id', Integer, ForeignKey('folders.id', ondelete="CASCADE"), primary_key=True)
)

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Password Reset
    reset_token = Column(String, nullable=True, index=True)
    reset_token_expires = Column(DateTime, nullable=True)

class Folder(Base):
    __tablename__ = "folders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True)
    name = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    words = relationship("Word", secondary=word_folder, back_populates="folders")

class Word(Base):
    __tablename__ = "words"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), index=True)
    german = Column(String, index=True)
    article = Column(String) # der/die/das
    plural = Column(String, nullable=True)
    part_of_speech = Column(String, index=True)
    example = Column(String, nullable=True)
    note = Column(String, nullable=True)
    is_separable = Column(Boolean, default=False)
    is_reflexive = Column(Boolean, default=False)
    perfekt = Column(String, nullable=True)
    praeteritum = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    translations = relationship("Translation", back_populates="word", cascade="all, delete-orphan")
    folders = relationship("Folder", secondary=word_folder, back_populates="words")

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
    score = Column(Integer, default=0, index=True) # 0 means unreviewed
    review_count = Column(Integer, default=0)
    last_reviewed = Column(DateTime, nullable=True, index=True)
    next_review = Column(DateTime, default=datetime.utcnow, index=True)

class ReviewLog(Base):
    __tablename__ = "review_logs"
    id = Column(Integer, primary_key=True, index=True)
    word_id = Column(Integer, ForeignKey("words.id", ondelete="CASCADE"), index=True)
    folder_id = Column(Integer, ForeignKey("folders.id", ondelete="CASCADE"), index=True)
    score = Column(Integer)
    reviewed_at = Column(DateTime, default=datetime.utcnow, index=True)
