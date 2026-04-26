"""Endpoint daftar & ringkasan invoice (sales / purchase)."""
from datetime import date
from typing import Literal

from fastapi import APIRouter, Query
from sqlalchemy import func, select

from app.core.deps import CurrentUser, DbSession
from app.models import PurchaseInvoice, SalesInvoice
from app.schemas import InvoiceOut
from app.services.invoice_service import apply_filters, model_for

router = APIRouter(prefix="/invoices", tags=["invoices"])
Kind = Literal["sales", "purchase"]


@router.get("/{invoice_type}", response_model=list[InvoiceOut])
def list_invoices(
    invoice_type: Kind,
    db: DbSession,
    _: CurrentUser,
    factory_id: int | None = Query(None),
    scrap_type_id: int | None = Query(None),
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
    q: str | None = Query(None, description="Cari berdasarkan nomor invoice"),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
) -> list[SalesInvoice | PurchaseInvoice]:
    Model = model_for(invoice_type)
    stmt = apply_filters(
        select(Model), Model,
        factory_id=factory_id, scrap_type_id=scrap_type_id,
        start_date=start_date, end_date=end_date, q=q,
    )
    stmt = stmt.order_by(Model.invoice_date.desc(), Model.id.desc()).limit(limit).offset(offset)
    return list(db.execute(stmt).scalars().unique())


@router.get("/{invoice_type}/summary")
def summary(
    invoice_type: Kind,
    db: DbSession,
    _: CurrentUser,
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
) -> dict:
    Model = model_for(invoice_type)
    stmt = select(func.count(Model.id), func.coalesce(func.sum(Model.total_amount), 0))
    stmt = apply_filters(
        stmt, Model,
        factory_id=None, scrap_type_id=None,
        start_date=start_date, end_date=end_date,
    )
    count, total = db.execute(stmt).one()
    return {"count": count, "total": float(total or 0)}
