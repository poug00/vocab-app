import pytest
from datetime import datetime, timedelta, timezone

def test_full_user_journey(client):
    # 1. Registration
    email = "journey@example.com"
    password = "Password123!"
    reg_res = client.post("/auth/register", json={"email": email, "password": password})
    assert reg_res.status_code == 200
    
    # 2. Login
    login_res = client.post("/auth/login", data={"username": email, "password": password})
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 3. Create Folder
    folder_res = client.post("/folders", json={"name": "Travel"}, headers=headers)
    assert folder_res.status_code == 200
    folder_id = folder_res.json()["id"]
    
    # 4. Create Word in Folder
    word_data = {
        "german": "Bahnhof",
        "article": "der",
        "translations": ["train station"],
        "part_of_speech": "noun"
    }
    word_res = client.post(f"/words?folder_id={folder_id}", json=word_data, headers=headers)
    assert word_res.status_code == 200
    word_id = word_res.json()["id"]
    
    # 5. Get Folder Details (Verify word count)
    get_folder = client.get(f"/folders/{folder_id}", headers=headers)
    assert get_folder.status_code == 200
    assert get_folder.json()["word_count"] == 1
    assert len(get_folder.json()["words"]) == 1
    
    # 6. Start Review (Get next word)
    review_res = client.get(f"/review/folders/{folder_id}", headers=headers)
    assert review_res.status_code == 200
    assert review_res.json()["german"] == "Bahnhof"
    
    # 7. Rate Word
    rate_res = client.post("/review", json={
        "word_id": word_id,
        "folder_id": folder_id,
        "score": 4 # Good
    }, headers=headers)
    assert rate_res.status_code == 200
    
    # 8. Check Stats
    stats_res = client.get("/review/stats", headers=headers)
    assert stats_res.status_code == 200
    # Find today's date in stats
    today_str = str(datetime.now(timezone.utc).date())
    today_stat = next((s for s in stats_res.json() if s["date"] == today_str), None)
    assert today_stat is not None
    assert today_stat["count"] == 1
    
    # 9. Update Word
    update_data = word_data.copy()
    update_data["note"] = "Central Station"
    update_res = client.put(f"/words/{word_id}", json=update_data, headers=headers)
    assert update_res.status_code == 200
    assert update_res.json()["note"] == "Central Station"
    
    # 10. Delete Word and Verify Cascades
    del_res = client.delete(f"/words/{word_id}", headers=headers)
    assert del_res.status_code == 200
    
    # Verify word is gone from folder
    get_folder_after = client.get(f"/folders/{folder_id}", headers=headers)
    assert get_folder_after.json()["word_count"] == 0
    
    # Verify no words left for review
    review_after = client.get(f"/review/folders/{folder_id}", headers=headers)
    assert review_after.status_code == 404
    assert review_after.json()["detail"] == "No words to review in this folder"

def test_unauthorized_access(client):
    # Try to get folders without token
    res = client.get("/folders")
    assert res.status_code == 401

def test_access_other_user_folder(client):
    # User 1
    client.post("/auth/register", json={"email": "u1@ex.com", "password": "Password123!"})
    l1 = client.post("/auth/login", data={"username": "u1@ex.com", "password": "Password123!"})
    t1 = l1.json()["access_token"]
    f1 = client.post("/folders", json={"name": "U1 Folder"}, headers={"Authorization": f"Bearer {t1}"})
    f1_id = f1.json()["id"]
    
    # User 2
    client.post("/auth/register", json={"email": "u2@ex.com", "password": "Password123!"})
    l2 = client.post("/auth/login", data={"username": "u2@ex.com", "password": "Password123!"})
    t2 = l2.json()["access_token"]
    
    # User 2 tries to access User 1's folder
    res = client.get(f"/folders/{f1_id}", headers={"Authorization": f"Bearer {t2}"})
    assert res.status_code == 404
