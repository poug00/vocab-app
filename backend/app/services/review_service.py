import random
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, case, or_
from datetime import datetime, timezone
from app.models.domain import Word, ReviewState, word_folder

def get_next_word_for_review(db: Session, folder_id: int, force: bool = False):
    """
    Selects the next word for review.
    If force is False: only returns words whose 'next_review' is in the past.
    If force is True: returns any word in the folder, prioritizing those not reviewed recently.
    """
    now = datetime.now(timezone.utc)
    
    query = db.query(Word).options(
        joinedload(Word.translations)
    ).join(
        word_folder, word_folder.c.word_id == Word.id
    ).outerjoin(
        ReviewState, 
        (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id)
    ).filter(
        word_folder.c.folder_id == folder_id
    )

    if not force:
        # Strict SRS mode: Only words that are actually due
        query = query.filter(
            or_(
                ReviewState.score == 0,
                ReviewState.score == None,
                ReviewState.next_review <= now
            )
        )
        order_by = [
            # Prioritize words that have NEVER been seen
            case(
                (or_(ReviewState.score == 0, ReviewState.score == None), 0),
                else_=1
            ),
            # Then by how overdue they are (oldest next_review first)
            ReviewState.next_review.asc(),
            # Add some randomness for words with same priority
            func.random()
        ]
    else:
        # Practice mode: Prioritize words NOT reviewed recently
        order_by = [
            # Words never reviewed first
            case((ReviewState.last_reviewed == None, 0), else_=1),
            # Then words reviewed longest ago
            ReviewState.last_reviewed.asc(),
            # High randomness to feel fresh
            func.random()
        ]
    
    due_word = query.order_by(*order_by).first()


    return due_word

