"""OCR pipeline menggunakan Tesseract untuk gambar dan PDF."""
from __future__ import annotations

import io
from pathlib import Path

import pytesseract
from pdf2image import convert_from_bytes, convert_from_path
from PIL import Image, ImageOps

from app.config import settings


def _preprocess(img: Image.Image) -> Image.Image:
    """Normalisasi gambar agar OCR lebih akurat."""
    img = ImageOps.exif_transpose(img)
    if img.mode != "L":
        img = img.convert("L")
    img = ImageOps.autocontrast(img)
    return img


def ocr_image_bytes(data: bytes, *, langs: str | None = None) -> tuple[str, float]:
    """Jalankan OCR pada bytes gambar. Return (text, confidence)."""
    img = Image.open(io.BytesIO(data))
    return _ocr_image(img, langs=langs)


def ocr_pdf_bytes(data: bytes, *, langs: str | None = None) -> tuple[str, float]:
    """OCR semua halaman PDF dan gabungkan hasilnya."""
    pages = convert_from_bytes(data, dpi=300)
    return _ocr_pages(pages, langs=langs)


def ocr_file(path: str | Path, *, langs: str | None = None) -> tuple[str, float]:
    """OCR berdasarkan path file (auto-detect gambar vs PDF dari ekstensi)."""
    p = Path(path)
    suffix = p.suffix.lower()
    if suffix == ".pdf":
        pages = convert_from_path(str(p), dpi=300)
        return _ocr_pages(pages, langs=langs)
    img = Image.open(p)
    return _ocr_image(img, langs=langs)


def _ocr_image(img: Image.Image, *, langs: str | None) -> tuple[str, float]:
    img = _preprocess(img)
    lang = langs or settings.TESSERACT_LANGS
    text = pytesseract.image_to_string(img, lang=lang)
    confidence = _mean_confidence(img, lang=lang)
    return text, confidence


def _ocr_pages(pages: list[Image.Image], *, langs: str | None) -> tuple[str, float]:
    if not pages:
        return "", 0.0
    texts: list[str] = []
    confs: list[float] = []
    for page in pages:
        t, c = _ocr_image(page, langs=langs)
        texts.append(t)
        confs.append(c)
    text = "\n\n--- HALAMAN ---\n\n".join(texts)
    confidence = sum(confs) / len(confs) if confs else 0.0
    return text, confidence


def _mean_confidence(img: Image.Image, *, lang: str) -> float:
    try:
        data = pytesseract.image_to_data(img, lang=lang, output_type=pytesseract.Output.DICT)
        confs = [int(c) for c in data.get("conf", []) if str(c).lstrip("-").isdigit() and int(c) >= 0]
        if not confs:
            return 0.0
        return round(sum(confs) / len(confs), 2)
    except Exception:
        return 0.0
