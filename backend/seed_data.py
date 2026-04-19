import os
from sqlalchemy.orm import Session
from app.db.database import SessionLocal, engine
from app.models.domain import User, Folder, Word, Translation, ReviewState
from passlib.context import CryptContext
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def seed():
    db = SessionLocal()
    try:
        # 1. Get or create test user
        user = db.query(User).filter(User.email == "test@example.com").first()
        if not user:
            print("Creating test user...")
            user = User(
                id=uuid.uuid4(),
                email="test@example.com",
                password_hash=pwd_context.hash("password123")
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        
        # 2. Get or create folder
        folder = db.query(Folder).filter(Folder.name == "Premium Review", Folder.user_id == user.id).first()
        if not folder:
            print("Creating 'Premium Review' folder...")
            folder = Folder(name="Premium Review", user_id=user.id)
            db.add(folder)
            db.commit()
            db.refresh(folder)

        # 3. Add dummy words
        dummy_words = [
            {
                "german": "Herausforderung",
                "article": "die",
                "plural": "-en",
                "part_of_speech": "noun",
                "translations": ["challenge", "defiance"],
                "example": "Das ist eine große Herausforderung für uns.",
                "note": "Feminine word - should show red back"
            },
            {
                "german": "Erfolg",
                "article": "der",
                "plural": "-e",
                "part_of_speech": "noun",
                "translations": ["success", "achievement"],
                "example": "Ich wünsche dir viel Erfolg!",
                "note": "Masculine word - should show blue back"
            },
            {
                "german": "Ergebnis",
                "article": "das",
                "plural": "-se",
                "part_of_speech": "noun",
                "translations": ["result", "outcome"],
                "example": "Das Ergebnis war überraschend.",
                "note": "Neuter word - should show green back"
            },
            {
                "german": "entscheiden",
                "article": "-",
                "part_of_speech": "verb",
                "translations": ["to decide", "to determine"],
                "praeteritum": "entschied",
                "perfekt": "hat entschieden",
                "example": "Wir müssen uns schnell entscheiden.",
                "note": "Verb - should show slate back"
            },
            {
                "german": "unverzichtbar",
                "article": "-",
                "part_of_speech": "adjective",
                "translations": ["indispensable", "essential"],
                "example": "Wasser ist unverzichtbar für das Leben.",
                "note": "Adjective - should show slate back"
            }
        ]

        for dw in dummy_words:
            # Check if word already exists for this user
            existing_word = db.query(Word).filter(Word.german == dw["german"], Word.user_id == user.id).first()
            if not existing_word:
                print(f"Adding word: {dw['german']}")
                word = Word(
                    user_id=user.id,
                    german=dw["german"],
                    article=dw["article"],
                    plural=dw.get("plural"),
                    part_of_speech=dw["part_of_speech"],
                    example=dw.get("example"),
                    note=dw.get("note"),
                    praeteritum=dw.get("praeteritum"),
                    perfekt=dw.get("perfekt")
                )
                db.add(word)
                db.flush() # Get word ID

                # Add translations
                for t_text in dw["translations"]:
                    translation = Translation(word_id=word.id, translation=t_text)
                    db.add(translation)
                
                # Link to folder
                folder.words.append(word)
                
                # Add review state (to make it due)
                review_state = ReviewState(word_id=word.id, folder_id=folder.id, score=0)
                db.add(review_state)

        db.commit()
        print("Seeding completed successfully!")

    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed()
