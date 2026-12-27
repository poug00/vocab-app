from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.database import get_db
from app.models.domain import Folder, Translation, User, Word, word_folder
from app.schemas.folder import WordResponse
from app.schemas.word import WordCreate

router = APIRouter(prefix="/words", tags=["Words"])


@router.post("", response_model=WordResponse)
def create_word(
    word_data: WordCreate,
    folder_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate the target folder first so a bad folder_id can't leave an orphaned word behind.
    if folder_id is not None:
        folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
        if not folder:
            raise HTTPException(status_code=404, detail="Folder not found or access denied")

    # Create base word entry
    new_word = Word(
        user_id=current_user.id,
        german=word_data.german,
        article=word_data.article,
        plural=word_data.plural,
        part_of_speech=word_data.part_of_speech,
        example=word_data.example,
        note=word_data.note,
        is_separable=word_data.is_separable,
        is_reflexive=word_data.is_reflexive,
        perfekt=word_data.perfekt,
        praeteritum=word_data.praeteritum,
    )
    db.add(new_word)
    db.flush()  # Obtain the primary key without committing

    # Attach translations
    for t_str in word_data.translations:
        db.add(Translation(word_id=new_word.id, translation=t_str))

    # Associate with folder if provided
    if folder_id is not None:
        db.execute(word_folder.insert().values(word_id=new_word.id, folder_id=folder_id))

    db.commit()
    db.refresh(new_word)
    return new_word


@router.post("/folders/{folder_id}/words/{word_id}")
def add_word_to_folder(
    folder_id: int,
    word_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    word = db.query(Word).filter(Word.id == word_id, Word.user_id == current_user.id).first()

    if not folder or not word:
        raise HTTPException(status_code=404, detail="Folder or Word not found")

    # Idempotent: re-adding a word that's already in the folder is a no-op rather
    # than a primary-key violation (500).
    already_linked = db.execute(
        select(word_folder.c.word_id).where(word_folder.c.word_id == word_id, word_folder.c.folder_id == folder_id)
    ).first()
    if not already_linked:
        db.execute(word_folder.insert().values(word_id=word_id, folder_id=folder_id))
        db.commit()
    return {"status": "ok"}


@router.put("/{word_id}", response_model=WordResponse)
def update_word(
    word_id: int,
    word_data: WordCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    word = db.query(Word).filter(Word.id == word_id, Word.user_id == current_user.id).first()
    if not word:
        raise HTTPException(status_code=404, detail="Word not found")

    for key, value in word_data.model_dump(exclude={"translations"}).items():
        setattr(word, key, value)

    # Update translations
    db.query(Translation).filter(Translation.word_id == word_id).delete()
    for t_str in word_data.translations:
        db.add(Translation(word_id=word.id, translation=t_str))

    db.commit()
    db.refresh(word)
    return word


@router.delete("/{word_id}")
def delete_word(word_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    word = db.query(Word).filter(Word.id == word_id, Word.user_id == current_user.id).first()
    if not word:
        raise HTTPException(status_code=404, detail="Word not found")

    db.delete(word)
    db.commit()
    return {"status": "deleted"}
