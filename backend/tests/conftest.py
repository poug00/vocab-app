import os

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.core.rate_limit import limiter
from app.db.database import Base, get_db
from app.main import app

# Use an in-memory SQLite database for testing by default, but allow override
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./test.db")

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})


# Enable Foreign Keys for SQLite during tests
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Every TestClient request comes from the same address, so rate limiting would
# make unrelated tests flaky. Tests that exercise it re-enable it explicitly.
limiter.enabled = False


@pytest.fixture(scope="function")
def db():
    # If using test.db, recreate it every time. If using vocab.db, assume it's pre-seeded.
    is_ephemeral = "test.db" in SQLALCHEMY_DATABASE_URL or ":memory:" in SQLALCHEMY_DATABASE_URL

    if is_ephemeral:
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)

    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="function")
def client(db):
    def override_get_db():
        try:
            yield db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


@pytest.fixture
def test_user(client):
    """Fixture to create and log in a test user."""
    user_data = {"email": "test@example.com", "password": "Password123!"}
    client.post("/auth/register", json=user_data)

    login_res = client.post("/auth/login", data={"username": user_data["email"], "password": user_data["password"]})
    token = login_res.json()["access_token"]
    return {"email": user_data["email"], "token": token}
