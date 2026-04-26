"""Regex pattern dan kamus kata kunci untuk parser invoice."""
from __future__ import annotations

INVOICE_NO_PATTERNS: list[str] = [
    r"(?:no\.?\s*invoice|invoice\s*no\.?|nomor\s*invoice|no\.?\s*faktur|faktur\s*no\.?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\-/_.]{2,30})",
    r"(?:invoice|faktur)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\-/_.]{2,30})",
    r"\binv[\-/]([A-Z0-9\-/_.]{3,30})",
]

DATE_PATTERNS: list[str] = [
    r"(?:tanggal|tgl\.?|date)\s*[:#-]?\s*(\d{1,2}[\-/\s]\w{3,9}[\-/\s]\d{2,4})",
    r"(?:tanggal|tgl\.?|date)\s*[:#-]?\s*(\d{1,2}[\-/]\d{1,2}[\-/]\d{2,4})",
    r"\b(\d{1,2}[\-/\s](?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember|jan|feb|mar|apr|mei|jun|jul|agu|sep|okt|nov|des)[\-/\s]\d{2,4})\b",
    r"\b(\d{1,2}[\-/]\d{1,2}[\-/]\d{2,4})\b",
    r"\b(\d{4}[\-/]\d{1,2}[\-/]\d{1,2})\b",
]

TOTAL_PATTERNS: list[str] = [
    r"(?:grand\s*total|total\s*akhir|jumlah\s*total|total\s*bayar|total)\s*[:#-]?\s*(?:rp\.?\s*)?([\d.,]{3,})",
    r"(?:rp\.?\s*)([\d.,]{6,})\b",
]

# Urutan penting: type spesifik harus didahulukan supaya tidak tertimpa keyword umum.
SCRAP_KEYWORDS: dict[str, list[str]] = {
    "Stainless": ["stainless", "ss"],
    "Kuningan": ["kuningan", "brass"],
    "Tembaga": ["tembaga", "copper"],
    "Aluminium": ["aluminium", "aluminum"],
    "Besi": ["besi", "iron"],
    "Baja": ["baja", "steel"],
    "Scrub": ["scrub", "scrap"],
}

INDO_MONTH_MAP: dict[str, str] = {
    "januari": "January", "februari": "February", "maret": "March", "april": "April",
    "mei": "May", "juni": "June", "juli": "July", "agustus": "August",
    "september": "September", "oktober": "October", "november": "November",
    "desember": "December",
    "jan": "Jan", "feb": "Feb", "mar": "Mar", "apr": "Apr", "jun": "Jun",
    "jul": "Jul", "agu": "Aug", "ags": "Aug", "sep": "Sep", "sept": "Sep",
    "okt": "Oct", "nov": "Nov", "des": "Dec",
}
