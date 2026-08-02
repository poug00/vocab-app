from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models.domain import Folder, ReviewLog, ReviewState, User
from app.schemas.folder import WordResponse
from app.schemas.review import ReviewRating
from app.services.review_service import get_next_word_for_review, schedule_review

router = APIRouter(prefix="/review", tags=["Review"])


@router.get("/folders/{folder_id}", response_model=WordResponse)
def get_review_word(
    folder_id: int,
    force: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    word = get_next_word_for_review(db, folder_id, force=force)
    if not word:
        detail = "This folder is empty" if force else "No words to review in this folder"
        raise HTTPException(status_code=404, detail=detail)
    return word


@router.post("")
def rate_word(
    rating: ReviewRating,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = db.query(Folder).filter(Folder.id == rating.folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    state = (
        db.query(ReviewState)
        .filter(ReviewState.word_id == rating.word_id, ReviewState.folder_id == rating.folder_id)
        .first()
    )

    now = datetime.now(timezone.utc)

    # Spaced-repetition scheduling. The first graded review of a word uses the
    # base interval for the grade (Again ~1min, Hard 1d, Good 3d, Very good 7d,
    # Perfect 14d); subsequent reviews grow multiplicatively via the ease factor.
    result = schedule_review(state, rating.score, now)
    next_review = result.next_review

    if state:
        state.score = rating.score
        state.review_count += 1
        state.last_reviewed = now
        state.next_review = next_review
        state.interval_days = result.interval_days
        state.ease_factor = result.ease_factor
    else:
        new_state = ReviewState(
            word_id=rating.word_id,
            folder_id=rating.folder_id,
            score=rating.score,
            review_count=1,
            last_reviewed=now,
            next_review=next_review,
            interval_days=result.interval_days,
            ease_factor=result.ease_factor,
        )
        db.add(new_state)

    new_log = ReviewLog(word_id=rating.word_id, folder_id=rating.folder_id, score=rating.score, reviewed_at=now)
    db.add(new_log)
    db.commit()
    return {"status": "ok", "next_review": next_review}


@router.get("/stats")
def get_review_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Calculate start date (7 days ago)
    today = datetime.now(timezone.utc).date()
    start_date = today - timedelta(days=6)

    stats = (
        db.query(func.date(ReviewLog.reviewed_at).label("date"), func.count(ReviewLog.id).label("count"))
        .join(Folder, ReviewLog.folder_id == Folder.id)
        .filter(Folder.user_id == current_user.id, func.date(ReviewLog.reviewed_at) >= str(start_date))
        .group_by(func.date(ReviewLog.reviewed_at))
        .all()
    )

    # Ensure every day in the last 7 days is present
    stats_dict = {str(s.date): s.count for s in stats}
    result = []
    for i in range(7):
        d = start_date + timedelta(days=i)
        d_str = str(d)
        result.append({"date": d_str, "count": stats_dict.get(d_str, 0)})

    return result
