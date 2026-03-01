import pytest
from httpx import AsyncClient

from app.config import settings
from tests.conftest import create_test_user


@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={"email": "new@example.com", "password": "password123"},
    )
    assert resp.status_code == 201
    data = resp.json()
    assert data["email"] == "new@example.com"
    assert data["role"] == "read_only"
    assert "user_id" in data


@pytest.mark.asyncio
async def test_register_duplicate(client: AsyncClient, db_session):
    await create_test_user(db_session, email="dup@example.com")
    resp = await client.post(
        "/api/auth/register",
        json={"email": "dup@example.com", "password": "password123"},
    )
    assert resp.status_code == 409


@pytest.mark.asyncio
async def test_register_invalid_email(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={"email": "not-an-email", "password": "password123"},
    )
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_register_short_password(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={"email": "short@example.com", "password": "short"},
    )
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_login_success(client: AsyncClient, db_session):
    await create_test_user(db_session, email="login@example.com", password="password123")
    resp = await client.post(
        "/api/auth/login",
        json={"email": "login@example.com", "password": "password123"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "access_token" in data
    assert data["role"] == "read_only"
    # Check cookie is set
    assert "refresh_token" in resp.cookies


@pytest.mark.asyncio
async def test_login_wrong_password(client: AsyncClient, db_session):
    await create_test_user(db_session, email="wrongpw@example.com")
    resp = await client.post(
        "/api/auth/login",
        json={"email": "wrongpw@example.com", "password": "wrongpassword"},
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_login_not_found(client: AsyncClient):
    resp = await client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "password123"},
    )
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_refresh_valid(client: AsyncClient, db_session):
    await create_test_user(db_session, email="refresh@example.com", password="password123")
    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "refresh@example.com", "password": "password123"},
    )
    client.cookies.update(login_resp.cookies)
    resp = await client.post("/api/auth/refresh")
    assert resp.status_code == 200
    assert "access_token" in resp.json()


@pytest.mark.asyncio
async def test_refresh_no_cookie(client: AsyncClient):
    resp = await client.post("/api/auth/refresh")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_logout(client: AsyncClient, db_session):
    await create_test_user(db_session, email="logout@example.com", password="password123")
    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "logout@example.com", "password": "password123"},
    )
    client.cookies.update(login_resp.cookies)
    headers = {"Authorization": f"Bearer {login_resp.json()['access_token']}"}
    resp = await client.post("/api/auth/logout", headers=headers)
    assert resp.status_code == 200
    assert resp.json()["message"] == "Logged out"


@pytest.mark.asyncio
async def test_logout_then_refresh_fails(client: AsyncClient, db_session):
    await create_test_user(
        db_session, email="doublelogout@example.com", password="password123"
    )
    login_resp = await client.post(
        "/api/auth/login",
        json={"email": "doublelogout@example.com", "password": "password123"},
    )
    client.cookies.update(login_resp.cookies)
    headers = {"Authorization": f"Bearer {login_resp.json()['access_token']}"}
    await client.post("/api/auth/logout", headers=headers)
    resp = await client.post("/api/auth/refresh")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_first_admin(client: AsyncClient):
    resp = await client.post(
        "/api/auth/register",
        json={
            "email": settings.FIRST_ADMIN_EMAIL,
            "password": "password123",
        },
    )
    assert resp.status_code == 201
    assert resp.json()["role"] == "admin"


@pytest.mark.asyncio
async def test_matching_first_admin_email_stays_read_only_when_admin_exists(
    client: AsyncClient,
    db_session,
):
    await create_test_user(
        db_session,
        email="existing-admin@example.com",
        password="password123",
        role="admin",
    )
    resp = await client.post(
        "/api/auth/register",
        json={
            "email": settings.FIRST_ADMIN_EMAIL,
            "password": "password123",
        },
    )
    assert resp.status_code == 201
    assert resp.json()["role"] == "read_only"
