import pytest
import time
from datetime import datetime, timezone

def test_performance_load_folders(client, db):
    # Ensure the scale test user exists and has data
    from app.models.domain import User, Folder, Word, Translation, ReviewState, word_folder, Base
    from app.core.security import get_password_hash
    import uuid
    from datetime import datetime, timezone
    
    email = "scale_test@example.com"
    password = "ScaleTest123!"
    
    user = db.query(User).filter(User.email == email).first()
    if not user:
        user = User(id=uuid.uuid4(), email=email, password_hash=get_password_hash(password))
        db.add(user)
        db.commit()
        # Seed minimal data if not using the persistent DB
        for i in range(1, 11):
            f = Folder(name=f"Scale Folder {i}", user_id=user.id)
            db.add(f)
            db.commit()
            for j in range(1, 101):
                w = Word(user_id=user.id, german=f"W-{i}-{j}", article="die", part_of_speech="noun")
                db.add(w)
                db.flush()
                db.execute(word_folder.insert().values(word_id=w.id, folder_id=f.id))
        db.commit()

    # Login
    login_res = client.post("/auth/login", data={"username": email, "password": password})
    assert login_res.status_code == 200

    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # Measure time to get all folders (10 folders with 100 words each)
    start_time = time.time()
    response = client.get("/folders", headers=headers)
    end_time = time.time()
    
    duration = end_time - start_time
    print(f"\n⏱️ Time to fetch 10 folders (with stats): {duration:.4f}s")
    
    assert response.status_code == 200
    assert len(response.json()) >= 10
    # Ensure stats are included and non-zero
    assert response.json()[0]["word_count"] == 100
    
    # Threshold check: Should be under 200ms for 10 folders on local sqlite
    assert duration < 0.2

def test_performance_get_review_word(client, db):
    # Ensure data exists
    test_performance_load_folders(client, db)
    
    email = "scale_test@example.com"
    password = "ScaleTest123!"
    login_res = client.post("/auth/login", data={"username": email, "password": password})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    
    # Get first folder ID
    folders = client.get("/folders", headers=headers).json()
    folder_id = folders[0]["id"]
    
    # Measure time to get next review word from 100 options
    start_time = time.time()
    response = client.get(f"/review/folders/{folder_id}", headers=headers)
    end_time = time.time()
    
    duration = end_time - start_time
    print(f"⏱️ Time to fetch next review word: {duration:.4f}s")
    
    assert response.status_code == 200
    assert "german" in response.json()
    
    # Threshold check: Should be very fast (< 50ms)
    assert duration < 0.05
