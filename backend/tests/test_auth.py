import pytest

def test_register_success(client):
    response = client.post("/auth/register", json={
        "email": "newuser@example.com",
        "password": "Password123!"
    })
    assert response.status_code == 200
    assert response.json()["email"] == "newuser@example.com"

def test_register_duplicate_email(client):
    user_data = {"email": "duplicate@example.com", "password": "Password123!"}
    client.post("/auth/register", json=user_data)
    response = client.post("/auth/register", json=user_data)
    assert response.status_code == 400
    assert "already registered" in response.json()["detail"]

def test_register_weak_password(client):
    response = client.post("/auth/register", json={
        "email": "weak@example.com",
        "password": "123" # Too short
    })
    assert response.status_code == 422 # Pydantic validation error

def test_login_success(client):
    user_data = {"email": "login@example.com", "password": "Password123!"}
    client.post("/auth/register", json=user_data)
    
    response = client.post("/auth/login", data={
        "username": user_data["email"],
        "password": user_data["password"]
    })
    assert response.status_code == 200
    assert "access_token" in response.json()
    assert "refresh_token" in response.json()

def test_login_invalid_credentials(client):
    response = client.post("/auth/login", data={
        "username": "wrong@example.com",
        "password": "WrongPassword123!"
    })
    assert response.status_code == 401

def test_token_refresh(client):
    user_data = {"email": "refresh@example.com", "password": "Password123!"}
    client.post("/auth/register", json=user_data)
    login_res = client.post("/auth/login", data={
        "username": user_data["email"],
        "password": user_data["password"]
    })
    refresh_token = login_res.json()["refresh_token"]
    
    response = client.post("/auth/refresh", json={"refresh_token": refresh_token})
    assert response.status_code == 200
    assert "access_token" in response.json()
