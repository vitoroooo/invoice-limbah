from fastapi import APIRouter

from app.api import auth, factories, invoices, ocr, scrap_types

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(factories.router)
api_router.include_router(scrap_types.router)
api_router.include_router(ocr.router)
api_router.include_router(invoices.router)
