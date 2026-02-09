def test_login_success(client, admin_user):
    response = client.post("/api/v1/auth/login", json={
        "email": "admin@test.com",
        "password": "password123",
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "admin@test.com"
    assert data["user"]["role"] == "admin"


def test_login_wrong_password(client, admin_user):
    response = client.post("/api/v1/auth/login", json={
        "email": "admin@test.com",
        "password": "wrongpassword",
    })
    assert response.status_code == 401


def test_login_nonexistent_email(client):
    response = client.post("/api/v1/auth/login", json={
        "email": "nobody@test.com",
        "password": "password123",
    })
    assert response.status_code == 401


def test_get_me(client, auth_headers):
    response = client.get("/api/v1/auth/me", headers=auth_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "admin@test.com"


def test_get_me_no_token(client):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401


def test_register_as_admin(client, auth_headers):
    response = client.post("/api/v1/auth/register", headers=auth_headers, json={
        "email": "newuser@test.com",
        "password": "newpassword",
        "first_name": "New",
        "last_name": "User",
        "role": "viewer",
    })
    assert response.status_code == 200
    assert response.json()["email"] == "newuser@test.com"


def test_register_as_viewer_forbidden(client, viewer_token):
    response = client.post(
        "/api/v1/auth/register",
        headers={"Authorization": f"Bearer {viewer_token}"},
        json={
            "email": "hack@test.com",
            "password": "password",
            "first_name": "Hack",
            "last_name": "Er",
        },
    )
    assert response.status_code == 403


def test_register_duplicate_email(client, auth_headers, admin_user):
    response = client.post("/api/v1/auth/register", headers=auth_headers, json={
        "email": "admin@test.com",
        "password": "password",
        "first_name": "Dup",
        "last_name": "User",
    })
    assert response.status_code == 409


def test_reset_password_always_ok(client):
    response = client.post("/api/v1/auth/reset-password", json={"email": "anybody@test.com"})
    assert response.status_code == 200
