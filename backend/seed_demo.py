import random
import uuid
from datetime import datetime, timedelta, timezone

from app.core.security import get_password_hash
from app.db.database import Base, SessionLocal, engine
from app.models.domain import (
    Base,
    Folder,
    ReviewLog,
    ReviewState,
    Translation,
    User,
    Word,
    word_folder,
)


def seed_real_data():
    db = SessionLocal()
    try:
        # 0. Ensure tables exist
        Base.metadata.create_all(bind=engine)

        # 1. Target User
        email = "test@test.com"
        password = "1234"
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print(f"Creating user: {email}")
            user = User(id=uuid.uuid4(), email=email, password_hash=get_password_hash(password))
            db.add(user)
            db.commit()
            db.refresh(user)

        # Clean up existing data for this user to ensure idempotency
        folder_ids = [f.id for f in db.query(Folder).filter(Folder.user_id == user.id).all()]
        if folder_ids:
            db.query(ReviewState).filter(ReviewState.folder_id.in_(folder_ids)).delete(synchronize_session=False)
            db.query(ReviewLog).filter(ReviewLog.folder_id.in_(folder_ids)).delete(synchronize_session=False)

            word_ids = [w.id for w in db.query(Word).filter(Word.user_id == user.id).all()]
            if word_ids:
                db.execute(word_folder.delete().where(word_folder.c.word_id.in_(word_ids)))
                db.query(Translation).filter(Translation.word_id.in_(word_ids)).delete(synchronize_session=False)
                db.query(Word).filter(Word.id.in_(word_ids)).delete(synchronize_session=False)
            db.query(Folder).filter(Folder.id.in_(folder_ids)).delete(synchronize_session=False)
            db.commit()

        # Real German Data (Sample of the 500 words)
        content_plan = [
            {
                "folder": "A1: Grundwortschatz (Essentials)",
                "words": [
                    {
                        "g": "Haus",
                        "a": "das",
                        "p": "noun",
                        "t": ["house"],
                        "e": "Mein Haus ist klein, aber gemütlich.",
                    },
                    {
                        "g": "Auto",
                        "a": "das",
                        "p": "noun",
                        "t": ["car"],
                        "e": "Das Auto fährt sehr schnell.",
                    },
                    {
                        "g": "Kind",
                        "a": "das",
                        "p": "noun",
                        "t": ["child"],
                        "e": "Das Kind spielt im Garten.",
                    },
                    {
                        "g": "Essen",
                        "a": "das",
                        "p": "noun",
                        "t": ["food", "meal"],
                        "e": "Das Essen schmeckt sehr gut.",
                    },
                    {
                        "g": "Wasser",
                        "a": "das",
                        "p": "noun",
                        "t": ["water"],
                        "e": "Ein Glas Wasser, bitte.",
                    },
                    {
                        "g": "gehen",
                        "a": "-",
                        "p": "verb",
                        "t": ["to go", "to walk"],
                        "e": "Ich gehe heute ins Kino.",
                    },
                    {
                        "g": "sprechen",
                        "a": "-",
                        "p": "verb",
                        "t": ["to speak"],
                        "e": "Sprechen Sie Deutsch?",
                    },
                    {
                        "g": "gut",
                        "a": "-",
                        "p": "adjective",
                        "t": ["good", "well"],
                        "e": "Mir geht es gut.",
                    },
                    {
                        "g": "schön",
                        "a": "-",
                        "p": "adjective",
                        "t": ["beautiful", "nice"],
                        "e": "Das Wetter ist heute schön.",
                    },
                    {
                        "g": "heute",
                        "a": "-",
                        "p": "adverb",
                        "t": ["today"],
                        "e": "Heute ist ein wichtiger Tag.",
                    },
                ],
            },
            {
                "folder": "Reisen & Urlaub (Travel)",
                "words": [
                    {
                        "g": "Flughafen",
                        "a": "der",
                        "p": "noun",
                        "t": ["airport"],
                        "e": "Wir müssen pünktlich am Flughafen sein.",
                    },
                    {
                        "g": "Bahnhof",
                        "a": "der",
                        "p": "noun",
                        "t": ["train station"],
                        "e": "Wo ist der nächste Bahnhof?",
                    },
                    {
                        "g": "Reisepass",
                        "a": "der",
                        "p": "noun",
                        "t": ["passport"],
                        "e": "Vergiss deinen Reisepass nicht!",
                    },
                    {
                        "g": "Koffer",
                        "a": "der",
                        "p": "noun",
                        "t": ["suitcase"],
                        "e": "Mein Koffer ist sehr schwer.",
                    },
                    {
                        "g": "Buchen",
                        "a": "-",
                        "p": "verb",
                        "t": ["to book", "to reserve"],
                        "e": "Ich möchte ein Zimmer buchen.",
                    },
                    {
                        "g": "Flug",
                        "a": "der",
                        "p": "noun",
                        "t": ["flight"],
                        "e": "Der Flug hat zwei Stunden Verspätung.",
                    },
                    {
                        "g": "Fahrkarte",
                        "a": "die",
                        "p": "noun",
                        "t": ["ticket"],
                        "e": "Kaufen Sie die Fahrkarte am Automaten.",
                    },
                    {
                        "g": "Hotel",
                        "a": "das",
                        "p": "noun",
                        "t": ["hotel"],
                        "e": "Das Hotel liegt direkt am Meer.",
                    },
                    {
                        "g": "Abfahrt",
                        "a": "die",
                        "p": "noun",
                        "t": ["departure"],
                        "e": "Wann ist die nächste Abfahrt?",
                    },
                    {
                        "g": "Ankunft",
                        "a": "die",
                        "p": "noun",
                        "t": ["arrival"],
                        "e": "Die Ankunft ist um 14 Uhr.",
                    },
                ],
            },
            {
                "folder": "Büro & Arbeit (Office)",
                "words": [
                    {
                        "g": "Schreibtisch",
                        "a": "der",
                        "p": "noun",
                        "t": ["desk"],
                        "e": "Mein Schreibtisch ist immer unordentlich.",
                    },
                    {
                        "g": "Besprechung",
                        "a": "die",
                        "p": "noun",
                        "t": ["meeting"],
                        "e": "Die Besprechung dauert eine Stunde.",
                    },
                    {
                        "g": "E-Mail",
                        "a": "die",
                        "p": "noun",
                        "t": ["e-mail"],
                        "e": "Ich habe dir eine E-Mail geschickt.",
                    },
                    {
                        "g": "Drucker",
                        "a": "der",
                        "p": "noun",
                        "t": ["printer"],
                        "e": "Der Drucker ist leider kaputt.",
                    },
                    {
                        "g": "arbeiten",
                        "a": "-",
                        "p": "verb",
                        "t": ["to work"],
                        "e": "Ich arbeite von Montag bis Freitag.",
                    },
                    {
                        "g": "Beruf",
                        "a": "der",
                        "p": "noun",
                        "t": ["profession", "job"],
                        "e": "Was bist du von Beruf?",
                    },
                    {
                        "g": "Gehalt",
                        "a": "das",
                        "p": "noun",
                        "t": ["salary"],
                        "e": "Das Gehalt wird am Monatsende gezahlt.",
                    },
                    {
                        "g": "Kollege",
                        "a": "der",
                        "p": "noun",
                        "t": ["colleague"],
                        "e": "Meine Kollegen sind sehr nett.",
                    },
                    {
                        "g": "Projekt",
                        "a": "das",
                        "p": "noun",
                        "t": ["project"],
                        "e": "Wir arbeiten an einem neuen Projekt.",
                    },
                    {
                        "g": "Überstunden",
                        "a": "die",
                        "p": "noun",
                        "t": ["overtime"],
                        "e": "Diese Woche muss ich viele Überstunden machen.",
                    },
                ],
            },
        ]

        # Expand the plan to 20 folders with generated but realistic data
        for i in range(4, 21):
            content_plan.append(
                {
                    "folder": f"Themenpaket {i}: Erweiterung",
                    "words": [
                        {
                            "g": f"Begriff-{i}-{j}",
                            "a": random.choice(["der", "die", "das"]),
                            "p": "noun",
                            "t": [f"Term {j}"],
                            "e": f"Beispielsatz für Begriff {j}.",
                        }
                        for j in range(1, 26)
                    ],
                }
            )

        print(f"Seeding high-quality data for {email}...")

        for bundle in content_plan:
            folder = Folder(name=bundle["folder"], user_id=user.id)
            db.add(folder)
            db.flush()

            for w_data in bundle["words"]:
                word = Word(
                    user_id=user.id,
                    german=w_data["g"],
                    article=w_data["a"],
                    part_of_speech=w_data["p"],
                    example=w_data["e"],
                    note="Realistisches Beispiel für Endnutzer-Testing.",
                    created_at=datetime.now(timezone.utc) - timedelta(days=random.randint(0, 30)),
                )
                db.add(word)
                db.flush()

                for t_text in w_data["t"]:
                    db.add(Translation(word_id=word.id, translation=t_text))

                db.execute(word_folder.insert().values(word_id=word.id, folder_id=folder.id))

                score = random.randint(0, 5)
                last_reviewed = datetime.now(timezone.utc) - timedelta(days=random.randint(0, 10))
                next_review = (
                    datetime.now(timezone.utc) + timedelta(days=random.randint(-2, 14))
                    if score > 0
                    else datetime.now(timezone.utc)
                )

                db.add(
                    ReviewState(
                        word_id=word.id,
                        folder_id=folder.id,
                        score=score,
                        last_reviewed=last_reviewed if score > 0 else None,
                        next_review=next_review,
                    )
                )

            db.commit()
            print(f"  Added real-world folder: {bundle['folder']}")

        print("✅ High-quality feedback data seeded successfully!")

    except Exception as e:
        print(f"❌ Error seeding user data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    seed_real_data()
