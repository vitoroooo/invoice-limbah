"""Helper konversi string ke tipe Python (date, Decimal)."""
from __future__ import annotations

import re
from datetime import date
from decimal import Decimal, InvalidOperation

from dateutil import parser as date_parser

from .patterns import INDO_MONTH_MAP


def normalize_indo_month(s: str) -> str:
    out = s
    for indo, eng in INDO_MONTH_MAP.items():
        out = re.sub(rf"\b{indo}\b", eng, out, flags=re.IGNORECASE)
    return out


def parse_date_str(s: str) -> date | None:
    s_clean = normalize_indo_month(s.strip().replace(",", " "))
    for dayfirst in (True, False):
        try:
            return date_parser.parse(s_clean, dayfirst=dayfirst, fuzzy=True).date()
        except (ValueError, OverflowError):
            continue
    return None


def parse_amount_str(s: str) -> Decimal | None:
    """Parse angka format ID (1.234.567,89) atau US (1,234,567.89)."""
    s = s.strip().replace(" ", "")
    if not s:
        return None
    has_dot, has_comma = "." in s, "," in s
    if has_dot and has_comma:
        normalized = (
            s.replace(".", "").replace(",", ".") if s.rfind(",") > s.rfind(".") else s.replace(",", "")
        )
    elif has_comma:
        parts = s.split(",")
        normalized = (
            s.replace(",", "")
            if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3)
            else s.replace(",", ".")
        )
    elif has_dot:
        parts = s.split(".")
        normalized = (
            s.replace(".", "")
            if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3)
            else s
        )
    else:
        normalized = s
    try:
        return Decimal(normalized)
    except InvalidOperation:
        return None
