from datetime import datetime, timedelta, timezone


def test_create_folder(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}
    response = client.post("/folders", json={"name": "Test Folder"}, headers=headers)
    assert response.status_code == 200
    assert response.json()["name"] == "Test Folder"


def test_add_word_to_folder(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}

    # 1. Create folder
    folder_res = client.post("/folders", json={"name": "Vocab Test"}, headers=headers)
    folder_id = folder_res.json()["id"]

    # 2. Add word
    word_data = {
        "german": "Hause",
        "translations": ["house"],
        "part_of_speech": "noun",
        "article": "das",
    }
    response = client.post(f"/words?folder_id={folder_id}", json=word_data, headers=headers)
    assert response.status_code == 200
    assert response.json()["german"] == "Hause"

    # 3. Verify in folder
    get_folder = client.get(f"/folders/{folder_id}", headers=headers)
    assert len(get_folder.json()["words"]) == 1


def test_srs_logic_intervals(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}

    # Create folder and word
    folder_res = client.post("/folders", json={"name": "SRS Test"}, headers=headers)
    folder_id = folder_res.json()["id"]
    word_res = client.post(
        f"/words?folder_id={folder_id}",
        json={
            "german": "Lernen",
            "translations": ["to learn"],
            "part_of_speech": "verb",
            "article": "",
        },
        headers=headers,
    )
    assert word_res.status_code == 200
    word_id = word_res.json()["id"]

    # Rate word as "Perfect" (5) -> should be due in 14 days
    rate_res = client.post("/review", json={"word_id": word_id, "folder_id": folder_id, "score": 5}, headers=headers)

    assert rate_res.status_code == 200
    next_review = datetime.fromisoformat(rate_res.json()["next_review"].replace("Z", ""))
    expected_date = datetime.now(timezone.utc) + timedelta(days=14)

    # Check if dates are close (ignoring seconds)
    assert next_review.date() == expected_date.date()


def test_delete_word_clears_junction(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}
    folder_res = client.post("/folders", json={"name": "Delete Test"}, headers=headers)
    folder_id = folder_res.json()["id"]
    word_res = client.post(
        f"/words?folder_id={folder_id}",
        json={"german": "Weg", "translations": ["way"], "part_of_speech": "noun", "article": "der"},
        headers=headers,
    )
    word_id = word_res.json()["id"]

    # Delete word
    del_res = client.delete(f"/words/{word_id}", headers=headers)
    assert del_res.status_code == 200

    # Verify folder is now empty
    get_folder = client.get(f"/folders/{folder_id}", headers=headers)
    assert len(get_folder.json()["words"]) == 0
