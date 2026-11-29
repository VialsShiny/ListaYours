from datetime import timedelta

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.db.models import Reservation, User
from app.db.types import utcnow
from app.purge_deleted_accounts import purge_deleted_accounts
from app.utils.session import SESSION_COOKIE
from tests.account.helpers import headers, image_bytes
from tests.conftest import auth_headers
from tests.core.helpers import create_gift, reserve

EMAIL = "visitor@listayours-test.fr"
LOGIN = {"email": EMAIL, "password": "motdepasse123"}
BODY = {"password": "motdepasse123"}
SAME_SITE = {"Sec-Fetch-Site": "same-origin"}


def mark_deleted(db, email: str, days_ago: int) -> None:
    user = db.scalar(select(User).where(User.email == email))
    user.deleted_at = utcnow() - timedelta(days=days_ago)
    db.commit()


def test_delete_releases_reservations_and_signs_out_everywhere(
    client: TestClient, owner, visitor, visitor2, db
) -> None:
    gift = create_gift(client, owner, "Écran")
    assert reserve(client, visitor, gift["id"]).status_code == 201
    client.put("/api/account/avatar", content=image_bytes(64, 64), headers=headers(visitor))
    client.post("/api/auth/login", json=LOGIN)
    assert client.cookies.get(SESSION_COOKIE)

    response = client.request("DELETE", "/api/account", json=BODY, headers=SAME_SITE)
    assert response.status_code == 204, response.text
    assert client.cookies.get(SESSION_COOKIE) is None
    assert client.get("/api/auth/me", headers=headers(visitor)).status_code == 401
    assert client.get("/api/account", headers=headers(visitor)).status_code == 401
    assert db.scalars(select(Reservation)).all() == []
    assert reserve(client, visitor2, gift["id"]).status_code == 201
    user = db.scalar(select(User).where(User.email == EMAIL))
    assert user.deleted_at is not None
    assert user.avatar is None and user.avatar_updated_at is None


def test_owner_cannot_delete_the_account(client: TestClient, owner) -> None:
    response = client.request("DELETE", "/api/account", json=BODY, headers=headers(owner))
    assert response.status_code == 409
    assert "propriétaire" in response.json()["detail"]
    assert client.get("/api/auth/me", headers=headers(owner)).status_code == 200


def test_wrong_or_missing_password_is_refused(client: TestClient, visitor) -> None:
    wrong = client.request("DELETE", "/api/account", json={"password": "pasdutout"}, headers=headers(visitor))
    assert wrong.status_code == 400
    assert client.request("DELETE", "/api/account", json={}, headers=headers(visitor)).status_code == 422
    assert client.request("DELETE", "/api/account", json=BODY).status_code == 401
    assert client.get("/api/auth/me", headers=headers(visitor)).status_code == 200


def test_login_within_the_grace_period_restores_the_account(client: TestClient, visitor, db) -> None:
    assert client.request("DELETE", "/api/account", json=BODY, headers=headers(visitor)).status_code == 204
    mark_deleted(db, EMAIL, days_ago=29)
    login = client.post("/api/auth/login", json=LOGIN)
    assert login.status_code == 200, login.text
    assert client.get("/api/auth/me", headers=auth_headers(login.json()["access_token"])).status_code == 200
    db.expire_all()
    assert db.scalar(select(User).where(User.email == EMAIL)).deleted_at is None


def test_login_after_the_grace_period_is_refused(client: TestClient, visitor, db) -> None:
    assert client.request("DELETE", "/api/account", json=BODY, headers=headers(visitor)).status_code == 204
    mark_deleted(db, EMAIL, days_ago=31)
    assert client.post("/api/auth/login", json=LOGIN).status_code == 401
    db.expire_all()
    assert db.scalar(select(User).where(User.email == EMAIL)).deleted_at is not None


def test_purge_removes_only_expired_accounts(client: TestClient, visitor, visitor2, owner, db) -> None:
    mark_deleted(db, EMAIL, days_ago=31)
    mark_deleted(db, "visitor2@listayours-test.fr", days_ago=29)
    assert purge_deleted_accounts(db) == 1
    emails = set(db.scalars(select(User.email)).all())
    assert emails == {"visitor2@listayours-test.fr", "owner@listayours-test.fr"}
    assert purge_deleted_accounts(db) == 0
