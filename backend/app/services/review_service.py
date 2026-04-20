import random
from sqlalchemy.orm import Session
from sqlalchemy import func, case
from app.models.domain import Word, ReviewState, word_folder

def get_next_word_for_review(db: Session, folder_id: int):
    """
    Highly optimized review selection using SQL-side weighting.
    1. Prioritize unreviewed words (score=0 or None).
    2. Then weighted random for reviewed words based on inverse performance score.
    """
    
    # Check for any unreviewed words first (fast path)
    unreviewed = db.query(Word).join(
        word_folder, word_folder.c.word_id == Word.id
    ).outerjoin(
        ReviewState, 
        (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id)
    ).filter(
        word_folder.c.folder_id == folder_id,
        (ReviewState.score == 0) | (ReviewState.score == None)
    ).order_by(func.random()).first()

    if unreviewed:
        return unreviewed

    # Weighted random path for reviewed words using SQL-side ordering
    # Weight calculation: (6 - score) * random()
    # Higher weight (Hard words) have higher chance to appear first
    weighted_word = db.query(Word).join(
        word_folder, word_folder.c.word_id == Word.id
    ).join(
        ReviewState, 
        (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id)
    ).filter(
        word_folder.c.folder_id == folder_id,
        ReviewState.score > 0
    ).order_by(
        # PostgreSQL specific random weighting
        (func.random() * (6 - ReviewState.score)).desc()
    ).first()

    return weighted_word
