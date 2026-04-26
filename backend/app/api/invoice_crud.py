"""Endpoint CRUD invoice — terdaftar di router yang sama dengan invoices.py."""
from fastapi import HTTPException, status

from app.api.invoices import Kind, router
from app.core.deps import CurrentUser, DbSession
from app.models import PurchaseInvoice, SalesInvoice
from app.schemas import InvoiceCreate, InvoiceOut, InvoiceUpdate
from app.services.invoice_service import ensure_factory, ensure_scrap_type, model_for


@router.post("/{invoice_type}", response_model=InvoiceOut, status_code=status.HTTP_201_CREATED)
def create_invoice(
    invoice_type: Kind, payload: InvoiceCreate, db: DbSession, user: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    Model = model_for(invoice_type)
    ensure_factory(db, payload.factory_id)
    ensure_scrap_type(db, payload.scrap_type_id)
    invoice = Model(**payload.model_dump(), created_by_id=user.id)
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


@router.get("/{invoice_type}/{invoice_id}", response_model=InvoiceOut)
def get_invoice(
    invoice_type: Kind, invoice_id: int, db: DbSession, _: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    invoice = db.get(model_for(invoice_type), invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    return invoice


@router.patch("/{invoice_type}/{invoice_id}", response_model=InvoiceOut)
def update_invoice(
    invoice_type: Kind, invoice_id: int, payload: InvoiceUpdate, db: DbSession, _: CurrentUser,
) -> SalesInvoice | PurchaseInvoice:
    invoice = db.get(model_for(invoice_type), invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    update = payload.model_dump(exclude_unset=True)
    if "factory_id" in update:
        ensure_factory(db, update["factory_id"])
    if "scrap_type_id" in update:
        ensure_scrap_type(db, update["scrap_type_id"])
    for k, v in update.items():
        setattr(invoice, k, v)
    db.commit()
    db.refresh(invoice)
    return invoice


@router.delete("/{invoice_type}/{invoice_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_invoice(
    invoice_type: Kind, invoice_id: int, db: DbSession, _: CurrentUser,
) -> None:
    invoice = db.get(model_for(invoice_type), invoice_id)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice tidak ditemukan")
    db.delete(invoice)
    db.commit()
