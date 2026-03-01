import pytest
from httpx import AsyncClient

from tests.conftest import create_test_user, get_auth_headers


@pytest.mark.asyncio
async def test_list_records_read_only(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="v_list@test.com", role="read_only")
    resp = await client.get("/api/data/", headers=get_auth_headers(user))
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


@pytest.mark.asyncio
async def test_list_records_unauthenticated(client: AsyncClient):
    resp = await client.get("/api/data/")
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_create_record_read_write(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="e_create@test.com", role="read_write")
    resp = await client.post(
        "/api/data/",
        json={"title": "Test", "content": "Test content"},
        headers=get_auth_headers(user),
    )
    assert resp.status_code == 201
    assert resp.json()["title"] == "Test"


@pytest.mark.asyncio
async def test_create_record_read_only_forbidden(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="v_create@test.com", role="read_only")
    resp = await client.post(
        "/api/data/",
        json={"title": "Test", "content": "Test content"},
        headers=get_auth_headers(user),
    )
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_get_single_record(client: AsyncClient, db_session):
    rw_user = await create_test_user(db_session, email="e_get@test.com", role="read_write")
    create_resp = await client.post(
        "/api/data/",
        json={"title": "Get Me", "content": "Some content"},
        headers=get_auth_headers(rw_user),
    )
    record_id = create_resp.json()["id"]

    ro_user = await create_test_user(db_session, email="v_get@test.com", role="read_only")
    resp = await client.get(f"/api/data/{record_id}", headers=get_auth_headers(ro_user))
    assert resp.status_code == 200
    assert resp.json()["title"] == "Get Me"


@pytest.mark.asyncio
async def test_get_record_not_found(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="v_404@test.com", role="read_only")
    resp = await client.get(
        "/api/data/00000000-0000-0000-0000-000000000000",
        headers=get_auth_headers(user),
    )
    assert resp.status_code == 404


@pytest.mark.asyncio
async def test_update_record_read_write(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="e_update@test.com", role="read_write")
    headers = get_auth_headers(user)
    create_resp = await client.post(
        "/api/data/",
        json={"title": "Before", "content": "Old"},
        headers=headers,
    )
    record_id = create_resp.json()["id"]
    resp = await client.put(
        f"/api/data/{record_id}",
        json={"title": "After"},
        headers=headers,
    )
    assert resp.status_code == 200
    assert resp.json()["title"] == "After"


@pytest.mark.asyncio
async def test_update_record_read_only_forbidden(client: AsyncClient, db_session):
    rw_user = await create_test_user(db_session, email="e_update2@test.com", role="read_write")
    create_resp = await client.post(
        "/api/data/",
        json={"title": "No Touch", "content": "Content"},
        headers=get_auth_headers(rw_user),
    )
    record_id = create_resp.json()["id"]

    ro_user = await create_test_user(db_session, email="v_update@test.com", role="read_only")
    resp = await client.put(
        f"/api/data/{record_id}",
        json={"title": "Hacked"},
        headers=get_auth_headers(ro_user),
    )
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_delete_record_read_write(client: AsyncClient, db_session):
    user = await create_test_user(db_session, email="e_delete@test.com", role="read_write")
    headers = get_auth_headers(user)
    create_resp = await client.post(
        "/api/data/",
        json={"title": "Delete Me", "content": "Bye"},
        headers=headers,
    )
    record_id = create_resp.json()["id"]
    resp = await client.delete(f"/api/data/{record_id}", headers=headers)
    assert resp.status_code == 204


@pytest.mark.asyncio
async def test_delete_record_read_only_forbidden(client: AsyncClient, db_session):
    rw_user = await create_test_user(db_session, email="e_delete2@test.com", role="read_write")
    create_resp = await client.post(
        "/api/data/",
        json={"title": "No Delete", "content": "Stay"},
        headers=get_auth_headers(rw_user),
    )
    record_id = create_resp.json()["id"]

    ro_user = await create_test_user(db_session, email="v_delete@test.com", role="read_only")
    resp = await client.delete(
        f"/api/data/{record_id}", headers=get_auth_headers(ro_user)
    )
    assert resp.status_code == 403


@pytest.mark.asyncio
async def test_admin_can_crud(client: AsyncClient, db_session):
    admin = await create_test_user(db_session, email="sa_crud@test.com", role="admin")
    headers = get_auth_headers(admin)
    # Create
    resp = await client.post(
        "/api/data/",
        json={"title": "Admin Record", "content": "Admin content"},
        headers=headers,
    )
    assert resp.status_code == 201
    record_id = resp.json()["id"]
    # Update
    resp = await client.put(
        f"/api/data/{record_id}",
        json={"title": "Updated by Admin"},
        headers=headers,
    )
    assert resp.status_code == 200
    # Delete
    resp = await client.delete(f"/api/data/{record_id}", headers=headers)
    assert resp.status_code == 204
