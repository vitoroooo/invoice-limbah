"""Penyimpanan file upload (lokal). Bisa di-swap ke S3 di masa depan."""
from __future__ import annotations

import uuid
from pathlib import Path

from app.config import settings

ALLOWED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".pdf", ".bmp", ".tiff", ".tif"}


def is_allowed(filename: str) -> bool:
    return Path(filename).suffix.lower() in ALLOWED_EXTENSIONS


def save_upload(data: bytes, original_name: str, *, subdir: str = "invoices") -> str:
    """Simpan bytes ke <upload_dir>/<subdir>/<uuid><ext>. Return absolute path."""
    suffix = Path(original_name).suffix.lower() or ".bin"
    name = f"{uuid.uuid4().hex}{suffix}"
    target_dir = settings.upload_path / subdir
    target_dir.mkdir(parents=True, exist_ok=True)
    target = (target_dir / name).resolve()
    target.write_bytes(data)
    return str(target)
