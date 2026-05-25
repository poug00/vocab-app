from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, selectinload

from app.core.security import get_current_user
from app.db.database import get_db
from app.models.domain import Folder, ReviewState, Translation, User, Word, word_folder
from app.schemas.folder import FolderCreate, FolderResponse, FolderWithWords

router = APIRouter(prefix="/folders", tags=["Folders"])


@router.get("", response_model=List[FolderResponse])
def get_folders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    now = datetime.now(timezone.utc)

    # Subquery to calculate word_count per folder
    word_count_sub = (
        db.query(word_folder.c.folder_id, func.count(word_folder.c.word_id).label("word_count"))
        .group_by(word_folder.c.folder_id)
        .subquery()
    )

    # Subquery to calculate learned_count per folder (score >= 4)
    learned_count_sub = (
        db.query(ReviewState.folder_id, func.count(ReviewState.word_id).label("learned_count"))
        .filter(ReviewState.score >= 4)
        .group_by(ReviewState.folder_id)
        .subquery()
    )

    # Subquery to calculate due_count (unreviewed OR next_review <= now)
    # We need to consider both words with a ReviewState and those without (unreviewed)
    due_count_sub = (
        db.query(word_folder.c.folder_id, func.count(word_folder.c.word_id).label("due_count"))
        .outerjoin(
            ReviewState,
            (ReviewState.word_id == word_folder.c.word_id) & (ReviewState.folder_id == word_folder.c.folder_id),
        )
        .filter(or_(ReviewState.score == 0, ReviewState.score == None, ReviewState.next_review <= now))
        .group_by(word_folder.c.folder_id)
        .subquery()
    )

    folders = (
        db.query(
            Folder.id,
            Folder.name,
            Folder.user_id,
            Folder.created_at,
            func.coalesce(word_count_sub.c.word_count, 0).label("word_count"),
            func.coalesce(learned_count_sub.c.learned_count, 0).label("learned_count"),
            func.coalesce(due_count_sub.c.due_count, 0).label("due_count"),
        )
        .outerjoin(word_count_sub, Folder.id == word_count_sub.c.folder_id)
        .outerjoin(learned_count_sub, Folder.id == learned_count_sub.c.folder_id)
        .outerjoin(due_count_sub, Folder.id == due_count_sub.c.folder_id)
        .filter(Folder.user_id == current_user.id)
        .all()
    )

    result = []
    for f in folders:
        result.append(
            {
                "id": f.id,
                "name": f.name,
                "user_id": f.user_id,
                "created_at": f.created_at,
                "word_count": f.word_count,
                "learned_count": f.learned_count,
                "due_count": f.due_count,
            }
        )

    return result


@router.get("/{folder_id}", response_model=FolderWithWords)
def get_folder_by_id(folder_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    folder = (
        db.query(Folder)
        .options(selectinload(Folder.words).selectinload(Word.translations))
        .filter(Folder.id == folder_id, Folder.user_id == current_user.id)
        .first()
    )

    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    word_count = len(folder.words)
    learned_count = (
        db.query(func.count(ReviewState.word_id))
        .filter(ReviewState.folder_id == folder_id, ReviewState.score >= 4)
        .scalar()
        or 0
    )

    due_count = (
        db.query(func.count(word_folder.c.word_id))
        .outerjoin(
            ReviewState,
            (ReviewState.word_id == word_folder.c.word_id) & (ReviewState.folder_id == folder_id),
        )
        .filter(
            word_folder.c.folder_id == folder_id,
            or_(ReviewState.score == 0, ReviewState.score == None, ReviewState.next_review <= now),
        )
        .scalar()
        or 0
    )

    folder.word_count = word_count
    folder.learned_count = learned_count
    folder.due_count = due_count

    return folder


@router.post("", response_model=FolderResponse)
def create_folder(
    folder: FolderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_folder = Folder(name=folder.name, user_id=current_user.id)
    db.add(new_folder)
    db.commit()
    db.refresh(new_folder)
    new_folder.word_count = 0
    new_folder.learned_count = 0
    new_folder.due_count = 0
    return new_folder


@router.put("/{folder_id}", response_model=FolderResponse)
def update_folder(
    folder_id: int,
    folder_data: FolderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    folder.name = folder_data.name
    db.commit()
    db.refresh(folder)
    return folder


@router.delete("/{folder_id}")
def delete_folder(folder_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    db.delete(folder)
    db.commit()
    return {"status": "deleted"}


@router.get("/{folder_id}/export")
def export_folder(folder_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    folder = (
        db.query(Folder)
        .options(selectinload(Folder.words).selectinload(Word.translations))
        .filter(Folder.id == folder_id, Folder.user_id == current_user.id)
        .first()
    )

    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    export_data = {"folder_name": folder.name, "words": []}

    for word in folder.words:
        export_data["words"].append(
            {
                "german": word.german,
                "article": word.article,
                "plural": word.plural,
                "part_of_speech": word.part_of_speech,
                "example": word.example,
                "note": word.note,
                "translations": [t.translation for t in word.translations],
                "perfekt": word.perfekt,
                "praeteritum": word.praeteritum,
                "is_separable": word.is_separable,
                "is_reflexive": word.is_reflexive,
            }
        )

    return export_data


@router.post("/{folder_id}/import")
def import_words(
    folder_id: int,
    import_data: List[dict],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")

    for word_data in import_data:
        new_word = Word(
            user_id=current_user.id,
            german=word_data.get("german"),
            article=word_data.get("article"),
            plural=word_data.get("plural"),
            part_of_speech=word_data.get("part_of_speech"),
            example=word_data.get("example"),
            note=word_data.get("note"),
            is_separable=word_data.get("is_separable", False),
            is_reflexive=word_data.get("is_reflexive", False),
            perfekt=word_data.get("perfekt"),
            praeteritum=word_data.get("praeteritum"),
        )
        db.add(new_word)
        db.flush()

        for t_str in word_data.get("translations", []):
            db.add(Translation(word_id=new_word.id, translation=t_str))

        db.execute(word_folder.insert().values(word_id=new_word.id, folder_id=folder_id))

    db.commit()
    return {"status": "imported", "count": len(import_data)}
