from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.db.database import get_db
from app.models.domain import ReviewState, User, Folder, ReviewLog
from app.schemas.review import ReviewRating
from app.core.security import get_current_user
from app.services.review_service import get_next_word_for_review
from app.schemas.folder import WordResponse
from sqlalchemy import func, cast, Date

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

@router.post("")
def rate_word(rating: ReviewRating, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    folder = db.query(Folder).filter(Folder.id == rating.folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    state = db.query(ReviewState).filter(
        ReviewState.word_id == rating.word_id,
        ReviewState.folder_id == rating.folder_id
    ).first()
    
    now = datetime.utcnow()
    if state:
        state.score = rating.score
        state.review_count += 1
        state.last_reviewed = now
    else:
        new_state = ReviewState(
            word_id=rating.word_id,
            folder_id=rating.folder_id,
            score=rating.score,
            review_count=1,
            last_reviewed=now
        )
        db.add(new_state)

    new_log = ReviewLog(
        word_id=rating.word_id,
        folder_id=rating.folder_id,
        score=rating.score,
        reviewed_at=now
    )
    db.add(new_log)
    db.commit()
    return {"status": "ok"}

@router.get("/stats")
def get_review_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Calculate start date (7 days ago)
    today = datetime.utcnow().date()
    start_date = today - timedelta(days=6)
    
    stats = db.query(
        cast(ReviewLog.reviewed_at, Date).label("date"),
        func.count(ReviewLog.id).label("count")
    ).join(
        Folder, ReviewLog.folder_id == Folder.id
    ).filter(
        Folder.user_id == current_user.id,
        cast(ReviewLog.reviewed_at, Date) >= start_date
    ).group_by(
        cast(ReviewLog.reviewed_at, Date)
    ).all()
    
    # Ensure every day in the last 7 days is present
    stats_dict = {str(s.date): s.count for s in stats}
    result = []
    for i in range(7):
        d = start_date + timedelta(days=i)
        d_str = str(d)
        result.append({
            "date": d_str,
            "count": stats_dict.get(d_str, 0)
        })
        
    return result
