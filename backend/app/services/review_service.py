from datetime import datetime, timezone

from sqlalchemy import case, func, or_
from sqlalchemy.orm import Session, joinedload

from app.models.domain import ReviewState, Word, word_folder


def get_next_word_for_review(db: Session, folder_id: int, force: bool = False):
    """
    Selects the next word for review.
    If force is False: only returns words whose 'next_review' is in the past.
    If force is True: returns any word in the folder, prioritizing those not reviewed recently.
    """
    now = datetime.now(timezone.utc)

    query = (
        db.query(Word)
        .options(joinedload(Word.translations))
        .join(word_folder, word_folder.c.word_id == Word.id)
        .outerjoin(ReviewState, (ReviewState.word_id == Word.id) & (ReviewState.folder_id == folder_id))
        .filter(word_folder.c.folder_id == folder_id)
    )

    if not force:
        # Scheduled reviews
        query = query.filter(or_(ReviewState.score == 0, ReviewState.score == None, ReviewState.next_review <= now))
        order_by = [
            # Prioritize new words
            case((or_(ReviewState.score == 0, ReviewState.score == None), 0), else_=1),
            # Sort by overdue status
            ReviewState.next_review.asc(),
            func.random(),
        ]
    else:
        # On-demand practice
        order_by = [
            case((ReviewState.last_reviewed == None, 0), else_=1),
            ReviewState.last_reviewed.asc(),
            func.random(),
        ]

    due_word = query.order_by(*order_by).first()

    return due_word
