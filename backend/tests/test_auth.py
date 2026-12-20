from app.main import app
from app.security.dependencies import get_current_user

def test_login_invalid_credentials(client):
    response = client.post(
        "/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "WrongPassword123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect email or password"

    assert "refresh_token" not in client.cookies


def test_login_valid_credentials(client):
    register_response = client.post(
        "/auth/register",
        json={
            "email": "test2@example.com",
            "password": "SecurePassword123"
        }
    )

    assert register_response.status_code == 201
    assert register_response.json()["email"] == "test2@example.com"

    login_response = client.post(
        "/auth/login",
        json={
            "email": "test2@example.com",
            "password": "SecurePassword123"
        }
    )

    assert login_response.status_code == 200

    data = login_response.json()

    assert isinstance(data["access_token"], str)
    assert len(data["access_token"]) > 0
    assert data["token_type"] == "bearer"


    assert "refresh_token" in client.cookies
    assert client.cookies["refresh_token"] != ""

    assert "httponly" in login_response.headers["set-cookie"].lower()


def test_access_protected_route_without_token(client):
    app.dependency_overrides.pop(get_current_user, None)

    response = client.get("/auth/me")

    assert response.status_code == 401


def test_access_protected_route_with_valid_token(client):
    register_response = client.post(
        "/auth/register",
        json={
            "email": "jwtuser@example.com",
            "password": "SecurePassword123"
        }
    )

    assert register_response.status_code == 201
    user_id = register_response.json()["id"]

    login_response = client.post(
        "/auth/login",
        json={
            "email": "jwtuser@example.com",
            "password": "SecurePassword123"
        }
    )

    assert login_response.status_code == 200
    access_token = login_response.json()["access_token"]

    app.dependency_overrides.pop(get_current_user, None)

    response = client.get(
        "/auth/me",
        headers={
            "Authorization": f"Bearer {access_token}"
        }
    )

    assert response.status_code == 200
    assert response.json()["id"] == user_id
    assert response.json()["email"] == "jwtuser@example.com"


def test_refresh_token_rotation(client):
    register_response = client.post(
        "/auth/register",
        json={
            "email": "refresh@example.com",
            "password": "SecurePassword123"
        }
    )

    assert register_response.status_code == 201

    login_response = client.post(
        "/auth/login",
        json={
            "email": "refresh@example.com",
            "password": "SecurePassword123"
        }
    )

    assert login_response.status_code == 200

    old_refresh_token = client.cookies["refresh_token"]

    refresh_response = client.post("/auth/refresh")

    assert refresh_response.status_code == 200
    assert refresh_response.json()["token_type"] == "bearer"
    assert refresh_response.json()["access_token"]

    new_refresh_token = client.cookies["refresh_token"]

    assert new_refresh_token != old_refresh_token

    client.cookies.set(
        "refresh_token",
        old_refresh_token,
        path="/auth"
    )

    reuse_response = client.post("/auth/refresh")

    assert reuse_response.status_code == 401


def test_logout_revokes_refresh_token(client):
    register_response = client.post(
        "/auth/register",
        json={
             "email": "logout@example.com",
            "password": "SecurePassword123"
        }
    )

    assert register_response.status_code == 201

    login_response = client.post(
        "/auth/login",
        json={
            "email": "logout@example.com",
            "password": "SecurePassword123"
        }
    )

    assert login_response.status_code == 200
    refresh_token = client.cookies["refresh_token"]

    logout_response = client.post("/auth/logout")

    assert logout_response.status_code == 204
    assert "refresh_token" not in client.cookies

    client.cookies.set(
        "refresh_token",
        refresh_token,
        path="/auth"
    )

    refresh_response = client.post("/auth/refresh")

    assert refresh_response.status_code == 401