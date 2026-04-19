from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from app.db.database import get_db
from app.models.domain import Word, User, Translation, Folder, word_folder
from app.schemas.word import WordCreate
from app.schemas.folder import WordResponse
from app.core.security import get_current_user

router = APIRouter(prefix="/words", tags=["Words"])

@router.post("", response_model=WordResponse)
def create_word(word_data: WordCreate, folder_id: Optional[int] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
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
        praeteritum=word_data.praeteritum
    )
    db.add(new_word)
    db.flush() # Get ID
    
    for t_str in word_data.translations:
        db.add(Translation(word_id=new_word.id, translation=t_str))
    
    if folder_id:
        folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
        if folder:
            db.execute(word_folder.insert().values(word_id=new_word.id, folder_id=folder_id))
            
    db.commit()
    db.refresh(new_word)
    return new_word

@router.post("/folders/{folder_id}/words/{word_id}")
def add_word_to_folder(folder_id: int, word_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    folder = db.query(Folder).filter(Folder.id == folder_id, Folder.user_id == current_user.id).first()
    word = db.query(Word).filter(Word.id == word_id, Word.user_id == current_user.id).first()
    
    if not folder or not word:
        raise HTTPException(status_code=404, detail="Folder or Word not found")
        
    db.execute(word_folder.insert().values(word_id=word_id, folder_id=folder_id))
    db.commit()
    return {"status": "ok"}
