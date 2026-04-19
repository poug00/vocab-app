from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.db.database import get_db
from app.models.domain import ReviewState, User, Folder
from app.schemas.review import ReviewRating
from app.core.security import get_current_user
from app.services.review_service import get_next_word_for_review
from app.schemas.folder import WordResponse

router = APIRouter(prefix="/review", tags=["Review"])

@router.get("/folders/{folder_id}", response_model=WordResponse)
def get_review_word(folder_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
        
    word = get_next_word_for_review(db, folder_id)
    if not word:
        raise HTTPException(status_code=404, detail="No words to review in this folder")
    return word

from app.models.domain import ReviewState, User, Folder, ReviewLog

@router.post("")
def rate_word(rating: ReviewRating, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify folder belongs to user
    folder = db.query(Folder).filter(Folder.id == rating.folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    # 1. Update/Create ReviewState (Long-term)
    state = db.query(ReviewState).filter(
        ReviewState.word_id == rating.word_id,
        ReviewState.folder_id == rating.folder_id
    ).first()
    
    if state:
        state.score = rating.score
        state.review_count += 1
        state.last_reviewed = datetime.utcnow()
    else:
        new_state = ReviewState(
            word_id=rating.word_id,
            folder_id=rating.folder_id,
            score=rating.score,
            review_count=1,
            last_reviewed=datetime.utcnow()
        )
        db.add(new_state)

    # 2. Add ReviewLog (History)
    new_log = ReviewLog(
        word_id=rating.word_id,
        folder_id=rating.folder_id,
        score=rating.score,
        reviewed_at=datetime.utcnow()
    )
    db.add(new_log)
    
    db.commit()
    return {"status": "ok"}

from sqlalchemy import func, cast, Date

@router.get("/stats")
def get_review_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Fetch review counts per day for the last 7 days
    stats = db.query(
        cast(ReviewLog.reviewed_at, Date).label("date"),
        func.count(ReviewLog.id).label("count")
    ).join(
        Folder, ReviewLog.folder_id == Folder.id
    ).filter(
        Folder.user_id == current_user.id
    ).group_by(
        cast(ReviewLog.reviewed_at, Date)
    ).order_by(
        cast(ReviewLog.reviewed_at, Date)
    ).limit(7).all()
    
    return [{"date": str(s.date), "count": s.count} for s in stats]
