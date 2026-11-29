"""EUR conversion from the ECB daily reference rates: fetched at most once a day, stored, never blocking a save."""

import logging
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from datetime import UTC, date, datetime, timedelta
from decimal import ROUND_HALF_UP, Decimal

import httpx
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.db.models import ExchangeRate, Gift

ECB_URL = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml"
ECB_NS = "{http://www.ecb.int/vocabulary/2002-08-01/eurofxref}"
REFRESH_AFTER = timedelta(hours=24)
RETRY_AFTER = timedelta(hours=1)
CENTS = Decimal("0.01")
logger = logging.getLogger(__name__)


@dataclass
class Rates:
    """Units of each currency per euro on `day`; `next_attempt` throttles the ECB calls."""

    day: date | None = None
    values: dict[str, Decimal] = field(default_factory=dict)
    next_attempt: datetime | None = None


_rates = Rates()


def reset() -> None:
    _rates.day, _rates.values, _rates.next_attempt = None, {}, None


def parse_ecb_xml(content: bytes) -> tuple[date, dict[str, Decimal]]:
    """The dated `Cube` of the ECB feed as (day, {currency: rate}); raises on an unexpected document."""
    day_node = ET.fromstring(content).find(f".//{ECB_NS}Cube[@time]")
    if day_node is None:
        raise ValueError("ECB feed without a dated Cube")
    values = {
        str(cube.get("currency")).upper(): Decimal(str(cube.get("rate"))) for cube in day_node.findall(f"{ECB_NS}Cube")
    }
    if not values:
        raise ValueError("ECB feed without rates")
    return date.fromisoformat(str(day_node.get("time"))), values


def fetch_ecb_rates() -> tuple[date, dict[str, Decimal]]:
    response = httpx.get(ECB_URL, timeout=5.0)
    response.raise_for_status()
    return parse_ecb_xml(response.content)


def to_eur(amount: Decimal | None, currency: str, values: dict[str, Decimal]) -> Decimal | None:
    """Units of `currency` to euros, two decimals half-up; None for a missing amount or an unknown currency."""
    rate = values.get(currency)
    if amount is None or not rate:
        return None
    return (amount / rate).quantize(CENTS, rounding=ROUND_HALF_UP)


def apply_eur(gift: Gift, rates: Rates) -> None:
    """Fill the EUR columns of one gift; a EUR gift or an unknown currency leaves them empty."""
    if gift.currency == "EUR" or gift.currency not in rates.values:
        gift.price_eur, gift.old_price_eur, gift.rate_date = None, None, None
        return
    gift.price_eur = to_eur(gift.price, gift.currency, rates.values)
    gift.old_price_eur = to_eur(gift.old_price, gift.currency, rates.values)
    gift.rate_date = rates.day


def recompute_eur(db: Session, rates: Rates) -> int:
    """Convert every non-EUR gift whose EUR amounts are missing or dated from another day."""
    stale = or_(Gift.rate_date.is_(None), Gift.rate_date != rates.day)
    gifts = db.scalars(select(Gift).where(Gift.currency != "EUR", stale)).all()
    for gift in gifts:
        apply_eur(gift, rates)
    db.commit()
    return len(gifts)


def _load_stored(db: Session) -> None:
    rows = db.scalars(select(ExchangeRate)).all()
    if rows:
        _rates.day = max(row.rate_date for row in rows)
        _rates.values = {row.currency: row.rate for row in rows}


def _store(db: Session, day: date, values: dict[str, Decimal]) -> None:
    for currency, rate in values.items():
        db.merge(ExchangeRate(currency=currency, rate=rate, rate_date=day))
    db.commit()


def current_rates(db: Session) -> Rates:
    """Cached rates, refreshed from the ECB once a day; a failed fetch keeps the stored rates and retries in an hour.

    Any failure is swallowed on purpose: a gift save must never depend on the ECB answering.
    """
    now = datetime.now(UTC)
    if _rates.next_attempt is not None and now < _rates.next_attempt:
        return _rates
    try:
        day, values = fetch_ecb_rates()
    except Exception:
        logger.warning("ECB rates unavailable, keeping the stored rates", exc_info=True)
        if not _rates.values:
            _load_stored(db)
        _rates.next_attempt = now + RETRY_AFTER
        return _rates
    changed = day != _rates.day
    _rates.day, _rates.values, _rates.next_attempt = day, values, now + REFRESH_AFTER
    _store(db, day, values)
    if changed:
        recompute_eur(db, _rates)
    return _rates
