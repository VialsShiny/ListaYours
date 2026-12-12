"""Owner-uploaded gift pictures: storage, public lookup, and the purge of uploads no gift ever used."""

import logging
import re
import uuid
from datetime import timedelta

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.db.models import Gift, Image, User
from app.db.types import utcnow
from app.schemas.image import ImageOut
from app.services.errors import NotFound, ServiceError
from app.utils.images import AVATAR_MEDIA_TYPE, ImageError, prepare_gift_image

IMAGE_PATH = "/api/images/"
ORPHAN_GRACE = timedelta(hours=24)
IMAGE_ID = re.compile(re.escape(IMAGE_PATH) + r"([0-9a-fA-F-]{36})")
NO_IMAGE = "Image introuvable."

logger = logging.getLogger(__name__)


def store_image(db: Session, owner: User, data: bytes) -> ImageOut:
    try:
        webp, width, height = prepare_gift_image(data)
    except ImageError as error:
        raise ServiceError(error.message, 422) from error
    image = Image(owner_id=owner.id, data=webp, content_type=AVATAR_MEDIA_TYPE, width=width, height=height)
    db.add(image)
    db.commit()
    return ImageOut(id=image.id, url=f"{IMAGE_PATH}{image.id}", width=width, height=height)


def read_image(db: Session, image_id: uuid.UUID) -> bytes:
    data = db.scalar(select(Image.data).where(Image.id == image_id))
    if data is None:
        raise NotFound(NO_IMAGE)
    return data


def _referenced_ids(db: Session) -> set[uuid.UUID]:
    urls = db.scalars(select(Gift.image_url).where(Gift.image_url.contains(IMAGE_PATH))).all()
    found: set[uuid.UUID] = set()
    for url in urls:
        for match in IMAGE_ID.findall(url or ""):
            try:
                found.add(uuid.UUID(match))
            except ValueError:
                continue
    return found


def purge_orphan_images(db: Session) -> int:
    """Uploads older than the grace period that no gift points to were abandoned in the form: drop them."""
    stale = db.scalars(select(Image.id).where(Image.created_at < utcnow() - ORPHAN_GRACE)).all()
    orphans = set(stale) - _referenced_ids(db)
    if orphans:
        db.execute(delete(Image).where(Image.id.in_(orphans)))
    db.commit()
    logger.info("Purged %d orphan image(s)", len(orphans))
    return len(orphans)
