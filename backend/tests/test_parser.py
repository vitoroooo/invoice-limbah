"""Unit tests untuk parser invoice."""
from __future__ import annotations

from datetime import date
from decimal import Decimal

from app.services.parser import (
    parse_generic,
    parse_invoice_date,
    parse_invoice_number,
    parse_scrap_type,
    parse_total_amount,
)


def test_parse_invoice_number_id() -> None:
    text = "No. Invoice: INV-2024/09/001\nTanggal: 12 September 2024"
    assert parse_invoice_number(text) == "INV-2024/09/001"


def test_parse_invoice_date_indo_month() -> None:
    text = "Tanggal: 12 September 2024"
    assert parse_invoice_date(text) == date(2024, 9, 12)


def test_parse_invoice_date_slash() -> None:
    text = "tgl: 05/09/2024"
    assert parse_invoice_date(text) == date(2024, 9, 5)


def test_parse_total_id_format() -> None:
    text = """
    Sub Total      : Rp 14.000.000
    PPN 11%        : Rp  1.540.000
    Total          : Rp 15.540.000
    """
    assert parse_total_amount(text) == Decimal("15540000")


def test_parse_scrap_type_keyword() -> None:
    assert parse_scrap_type("Pembelian limbah Besi tua") == "Besi"
    assert parse_scrap_type("Stainless steel scrap") == "Stainless"


def test_parse_scrap_type_known() -> None:
    assert parse_scrap_type("Limbah Kuningan Cor", known_types=["Kuningan Cor"]) == "Kuningan Cor"


def test_parse_generic_full() -> None:
    text = """
    PT PELEBURAN MAJU
    No. Invoice: INV-2024/09/001
    Tanggal    : 12 September 2024
    Jenis      : Limbah Besi
    Total      : Rp 15.540.000
    """
    parsed = parse_generic(text)
    assert parsed["invoice_number"] == "INV-2024/09/001"
    assert parsed["invoice_date"] == date(2024, 9, 12)
    assert parsed["total_amount"] == Decimal("15540000")
    assert parsed["scrap_type"] == "Besi"
