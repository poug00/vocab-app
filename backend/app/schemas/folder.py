from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from uuid import UUID

class FolderBase(BaseModel):
    name: str

class FolderCreate(FolderBase):
    pass

class FolderResponse(FolderBase):
    id: int
    user_id: UUID
    created_at: datetime
    word_count: Optional[int] = 0
    learned_count: Optional[int] = 0
    due_count: Optional[int] = 0

    class Config:
        from_attributes = True

class TranslationBase(BaseModel):
    translation: str

class WordResponse(BaseModel):
    id: int
    german: str
    article: str
    plural: Optional[str] = None
    part_of_speech: str
    example: Optional[str] = None
    translations: List[TranslationBase]
    is_separable: bool = False
    is_reflexive: bool = False
    perfekt: Optional[str] = None
    praeteritum: Optional[str] = None

    class Config:
        from_attributes = True

class FolderWithWords(FolderResponse):
    words: List[WordResponse] = []

    class Config:
        from_attributes = True
