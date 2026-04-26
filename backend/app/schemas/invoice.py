from datetime import date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.factory import FactoryOut
from app.schemas.scrap_type import ScrapTypeOut


class InvoiceCreate(BaseModel):
    invoice_number: str = Field(min_length=1, max_length=100)
    invoice_date: date
    total_amount: Decimal = Field(ge=0)
    factory_id: int
    scrap_type_id: int | None = None
    notes: str | None = None
    file_path: str | None = None
    ocr_raw_text: str | None = None
    ocr_confidence: Decimal | None = None
    is_verified: bool = True


class InvoiceUpdate(BaseModel):
    invoice_number: str | None = None
    invoice_date: date | None = None
    total_amount: Decimal | None = None
    factory_id: int | None = None
    scrap_type_id: int | None = None
    notes: str | None = None
    is_verified: bool | None = None


class InvoiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    invoice_number: str
    invoice_date: date
    total_amount: Decimal
    notes: str | None
    file_path: str | None
    ocr_confidence: Decimal | None
    is_verified: bool
    created_at: datetime
    updated_at: datetime
    factory: FactoryOut
    scrap_type: ScrapTypeOut | None


class OCRResult(BaseModel):
    """Hasil OCR + parsing yang dikembalikan ke frontend untuk review."""

    raw_text: str
    confidence: float | None = None
    file_path: str
    parsed: dict
