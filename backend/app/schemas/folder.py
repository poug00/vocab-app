from pydantic import BaseModel, ConfigDict
from uuid import UUID
from datetime import datetime
from typing import List, Optional
from app.schemas.word import WordCreate

class FolderBase(BaseModel):
    name: str

class FolderCreate(FolderBase):
    pass

class FolderResponse(FolderBase):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    user_id: UUID
    created_at: datetime
    word_count: Optional[int] = 0
    learned_count: Optional[int] = 0
    due_count: Optional[int] = 0

class TranslationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    translation: str

class WordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    german: str
    article: str
    plural: Optional[str] = None
    part_of_speech: str
    example: Optional[str] = None
    note: Optional[str] = None
    is_separable: bool = False
    is_reflexive: bool = False
    perfekt: Optional[str] = None
    praeteritum: Optional[str] = None
    translations: List[TranslationResponse]

class FolderWithWords(FolderResponse):
    model_config = ConfigDict(from_attributes=True)
    words: List[WordResponse]
