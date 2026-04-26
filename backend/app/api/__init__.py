from fastapi import APIRouter

from app.api import auth, factories, invoice_crud, invoices, ocr, scrap_types

# invoice_crud diimport karena menambahkan endpoint ke invoices.router (efek samping import)
_ = invoice_crud

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(factories.router)
api_router.include_router(scrap_types.router)
api_router.include_router(ocr.router)
api_router.include_router(invoices.router)
