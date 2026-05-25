from typing import List, Optional

from pydantic import BaseModel


class WordCreate(BaseModel):
    german: str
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
