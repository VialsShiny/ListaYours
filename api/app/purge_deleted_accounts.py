"""Hard-delete accounts whose grace period is over: `python -m app.purge_deleted_accounts`, also run by the API."""

import logging
from typing import Any, cast

from sqlalchemy import delete
from sqlalchemy.engine import CursorResult
from sqlalchemy.orm import Session

from app.db.models import User
from app.db.session import SessionLocal
from app.db.types import utcnow
from app.services.auth_service import DELETION_GRACE

logger = logging.getLogger(__name__)


def purge_deleted_accounts(db: Session) -> int:
    """One statement; reservations were already released at deletion time and cascade anyway."""
    cutoff = utcnow() - DELETION_GRACE
    statement = delete(User).where(User.deleted_at.is_not(None), User.deleted_at < cutoff)
    result = cast(CursorResult[Any], db.execute(statement))
    db.commit()
    purged = result.rowcount or 0
    logger.info("Purged %d account(s) deleted more than %d days ago", purged, DELETION_GRACE.days)
    return purged


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    with SessionLocal() as db:
        purge_deleted_accounts(db)


if __name__ == "__main__":
    main()
