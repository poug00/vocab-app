from typing import List, Optional

from pydantic import BaseModel, Field


class WordCreate(BaseModel):
    german: str = Field(..., min_length=1, max_length=200)
    article: str
    plural: Optional[str] = None
    part_of_speech: str
    example: Optional[str] = None
    note: Optional[str] = None
    translations: List[str]
    is_separable: bool = False
    is_reflexive: bool = False
    perfekt: Optional[str] = None
    praeteritum: Optional[str] = None


# Upper bound on a single import request, to keep one request from tying up a
# worker and the database.
MAX_IMPORT_WORDS = 2000
