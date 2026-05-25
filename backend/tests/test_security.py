from app.models.domain import Folder, User


def test_gdpr_export_data(client, test_user):
    headers = {"Authorization": f"Bearer {test_user['token']}"}

    # Create some data to export
    client.post("/folders", json={"name": "GDPR Folder"}, headers=headers)

    response = client.get("/auth/me/export", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["email"] == test_user["email"]
    assert len(data["folders"]) >= 1
    assert data["folders"][0]["name"] == "GDPR Folder"


def test_gdpr_right_to_erasure(client, db):
    # Register a temporary user
    email = "delete_me@example.com"
    password = "Password123!"
    client.post("/auth/register", json={"email": email, "password": password})

    login_res = client.post("/auth/login", data={"username": email, "password": password})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create a folder for this user
    client.post("/folders", json={"name": "Transient Folder"}, headers=headers)

    # Delete the account
    del_res = client.delete("/auth/me", headers=headers)
    assert del_res.status_code == 200

    # Verify user is gone from DB
    user = db.query(User).filter(User.email == email).first()
    assert user is None

    # Verify folders are gone (cascade)
    folder = db.query(Folder).filter(Folder.name == "Transient Folder").first()
    assert folder is None
