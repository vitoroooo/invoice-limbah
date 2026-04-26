"""Ekstraksi field invoice dari teks OCR."""
from __future__ import annotations

import re
from datetime import date
from decimal import Decimal

from .normalize import parse_amount_str, parse_date_str
from .patterns import DATE_PATTERNS, INVOICE_NO_PATTERNS, SCRAP_KEYWORDS, TOTAL_PATTERNS


def _search_first(patterns: list[str], text: str, flags: int = re.IGNORECASE) -> str | None:
    for pat in patterns:
        m = re.search(pat, text, flags)
        if m:
            return m.group(1).strip()
    return None


def parse_invoice_number(text: str) -> str | None:
    return _search_first(INVOICE_NO_PATTERNS, text)


def parse_invoice_date(text: str) -> date | None:
    raw = _search_first(DATE_PATTERNS, text)
    return parse_date_str(raw) if raw else None


def parse_total_amount(text: str) -> Decimal | None:
    """Cari total — utamakan baris yang mengandung kata 'total' / 'jumlah'."""
    candidates: list[Decimal] = []
    for line in text.splitlines():
        if "total" in line.lower() or "jumlah" in line.lower():
            for pat in TOTAL_PATTERNS:
                m = re.search(pat, line, re.IGNORECASE)
                if m:
                    val = parse_amount_str(m.group(1))
                    if val is not None and val > 0:
                        candidates.append(val)
    if candidates:
        return max(candidates)
    for pat in TOTAL_PATTERNS:
        for m in re.finditer(pat, text, re.IGNORECASE):
            val = parse_amount_str(m.group(1))
            if val is not None and val > 0:
                candidates.append(val)
    return max(candidates) if candidates else None


def parse_scrap_type(text: str, known_types: list[str] | None = None) -> str | None:
    """Cari jenis limbah — prioritas match dari `known_types` (DB)."""
    text_lower = text.lower()
    if known_types:
        for name in known_types:
            if name and name.lower() in text_lower:
                return name
    for canonical, keywords in SCRAP_KEYWORDS.items():
        if any(kw.lower() in text_lower for kw in keywords):
            return canonical
    return None


def parse_generic(text: str, *, known_scrap_types: list[str] | None = None) -> dict:
    """Parser default untuk template tak dikenal."""
    return {
        "invoice_number": parse_invoice_number(text),
        "invoice_date": parse_invoice_date(text),
        "total_amount": parse_total_amount(text),
        "scrap_type": parse_scrap_type(text, known_scrap_types),
    }
