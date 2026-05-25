from pydantic import BaseModel


class ReviewRating(BaseModel):
    word_id: int
    folder_id: int
    score: int
