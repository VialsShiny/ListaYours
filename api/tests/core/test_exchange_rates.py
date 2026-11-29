"""ECB feed parsing, EUR conversion on gift writes, the outage path and the approximate price flag."""

import uuid
from datetime import date
from decimal import Decimal
from pathlib import Path

import pytest

from app.db.models import ExchangeRate, Gift
from app.services import exchange_rates
from app.services.exchange_rates import Rates, parse_ecb_xml, to_eur
from tests.core.helpers import create_gift, owner_headers, owner_slug
from tests.core.import_helpers import import_csv, owner_gifts

FEED = (Path(__file__).parent / "fixtures" / "eurofxref-daily.xml").read_bytes()


def online(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(exchange_rates, "fetch_ecb_rates", lambda: parse_ecb_xml(FEED))


def test_parse_ecb_feed() -> None:
    day, values = parse_ecb_xml(FEED)
    assert day == date(2026, 11, 27)
    assert values["USD"] == Decimal("1.1550") and values["JPY"] == Decimal("180.25")
    with pytest.raises(ValueError):
        parse_ecb_xml(b"<Envelope/>")


def test_to_eur_rounds_half_up_and_ignores_unknown_currencies() -> None:
    values = {"USD": Decimal("1.1550"), "AUD": Decimal("1.6660")}
    assert to_eur(Decimal("75.00"), "AUD", values) == Decimal("45.02")
    assert to_eur(Decimal("0.01"), "USD", values) == Decimal("0.01")
    assert to_eur(Decimal("1.1550") * Decimal("12.345"), "USD", values) == Decimal("12.35")
    assert to_eur(Decimal("10"), "XXX", values) is None
    assert to_eur(None, "USD", values) is None


def test_gift_writes_convert_and_expose_eur(client, owner, monkeypatch) -> None:
    online(monkeypatch)
    gift = create_gift(client, owner, "Lampe", price="75.00", old_price="99.90", currency="AUD")
    assert (gift["price_eur"], gift["old_price_eur"]) == ("45.02", "59.96")
    euro = create_gift(client, owner, "Livre", price="12.00", currency="EUR")
    assert euro["price_eur"] is None and euro["old_price_eur"] is None
    unknown = create_gift(client, owner, "Mug", price="12.00", currency="XXX")
    assert unknown["price_eur"] is None
    updated = client.patch(f"/api/owner/gifts/{gift['id']}", json={"currency": "USD"}, headers=owner_headers(owner))
    assert updated.json()["price_eur"] == "64.94"
    client.patch("/api/owner/wishlist", json={"is_published": True}, headers=owner_headers(owner))
    public = client.get(f"/api/public/wishlists/{owner_slug(client, owner)}")
    assert public.json()["gifts"][0]["price_eur"] == "64.94"


def test_outage_keeps_the_stored_rates_and_fills_gifts_once_rates_return(client, owner, db, monkeypatch) -> None:
    gift = create_gift(client, owner, "Montre", price="100.00", currency="USD")
    assert gift["price_eur"] is None
    db.add(ExchangeRate(currency="USD", rate=Decimal("2"), rate_date=date(2026, 11, 20)))
    db.commit()
    exchange_rates.reset()
    second = create_gift(client, owner, "Sac", price="50.00", currency="USD")
    assert second["price_eur"] == "25.00"
    assert exchange_rates.current_rates(db).next_attempt is not None
    exchange_rates.reset()
    online(monkeypatch)
    exchange_rates.current_rates(db)
    assert db.get(Gift, uuid.UUID(gift["id"])).price_eur == Decimal("86.58")
    assert db.get(Gift, uuid.UUID(second["id"])).rate_date == date(2026, 11, 27)
    assert db.get(ExchangeRate, "USD").rate == Decimal("1.1550")


def test_apply_eur_without_rates_leaves_the_eur_columns_empty() -> None:
    gift = Gift(price=Decimal("10"), currency="USD", price_eur=Decimal("9"), rate_date=date(2026, 1, 1))
    exchange_rates.apply_eur(gift, Rates())
    assert gift.price_eur is None and gift.rate_date is None


def test_approximate_price_round_trip_and_csv_column(client, owner) -> None:
    gift = create_gift(client, owner, "Vélo", is_price_approximate=True)
    assert gift["is_price_approximate"] is True
    headers = owner_headers(owner)
    patched = client.patch(f"/api/owner/gifts/{gift['id']}", json={"is_price_approximate": False}, headers=headers)
    assert patched.json()["is_price_approximate"] is False
    null = client.patch(f"/api/owner/gifts/{gift['id']}", json={"is_price_approximate": None}, headers=headers)
    assert null.status_code == 422
    content = "nom;prix;prix approximatif\nCasque;59,90;oui\nLivre;12;\nTasse;8;peut-être\n"
    response = import_csv(client, owner, content, dry_run=True)
    assert response.status_code == 200, response.text
    assert [(e["row"], e["field"]) for e in response.json()["errors"]] == [(3, "is_price_approximate")]
    response = import_csv(client, owner, "nom;prix;Approximate\nCasque;59,90;yes\nLivre;12;non\n")
    assert response.status_code == 201, response.text
    assert [g["is_price_approximate"] for g in owner_gifts(client, owner)] == [False, True, False]
