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


def _make_word(client, headers, folder_name, german):
    folder_id = client.post("/folders", json={"name": folder_name}, headers=headers).json()["id"]
    word_id = client.post(
        f"/words?folder_id={folder_id}",
        json={"german": german, "translations": ["x"], "part_of_speech": "verb", "article": ""},
        headers=headers,
    ).json()["id"]
    return folder_id, word_id


def _rate(client, headers, folder_id, word_id, score):
    res = client.post(
        "/review",
        json={"word_id": word_id, "folder_id": folder_id, "score": score},
        headers=headers,
    )
    assert res.status_code == 200
    return datetime.fromisoformat(res.json()["next_review"].replace("Z", ""))


def test_srs_progression_grows_interval(client, test_user):
    """Repeated successful reviews must push the next review further out."""
    headers = {"Authorization": f"Bearer {test_user['token']}"}
    folder_id, word_id = _make_word(client, headers, "Progression", "gehen")

    now = datetime.now(timezone.utc)
    first = _rate(client, headers, folder_id, word_id, 4)
    second = _rate(client, headers, folder_id, word_id, 4)

    first_interval = (first - now).total_seconds()
    second_interval = (second - now).total_seconds()
    assert second_interval > first_interval


def test_srs_again_resets_interval(client, test_user):
    """Rating 'Again' (1) must schedule an almost-immediate re-review."""
    headers = {"Authorization": f"Bearer {test_user['token']}"}
    folder_id, word_id = _make_word(client, headers, "Lapse", "sprechen")

    _rate(client, headers, folder_id, word_id, 5)  # 14 days out
    now = datetime.now(timezone.utc)
    after_lapse = _rate(client, headers, folder_id, word_id, 1)
    assert (after_lapse - now) < timedelta(hours=1)


def test_review_rejects_invalid_score(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}
    folder_id, word_id = _make_word(client, headers, "Bad Score", "kommen")

    res = client.post(
        "/review",
        json={"word_id": word_id, "folder_id": folder_id, "score": 6},
        headers=headers,
    )
    assert res.status_code == 422
