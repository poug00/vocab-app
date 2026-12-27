from pydantic import BaseModel, Field


class ReviewRating(BaseModel):
    word_id: int
    folder_id: int
    score: int = Field(..., ge=1, le=5, description="Rating from 1 (Again) to 5 (Perfect)")
    # Set when the rating comes from on-demand practice (review?force=true).
    practice: bool = False
