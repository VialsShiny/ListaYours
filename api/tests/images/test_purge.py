import uuid
from datetime import timedelta

from sqlalchemy import select

from app.db.models import Image, User
from app.db.types import utcnow
from app.services.image_service import purge_orphan_images
from tests.account.helpers import image_bytes
from tests.core.helpers import create_gift
from tests.images.test_images import upload


def age(db, image_id: str, hours: int) -> None:
    image = db.get(Image, uuid.UUID(image_id))
    image.created_at = utcnow() - timedelta(hours=hours)
    db.commit()


def test_purge_drops_only_old_unreferenced_images(client, owner, db) -> None:
    referenced, recent, orphan = (upload(client, owner, image_bytes(16, 16)).json() for _ in range(3))
    create_gift(client, owner, image_url=f"https://listayours.example{referenced['url']}")
    for item in (referenced, orphan):
        age(db, item["id"], 25)
    age(db, recent["id"], 2)
    assert purge_orphan_images(db) == 1
    kept = {str(i) for i in db.scalars(select(Image.id)).all()}
    assert kept == {referenced["id"], recent["id"]}
    assert purge_orphan_images(db) == 0


def test_images_go_with_their_owner(client, owner, db) -> None:
    upload(client, owner, image_bytes(16, 16))
    db.delete(db.scalar(select(User).where(User.email == "owner@listayours-test.fr")))
    db.commit()
    assert db.scalars(select(Image.id)).all() == []
