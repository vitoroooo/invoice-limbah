from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from sqlalchemy import select

from app.core.deps import CurrentUser, DbSession
from app.models import Factory, ScrapType
from app.schemas import OCRResult
from app.services import ocr as ocr_service
from app.services import parser as parser_service
from app.services import storage

router = APIRouter(prefix="/ocr", tags=["ocr"])


@router.post("/scan", response_model=OCRResult)
async def scan_invoice(
    db: DbSession,
    _: CurrentUser,
    file: UploadFile = File(..., description="Foto/PDF invoice"),
    factory_id: int | None = Form(None, description="ID pabrik (opsional, untuk pilih template)"),
) -> OCRResult:
    if not file.filename or not storage.is_allowed(file.filename):
        raise HTTPException(
            status_code=400,
            detail="Tipe file tidak didukung. Gunakan: png, jpg, jpeg, webp, pdf, bmp, tiff.",
        )
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="File kosong")

    saved_path = storage.save_upload(data, file.filename)

    try:
        if file.filename.lower().endswith(".pdf"):
            text, conf = ocr_service.ocr_pdf_bytes(data)
        else:
            text, conf = ocr_service.ocr_image_bytes(data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses OCR: {e}") from e

    template_key: str | None = None
    if factory_id is not None:
        factory = db.get(Factory, factory_id)
        if factory is None:
            raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
        template_key = factory.template_key

    known_scrap_types = [
        n for (n,) in db.execute(select(ScrapType.name)).all()
    ]
    parsed = parser_service.parse_invoice(
        text, template_key=template_key, known_scrap_types=known_scrap_types
    )

    return OCRResult(
        raw_text=text,
        confidence=conf,
        file_path=saved_path,
        parsed=parser_service.to_jsonable(parsed),
    )
