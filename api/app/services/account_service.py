from datetime import UTC, datetime

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db.models import Reservation, User
from app.db.types import utcnow
from app.schemas.account import AccountDelete, PasswordChange, ProfileUpdate
from app.services.auth_service import EMAIL_TAKEN, hash_password, revoke_sessions, verify_password
from app.services.db import commit_or_conflict
from app.services.errors import Conflict, ServiceError
from app.utils.images import ImageError, prepare_avatar

EMAIL_RESERVED = "Cet e-mail est réservé."
OWNER_EMAIL_FIXED = "L'e-mail du propriétaire est fixé par la configuration."
WRONG_PASSWORD = "Mot de passe actuel incorrect."
PASSWORD_REQUIRED = "Le mot de passe actuel est requis pour changer d'e-mail."
NO_AVATAR = "Pas de photo pour ce compte."
OWNER_UNDELETABLE = "Le compte du propriétaire est lié à la configuration du site et ne peut pas être supprimé."


class AccountError(ServiceError):
    pass


def _check_email_change(db: Session, user: User, email: str, current_password: str | None) -> None:
    """A new e-mail needs the current password, must not be the owner's, and must be free."""
    if not current_password:
        raise AccountError(PASSWORD_REQUIRED, 400)
    if not verify_password(current_password, user.password_hash):
        raise AccountError(WRONG_PASSWORD, 400)
    owner_email = get_settings().owner_email
    if user.is_owner and email != owner_email:
        raise Conflict(OWNER_EMAIL_FIXED)
    if email == owner_email and not user.is_owner:
        raise Conflict(EMAIL_RESERVED)
    other = db.scalar(select(User).where(User.email == email, User.id != user.id))
    if other is not None:
        raise Conflict(EMAIL_TAKEN)


def update_profile(db: Session, user: User, payload: ProfileUpdate) -> User:
    """Change the display name and / or the e-mail of the caller; the role is never touched."""
    changes = payload.model_dump(exclude_unset=True)
    if changes.get("email") is not None:
        email = changes["email"].strip().lower()
        if email != user.email:
            _check_email_change(db, user, email, changes.get("current_password"))
            user.email = email
    if changes.get("display_name") is not None:
        user.display_name = changes["display_name"]
    commit_or_conflict(db, EMAIL_TAKEN)
    db.refresh(user)
    return user


def change_password(db: Session, user: User, payload: PasswordChange) -> User:
    """Set a new password and revoke every existing session; the caller re-issues one for the current browser."""
    if not verify_password(payload.current_password, user.password_hash):
        raise AccountError(WRONG_PASSWORD, 400)
    user.password_hash = hash_password(payload.new_password)
    revoke_sessions(user)
    db.commit()
    db.refresh(user)
    return user


def set_avatar(db: Session, user: User, data: bytes) -> User:
    """Replace the caller's picture with a re-encoded 256 px square; the client file is never stored as is."""
    try:
        user.avatar = prepare_avatar(data)
    except ImageError as error:
        raise AccountError(error.message, 422) from error
    user.avatar_updated_at = datetime.now(UTC)
    db.commit()
    db.refresh(user)
    return user


def clear_avatar(db: Session, user: User) -> User:
    user.avatar = None
    user.avatar_updated_at = None
    db.commit()
    db.refresh(user)
    return user


def require_avatar(user: User) -> bytes:
    if user.avatar is None:
        raise AccountError(NO_AVATAR, 404)
    return user.avatar


def delete_account(db: Session, user: User, payload: AccountDelete) -> None:
    """Soft-delete: the account is deactivated and every session revoked at once, the reservations are released
    now, the picture is dropped; the row itself is purged after the grace period (see `app.purge_deleted_accounts`)."""
    if not verify_password(payload.password, user.password_hash):
        raise AccountError(WRONG_PASSWORD, 400)
    if user.is_owner:
        raise Conflict(OWNER_UNDELETABLE)
    db.execute(delete(Reservation).where(Reservation.visitor_id == user.id))
    user.deleted_at = utcnow()
    user.avatar = None
    user.avatar_updated_at = None
    revoke_sessions(user)
    db.commit()
