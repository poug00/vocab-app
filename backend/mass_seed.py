import os
import uuid
import random
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from app.db.database import SessionLocal, engine
from app.models.domain import User, Folder, Word, Translation, ReviewState, word_folder, Base
from app.core.security import get_password_hash

def mass_seed():
    db = SessionLocal()
    try:
        # 0. Ensure tables exist
        Base.metadata.create_all(bind=engine)
        
        # 1. Create or get test user

        email = "scale_test@example.com"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"Creating user: {email}")
            user = User(
                id=uuid.uuid4(),
                email=email,
                password_hash=get_password_hash("ScaleTest123!")
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        articles = ["der", "die", "das"]
        parts_of_speech = ["noun", "verb", "adjective", "adverb"]
        
        print(f"Starting mass seeding for user {user.id}...")
        
        for f_idx in range(1, 11):
            folder_name = f"Scale Folder {f_idx}"
            folder = db.query(Folder).filter(Folder.name == folder_name, Folder.user_id == user.id).first()
            if not folder:
                folder = Folder(name=folder_name, user_id=user.id)
                db.add(folder)
                db.commit()
                db.refresh(folder)
            
            print(f"  Seeding folder: {folder_name} (ID: {folder.id})")
            
            words_batch = []
            for w_idx in range(1, 101):
                pos = random.choice(parts_of_speech)
                art = random.choice(articles) if pos == "noun" else ""
                
                word = Word(
                    user_id=user.id,
                    german=f"Wort-{f_idx}-{w_idx}",
                    article=art,
                    part_of_speech=pos,
                    example=f"Dies ist ein Beispielsatz für Wort {w_idx} in Ordner {f_idx}.",
                    note="Automatisierte Testdaten für Skalierbarkeit.",
                    created_at=datetime.now(timezone.utc)
                )
                db.add(word)
                words_batch.append(word)
            
            db.flush() # Get word IDs
            
            for word in words_batch:
                # Add 1-3 translations
                for t_idx in range(1, random.randint(2, 4)):
                    db.add(Translation(word_id=word.id, translation=f"Translation-{word.german}-{t_idx}"))
                
                # Link to folder
                db.execute(word_folder.insert().values(word_id=word.id, folder_id=folder.id))
                
                # Add ReviewState (initially due)
                db.add(ReviewState(
                    word_id=word.id,
                    folder_id=folder.id,
                    score=0,
                    next_review=datetime.now(timezone.utc)
                ))
            
            db.commit()
            print(f"    Done with {folder_name}")

        print("✅ Mass seeding completed successfully!")

    except Exception as e:
        print(f"❌ Error during mass seeding: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    mass_seed()
