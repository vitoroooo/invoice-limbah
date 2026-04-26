"""Helpers shared antara endpoint invoice (sales / purchase)."""
from __future__ import annotations

from datetime import date

from fastapi import HTTPException
from sqlalchemy import Select

from app.models import Factory, InvoiceType, PurchaseInvoice, SalesInvoice, ScrapType

InvoiceModel = type[SalesInvoice] | type[PurchaseInvoice]


def model_for(invoice_type: str) -> InvoiceModel:
    if invoice_type == InvoiceType.SALES.value:
        return SalesInvoice
    if invoice_type == InvoiceType.PURCHASE.value:
        return PurchaseInvoice
    raise HTTPException(status_code=400, detail="invoice_type harus 'sales' atau 'purchase'")


def apply_filters(
    stmt: Select,
    Model: InvoiceModel,
    *,
    factory_id: int | None,
    scrap_type_id: int | None,
    start_date: date | None,
    end_date: date | None,
    q: str | None = None,
) -> Select:
    if factory_id is not None:
        stmt = stmt.where(Model.factory_id == factory_id)
    if scrap_type_id is not None:
        stmt = stmt.where(Model.scrap_type_id == scrap_type_id)
    if start_date is not None:
        stmt = stmt.where(Model.invoice_date >= start_date)
    if end_date is not None:
        stmt = stmt.where(Model.invoice_date <= end_date)
    if q:
        stmt = stmt.where(Model.invoice_number.ilike(f"%{q}%"))
    return stmt


def ensure_factory(db, factory_id: int) -> Factory:
    factory = db.get(Factory, factory_id)
    if not factory:
        raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
    return factory


def ensure_scrap_type(db, scrap_type_id: int | None) -> None:
    if scrap_type_id is not None and not db.get(ScrapType, scrap_type_id):
        raise HTTPException(status_code=404, detail="Jenis limbah tidak ditemukan")
