import random
from sqlalchemy.orm import Session
from sqlalchemy import func, case, or_
from datetime import datetime
from app.models.domain import Word, ReviewState, word_folder

def get_next_word_for_review(db: Session, folder_id: int):
    """
    Selects the next word due for review.
    A word is due if:
    1. It has never been reviewed (ReviewState is None or score 0)
    2. The 'next_review' date is in the past.
    """
    now = datetime.utcnow()
    
    # 1. Look for unreviewed words or words whose next_review is now or in the past
    due_word = db.query(Word).join(
        word_folder, word_folder.c.word_id == Word.id
    ).outerjoin(
        ReviewState, 
        (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id)
    ).filter(
        word_folder.c.folder_id == folder_id,
        or_(
            ReviewState.score == 0,
            ReviewState.score == None,
            ReviewState.next_review <= now
        )
    ).order_by(
        # Prioritize words that have NEVER been seen
        case(
            (or_(ReviewState.score == 0, ReviewState.score == None), 0),
            else_=1
        ),
        # Then by how overdue they are (oldest next_review first)
        ReviewState.next_review.asc(),
        # Add some randomness for words with same priority
        func.random()
    ).first()

    return due_word
