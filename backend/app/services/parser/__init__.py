"""Parser invoice OCR — package re-exports.

Field yang diekstrak: nomor invoice, tanggal, jenis limbah, total harga.
Mendukung template per pabrik via `register_template`; jika tidak ada template,
fallback ke parser regex generik (heuristik bahasa Indonesia).
"""
from .fields import (
    parse_generic,
    parse_invoice_date,
    parse_invoice_number,
    parse_scrap_type,
    parse_total_amount,
)
from .registry import parse_invoice, register_template, to_jsonable

__all__ = [
    "parse_generic",
    "parse_invoice",
    "parse_invoice_date",
    "parse_invoice_number",
    "parse_scrap_type",
    "parse_total_amount",
    "register_template",
    "to_jsonable",
]
