from datetime import datetime, timedelta, timezone

from app.core.security import create_refresh_token
from app.models.domain import RefreshToken, ReviewLog, ReviewState, User, Word
from app.services.review_service import get_daily_review_counts, resolve_timezone

PASSWORD = "Password123!"
WORD = {"german": "Haus", "article": "das", "part_of_speech": "noun", "translations": ["house"]}


def _login(client, email="session@example.com"):
    client.post("/auth/register", json={"email": email, "password": PASSWORD})
    return client.post("/auth/login", data={"username": email, "password": PASSWORD}).json()


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


def _folder_with_word(client, headers, name="F"):
    folder_id = client.post("/folders", json={"name": name}, headers=headers).json()["id"]
    word_id = client.post(f"/words?folder_id={folder_id}", json=WORD, headers=headers).json()["id"]
    return folder_id, word_id


# --- Refresh token rotation / revocation ------------------------------------


def test_rotated_refresh_token_cannot_be_reused(client, db):
    tokens = _login(client)
    first = client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert first.status_code == 200

    replay = client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]})
    assert replay.status_code == 401
    # Within the grace window a replay is just rejected; the new token still works.
    assert client.post("/auth/refresh", json={"refresh_token": first.json()["refresh_token"]}).status_code == 200


def test_late_reuse_of_revoked_token_revokes_the_session(client, db):
    tokens = _login(client)
    newer = client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]}).json()

    # Pretend the original token was revoked long ago, i.e. a copy is being replayed.
    db.query(RefreshToken).filter(RefreshToken.revoked_at.isnot(None)).update(
        {RefreshToken.revoked_at: datetime.now(timezone.utc) - timedelta(minutes=5)}
    )
    db.commit()

    assert client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]}).status_code == 401
    # The legitimate holder's newer token is now revoked too.
    assert client.post("/auth/refresh", json={"refresh_token": newer["refresh_token"]}).status_code == 401


def test_logout_revokes_only_that_session(client):
    laptop = _login(client)
    phone = client.post("/auth/login", data={"username": "session@example.com", "password": PASSWORD}).json()

    assert client.post("/auth/logout", json={"refresh_token": laptop["refresh_token"]}).status_code == 200
    assert client.post("/auth/refresh", json={"refresh_token": laptop["refresh_token"]}).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": phone["refresh_token"]}).status_code == 200


def test_logout_with_garbage_token_is_harmless(client):
    assert client.post("/auth/logout", json={"refresh_token": "not-a-jwt"}).status_code == 200


def test_password_reset_signs_out_everywhere(client, db):
    tokens = _login(client)
    client.post("/auth/forgot-password", json={"email": "session@example.com"})
    user = db.query(User).filter(User.email == "session@example.com").first()
    db.refresh(user)

    # Make the existing tokens predate the reset (iat has 1-second precision).
    reset_at = datetime.now(timezone.utc) + timedelta(seconds=2)
    res = client.post("/auth/reset-password", json={"token": user.reset_token, "new_password": "NewPassword1!"})
    assert res.status_code == 200
    db.refresh(user)
    assert user.tokens_revoked_at is not None
    assert db.query(RefreshToken).filter(RefreshToken.revoked_at.is_(None)).count() == 0
    user.tokens_revoked_at = reset_at
    db.commit()

    assert client.get("/folders", headers=_auth(tokens["access_token"])).status_code == 401
    assert client.post("/auth/refresh", json={"refresh_token": tokens["refresh_token"]}).status_code == 401


def test_legacy_untracked_refresh_token_is_accepted_once(client, db):
    _login(client)
    user = db.query(User).filter(User.email == "session@example.com").first()
    # A token signed before server-side tracking existed has no RefreshToken row.
    legacy = create_refresh_token(data={"sub": str(user.id)})

    res = client.post("/auth/refresh", json={"refresh_token": legacy})
    assert res.status_code == 200
    # The replacement is tracked and rotates normally.
    assert client.post("/auth/refresh", json={"refresh_token": res.json()["refresh_token"]}).status_code == 200


# --- Practice mode ----------------------------------------------------------


def test_practice_on_word_not_due_keeps_schedule(client, db):
    headers = _auth(_login(client)["access_token"])
    folder_id, word_id = _folder_with_word(client, headers)
    client.post("/review", json={"word_id": word_id, "folder_id": folder_id, "score": 3}, headers=headers)
    state = db.query(ReviewState).filter(ReviewState.word_id == word_id).first()
    before = (state.next_review, state.interval_days, state.ease_factor, state.score)

    res = client.post(
        "/review", json={"word_id": word_id, "folder_id": folder_id, "score": 5, "practice": True}, headers=headers
    )
    assert res.status_code == 200
    assert res.json()["scheduled"] is False
    db.refresh(state)
    assert (state.next_review, state.interval_days, state.ease_factor, state.score) == before
    # Still counted for activity stats.
    assert db.query(ReviewLog).filter(ReviewLog.word_id == word_id).count() == 2


def test_practice_on_new_word_schedules_normally(client, db):
    headers = _auth(_login(client)["access_token"])
    folder_id, word_id = _folder_with_word(client, headers)

    res = client.post(
        "/review", json={"word_id": word_id, "folder_id": folder_id, "score": 3, "practice": True}, headers=headers
    )
    assert res.json()["scheduled"] is True
    assert db.query(ReviewState).filter(ReviewState.word_id == word_id).first().interval_days == 3.0


# --- Folder deletion ----------------------------------------------------------


def test_deleting_folder_deletes_its_words_but_keeps_shared_ones(client, db):
    headers = _auth(_login(client)["access_token"])
    doomed, only_here = _folder_with_word(client, headers, "Doomed")
    other, _ = _folder_with_word(client, headers, "Other")
    shared = client.post(f"/words?folder_id={doomed}", json={**WORD, "german": "Baum"}, headers=headers).json()["id"]
    client.post(f"/words/folders/{other}/words/{shared}", headers=headers)

    assert client.delete(f"/folders/{doomed}", headers=headers).status_code == 200
    assert db.get(Word, only_here) is None
    assert db.get(Word, shared) is not None
    assert {w["german"] for w in client.get(f"/folders/{other}", headers=headers).json()["words"]} == {"Haus", "Baum"}


# --- Stats timezone bucketing -------------------------------------------------


def test_stats_bucket_by_local_day(client, db):
    headers = _auth(_login(client)["access_token"])
    folder_id, word_id = _folder_with_word(client, headers)
    user = db.query(User).filter(User.email == "session@example.com").first()

    # 23:30 UTC on Jan 9 is already Jan 10 in Berlin (UTC+1).
    now = datetime(2027, 1, 10, 12, 0, tzinfo=timezone.utc)
    db.add(ReviewLog(word_id=word_id, folder_id=folder_id, score=3, reviewed_at=datetime(2027, 1, 9, 23, 30)))
    db.commit()

    utc = {d["date"]: d["count"] for d in get_daily_review_counts(db, user.id, resolve_timezone("UTC"), now=now)}
    berlin = {
        d["date"]: d["count"] for d in get_daily_review_counts(db, user.id, resolve_timezone("Europe/Berlin"), now=now)
    }
    assert utc["2027-01-09"] == 1 and utc["2027-01-10"] == 0
    assert berlin["2027-01-09"] == 0 and berlin["2027-01-10"] == 1
    assert len(berlin) == 7


def test_stats_endpoint_accepts_tz_and_ignores_invalid(client):
    headers = _auth(_login(client)["access_token"])
    for tz in ("Europe/Berlin", "Not/AZone"):
        res = client.get(f"/review/stats?tz={tz}", headers=headers)
        assert res.status_code == 200
        assert len(res.json()) == 7
