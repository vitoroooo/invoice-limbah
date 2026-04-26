"""Registry parser per template pabrik & util JSON-isasi hasil parse."""
from __future__ import annotations

from collections.abc import Callable
from datetime import date, datetime
from decimal import Decimal

from .fields import parse_generic

ParserFn = Callable[..., dict]
_TEMPLATE_REGISTRY: dict[str, ParserFn] = {}


def register_template(key: str) -> Callable[[ParserFn], ParserFn]:
    """Decorator untuk mendaftarkan parser khusus untuk satu template pabrik."""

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
    """Pilih parser sesuai template, fallback ke generic."""
    if template_key and template_key in _TEMPLATE_REGISTRY:
        return _TEMPLATE_REGISTRY[template_key](text, known_scrap_types=known_scrap_types)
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
