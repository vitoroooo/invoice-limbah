"""Parser untuk mengekstrak field invoice dari teks hasil OCR.

Field yang diekstrak: nomor invoice, tanggal, jenis limbah, total harga.

Mendukung template per-pabrik: jika `template_key` dikenal, gunakan rule khusus;
jika tidak, fallback ke parser regex generik (heuristik bahasa Indonesia).
"""
from __future__ import annotations

import re
from collections.abc import Callable
from datetime import date, datetime
from decimal import Decimal, InvalidOperation

from dateutil import parser as date_parser

INVOICE_NO_PATTERNS = [
    r"(?:no\.?\s*invoice|invoice\s*no\.?|nomor\s*invoice|no\.?\s*faktur|faktur\s*no\.?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\-/_.]{2,30})",
    r"(?:invoice|faktur)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\-/_.]{2,30})",
    r"\binv[\-/]([A-Z0-9\-/_.]{3,30})",
]

DATE_PATTERNS = [
    r"(?:tanggal|tgl\.?|date)\s*[:#-]?\s*(\d{1,2}[\-/\s]\w{3,9}[\-/\s]\d{2,4})",
    r"(?:tanggal|tgl\.?|date)\s*[:#-]?\s*(\d{1,2}[\-/]\d{1,2}[\-/]\d{2,4})",
    r"\b(\d{1,2}[\-/\s](?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)[\-/\s]\d{2,4})\b",
    r"\b(\d{1,2}[\-/]\d{1,2}[\-/]\d{2,4})\b",
    r"\b(\d{4}[\-/]\d{1,2}[\-/]\d{1,2})\b",
]

TOTAL_PATTERNS = [
    r"(?:grand\s*total|total\s*akhir|jumlah\s*total|total\s*bayar|total)\s*[:#-]?\s*(?:rp\.?\s*)?([\d.,]{3,})",
    r"(?:rp\.?\s*)([\d.,]{6,})\b",
]

# Kata kunci jenis limbah; dicocokkan case-insensitive sebagai substring.
# Urutan penting: type yang lebih spesifik harus didahulukan supaya tidak
# tertimpa oleh keyword yang lebih umum (mis. "stainless" sebelum "baja"/"steel").
SCRAP_KEYWORDS: dict[str, list[str]] = {
    "Stainless": ["stainless", "ss"],
    "Kuningan": ["kuningan", "brass"],
    "Tembaga": ["tembaga", "copper"],
    "Aluminium": ["aluminium", "aluminum"],
    "Besi": ["besi", "iron"],
    "Baja": ["baja", "steel"],
    "Scrub": ["scrub", "scrap"],
}

INDO_MONTH_MAP = {
    "januari": "January", "februari": "February", "maret": "March", "april": "April",
    "mei": "May", "juni": "June", "juli": "July", "agustus": "August",
    "september": "September", "oktober": "October", "november": "November",
    "desember": "December",
    "jan": "Jan", "feb": "Feb", "mar": "Mar", "apr": "Apr", "jun": "Jun",
    "jul": "Jul", "agu": "Aug", "ags": "Aug", "sep": "Sep", "sept": "Sep",
    "okt": "Oct", "nov": "Nov", "des": "Dec",
}


def _normalize_indo_month(s: str) -> str:
    out = s
    for indo, eng in INDO_MONTH_MAP.items():
        out = re.sub(rf"\b{indo}\b", eng, out, flags=re.IGNORECASE)
    return out


def _parse_date(s: str) -> date | None:
    s_clean = s.strip().replace(",", " ")
    s_clean = _normalize_indo_month(s_clean)
    for dayfirst in (True, False):
        try:
            return date_parser.parse(s_clean, dayfirst=dayfirst, fuzzy=True).date()
        except (ValueError, OverflowError):
            continue
    return None


def _parse_amount(s: str) -> Decimal | None:
    """Parse string angka format Indonesia (1.234.567,89) atau US (1,234,567.89)."""
    s = s.strip().replace(" ", "")
    if not s:
        return None
    has_dot = "." in s
    has_comma = "," in s
    if has_dot and has_comma:
        # Yang terakhir muncul dianggap separator desimal.
        if s.rfind(",") > s.rfind("."):
            normalized = s.replace(".", "").replace(",", ".")
        else:
            normalized = s.replace(",", "")
    elif has_comma:
        # Jika hanya koma: kemungkinan separator ribuan ID atau desimal.
        # Heuristik: jika ada >1 koma atau pola xxx,xxx → ribuan; selainnya desimal.
        parts = s.split(",")
        if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3):
            normalized = s.replace(",", "")
        else:
            normalized = s.replace(",", ".")
    elif has_dot:
        # Hanya titik: kemungkinan ribuan ID kecuali ada 2 digit setelah titik terakhir
        parts = s.split(".")
        if len(parts) > 2 or (len(parts) == 2 and len(parts[1]) == 3):
            normalized = s.replace(".", "")
        else:
            normalized = s
    else:
        normalized = s
    try:
        return Decimal(normalized)
    except InvalidOperation:
        return None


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
    if not raw:
        return None
    return _parse_date(raw)


def parse_total_amount(text: str) -> Decimal | None:
    """Cari total — utamakan baris yang mengandung kata 'total'."""
    text_lower = text.lower()
    candidates: list[Decimal] = []
    for line in text.splitlines():
        if "total" in line.lower() or "jumlah" in line.lower():
            for pat in TOTAL_PATTERNS:
                m = re.search(pat, line, re.IGNORECASE)
                if m:
                    val = _parse_amount(m.group(1))
                    if val is not None and val > 0:
                        candidates.append(val)
    if candidates:
        # Total biasanya angka terbesar di baris-baris itu.
        return max(candidates)
    # Fallback: cari angka rupiah terbesar di seluruh teks.
    for pat in TOTAL_PATTERNS:
        for m in re.finditer(pat, text_lower, re.IGNORECASE):
            val = _parse_amount(m.group(1))
            if val is not None and val > 0:
                candidates.append(val)
    return max(candidates) if candidates else None


def parse_scrap_type(text: str, known_types: list[str] | None = None) -> str | None:
    """Cari jenis limbah berdasarkan kata kunci. `known_types` adalah daftar
    nama jenis dari DB — kalau ditemukan, prioritaskan match itu."""
    text_lower = text.lower()
    if known_types:
        for name in known_types:
            if name and name.lower() in text_lower:
                return name
    for canonical, keywords in SCRAP_KEYWORDS.items():
        for kw in keywords:
            if kw.lower() in text_lower:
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


# --- Template registry ---------------------------------------------------

ParserFn = Callable[..., dict]
_TEMPLATE_REGISTRY: dict[str, ParserFn] = {}


def register_template(key: str) -> Callable[[ParserFn], ParserFn]:
    def decorator(fn: ParserFn) -> ParserFn:
        _TEMPLATE_REGISTRY[key] = fn
        return fn

    return decorator


def parse_invoice(
    text: str,
    *,
    template_key: str | None = None,
    known_scrap_types: list[str] | None = None,
) -> dict:
    """Entry point parser. Pilih template jika ada, jika tidak gunakan generic."""
    if template_key and template_key in _TEMPLATE_REGISTRY:
        return _TEMPLATE_REGISTRY[template_key](
            text, known_scrap_types=known_scrap_types
        )
    return parse_generic(text, known_scrap_types=known_scrap_types)


def to_jsonable(parsed: dict) -> dict:
    """Konversi nilai non-JSON (Decimal, date) ke string supaya aman dikirim ke FE."""
    out: dict = {}
    for k, v in parsed.items():
        if isinstance(v, Decimal):
            out[k] = str(v)
        elif isinstance(v, (date, datetime)):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out
