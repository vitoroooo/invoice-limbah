from datetime import date
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select

from app.core.deps import CurrentUser, DbSession
from app.models import Factory, InvoiceType, PurchaseInvoice, SalesInvoice, ScrapType
from app.schemas import InvoiceCreate, InvoiceOut, InvoiceUpdate

router = APIRouter(prefix="/invoices", tags=["invoices"])


def _model_for(invoice_type: str) -> type[SalesInvoice] | type[PurchaseInvoice]:
    if invoice_type == InvoiceType.SALES.value:
        return SalesInvoice
    if invoice_type == InvoiceType.PURCHASE.value:
        return PurchaseInvoice
    raise HTTPException(status_code=400, detail="invoice_type harus 'sales' atau 'purchase'")


@router.get("/{invoice_type}", response_model=list[InvoiceOut])
def list_invoices(
    invoice_type: Literal["sales", "purchase"],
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
    Model = _model_for(invoice_type)
    stmt = select(Model)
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
    stmt = stmt.order_by(Model.invoice_date.desc(), Model.id.desc()).limit(limit).offset(offset)
    return list(db.execute(stmt).scalars().unique())


@router.get("/{invoice_type}/summary")
def summary(
    invoice_type: Literal["sales", "purchase"],
    db: DbSession,
    _: CurrentUser,
    start_date: date | None = Query(None),
    end_date: date | None = Query(None),
) -> dict:
    Model = _model_for(invoice_type)
    stmt = select(func.count(Model.id), func.coalesce(func.sum(Model.total_amount), 0))
    if start_date is not None:
        stmt = stmt.where(Model.invoice_date >= start_date)
    if end_date is not None:
        stmt = stmt.where(Model.invoice_date <= end_date)
    count, total = db.execute(stmt).one()
    return {"count": count, "total": float(total or 0)}


@router.post("/{invoice_type}", response_model=InvoiceOut, status_code=status.HTTP_201_CREATED)
def create_invoice(
    invoice_type: Literal["sales", "purchase"],
    payload: InvoiceCreate,
    db: DbSession,
    user: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    Model = _model_for(invoice_type)
    if not db.get(Factory, payload.factory_id):
        raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
    if payload.scrap_type_id is not None and not db.get(ScrapType, payload.scrap_type_id):
        raise HTTPException(status_code=404, detail="Jenis limbah tidak ditemukan")
    invoice = Model(
        invoice_number=payload.invoice_number,
        invoice_date=payload.invoice_date,
        total_amount=payload.total_amount,
        factory_id=payload.factory_id,
        scrap_type_id=payload.scrap_type_id,
        notes=payload.notes,
        file_path=payload.file_path,
        ocr_raw_text=payload.ocr_raw_text,
        ocr_confidence=payload.ocr_confidence,
        is_verified=payload.is_verified,
        created_by_id=user.id,
    )
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


@router.get("/{invoice_type}/{invoice_id}", response_model=InvoiceOut)
def get_invoice(
    invoice_type: Literal["sales", "purchase"],
    invoice_id: int,
    db: DbSession,
    _: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    Model = _model_for(invoice_type)
    invoice = db.get(Model, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    return invoice


@router.patch("/{invoice_type}/{invoice_id}", response_model=InvoiceOut)
def update_invoice(
    invoice_type: Literal["sales", "purchase"],
    invoice_id: int,
    payload: InvoiceUpdate,
    db: DbSession,
    _: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    Model = _model_for(invoice_type)
    invoice = db.get(Model, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    update = payload.model_dump(exclude_unset=True)
    if "factory_id" in update and not db.get(Factory, update["factory_id"]):
        raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
    if (
        "scrap_type_id" in update
        and update["scrap_type_id"] is not None
        and not db.get(ScrapType, update["scrap_type_id"])
    ):
        raise HTTPException(status_code=404, detail="Jenis limbah tidak ditemukan")
    for k, v in update.items():
        setattr(invoice, k, v)
    db.commit()
    db.refresh(invoice)
    return invoice


@router.delete("/{invoice_type}/{invoice_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_invoice(
    invoice_type: Literal["sales", "purchase"],
    invoice_id: int,
    db: DbSession,
    _: CurrentUser,
) -> None:
    Model = _model_for(invoice_type)
    invoice = db.get(Model, invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    db.delete(invoice)
    db.commit()
