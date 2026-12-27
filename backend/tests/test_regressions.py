import pytest

from app.core.rate_limit import limiter
from app.models.domain import ReviewLog, ReviewState, User, Word
from app.schemas.word import MAX_IMPORT_WORDS

WORD = {"german": "Haus", "article": "das", "part_of_speech": "noun", "translations": ["house"]}


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def _reviewed_word(client, headers):
    """Create a folder holding one word that has been reviewed (has ReviewState + ReviewLog rows)."""
    folder_id = client.post("/folders", json={"name": "Reviewed"}, headers=headers).json()["id"]
    word_id = client.post(f"/words?folder_id={folder_id}", json=WORD, headers=headers).json()["id"]
    res = client.post("/review", json={"word_id": word_id, "folder_id": folder_id, "score": 3}, headers=headers)
    assert res.status_code == 200
    return folder_id, word_id


# --- Deleting reviewed data (production failed with ForeignKeyViolation) -----


def test_delete_reviewed_word(client, test_user, db):
    headers = _auth(test_user["token"])
    _, word_id = _reviewed_word(client, headers)

    assert client.delete(f"/words/{word_id}", headers=headers).status_code == 200
    assert db.query(ReviewState).filter(ReviewState.word_id == word_id).count() == 0
    assert db.query(ReviewLog).filter(ReviewLog.word_id == word_id).count() == 0


def test_delete_reviewed_folder(client, test_user, db):
    headers = _auth(test_user["token"])
    folder_id, _ = _reviewed_word(client, headers)

    assert client.delete(f"/folders/{folder_id}", headers=headers).status_code == 200
    assert db.query(ReviewState).filter(ReviewState.folder_id == folder_id).count() == 0
    assert db.query(ReviewLog).filter(ReviewLog.folder_id == folder_id).count() == 0


def test_delete_account_with_review_history(client, test_user, db):
    headers = _auth(test_user["token"])
    _reviewed_word(client, headers)

    assert client.delete("/auth/me", headers=headers).status_code == 200
    assert db.query(User).filter(User.email == test_user["email"]).first() is None
    assert db.query(Word).count() == 0
    assert db.query(ReviewLog).count() == 0


# --- Word endpoints ---------------------------------------------------------


def test_create_word_with_foreign_folder_leaves_no_orphan(client, test_user, db):
    headers = _auth(test_user["token"])

    res = client.post("/words?folder_id=999999", json=WORD, headers=headers)
    assert res.status_code == 404
    assert db.query(Word).filter(Word.german == "Haus").count() == 0


def test_add_word_to_folder_twice_is_idempotent(client, test_user):
    headers = _auth(test_user["token"])
    home = client.post("/folders", json={"name": "Home"}, headers=headers).json()["id"]
    folder_id = client.post("/folders", json={"name": "Twice"}, headers=headers).json()["id"]
    word_id = client.post(f"/words?folder_id={home}", json=WORD, headers=headers).json()["id"]

    for _ in range(2):
        assert client.post(f"/words/folders/{folder_id}/words/{word_id}", headers=headers).status_code == 200
    assert client.get(f"/folders/{folder_id}", headers=headers).json()["word_count"] == 1


def test_create_word_rejects_empty_german(client, test_user):
    headers = _auth(test_user["token"])
    folder_id = client.post("/folders", json={"name": "Empty"}, headers=headers).json()["id"]
    res = client.post(f"/words?folder_id={folder_id}", json={**WORD, "german": ""}, headers=headers)
    assert res.status_code == 422


def test_create_word_requires_folder(client, test_user):
    res = client.post("/words", json=WORD, headers=_auth(test_user["token"]))
    assert res.status_code == 422


# --- Import -----------------------------------------------------------------


def test_export_import_round_trip(client, test_user):
    headers = _auth(test_user["token"])
    src = client.post("/folders", json={"name": "Source"}, headers=headers).json()["id"]
    verb = {
        "german": "anrufen",
        "article": "-",
        "part_of_speech": "verb",
        "translations": ["to call"],
        "is_separable": True,
        "perfekt": "hat angerufen",
    }
    client.post(f"/words?folder_id={src}", json=WORD, headers=headers)
    client.post(f"/words?folder_id={src}", json=verb, headers=headers)

    exported = client.get(f"/folders/{src}/export", headers=headers).json()
    dst = client.post("/folders", json={"name": "Copy"}, headers=headers).json()["id"]
    res = client.post(f"/folders/{dst}/import", json=exported["words"], headers=headers)
    assert res.status_code == 200
    assert res.json()["count"] == 2

    copied = {w["german"]: w for w in client.get(f"/folders/{dst}", headers=headers).json()["words"]}
    assert copied["anrufen"]["is_separable"] is True
    assert copied["anrufen"]["perfekt"] == "hat angerufen"
    assert [t["translation"] for t in copied["Haus"]["translations"]] == ["house"]


def test_import_rejects_invalid_words(client, test_user, db):
    headers = _auth(test_user["token"])
    folder_id = client.post("/folders", json={"name": "Bad import"}, headers=headers).json()["id"]

    res = client.post(f"/folders/{folder_id}/import", json=[WORD, {"translations": ["no german"]}], headers=headers)
    assert res.status_code == 422
    # Validation happens before any write, so the valid entry wasn't imported either.
    assert db.query(Word).count() == 0


def test_import_rejects_oversized_payload(client, test_user):
    headers = _auth(test_user["token"])
    folder_id = client.post("/folders", json={"name": "Huge"}, headers=headers).json()["id"]

    res = client.post(f"/folders/{folder_id}/import", json=[WORD] * (MAX_IMPORT_WORDS + 1), headers=headers)
    assert res.status_code == 422


# --- Rate limiting ----------------------------------------------------------


@pytest.fixture
def rate_limited():
    limiter.reset()
    limiter.enabled = True
    yield
    limiter.enabled = False
    limiter.reset()


def test_login_is_rate_limited(client, rate_limited):
    statuses = [
        client.post("/auth/login", data={"username": "nobody@example.com", "password": "wrong"}).status_code
        for _ in range(11)
    ]
    assert statuses[:10] == [401] * 10
    assert statuses[10] == 429


def test_default_rate_limit_applies_to_all_routes(client, rate_limited, monkeypatch):
    # Health has no explicit limit; it must still be covered by the default.
    from app.core.config import settings

    statuses = [client.get("/health").status_code for _ in range(settings.RATE_LIMIT_PER_MINUTE + 1)]
    assert statuses[-1] == 429
