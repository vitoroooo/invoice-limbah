from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import AdminUser, CurrentUser, DbSession
from app.models import ScrapType
from app.schemas import ScrapTypeCreate, ScrapTypeOut

router = APIRouter(prefix="/scrap-types", tags=["scrap-types"])


@router.get("", response_model=list[ScrapTypeOut])
def list_scrap_types(db: DbSession, _: CurrentUser) -> list[ScrapType]:
    return list(db.execute(select(ScrapType).order_by(ScrapType.name)).scalars())


@router.post("", response_model=ScrapTypeOut, status_code=status.HTTP_201_CREATED)
def create_scrap_type(payload: ScrapTypeCreate, db: DbSession, _: AdminUser) -> ScrapType:
    if db.execute(select(ScrapType).where(ScrapType.name == payload.name)).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Jenis limbah sudah terdaftar")
    item = ScrapType(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scrap_type(item_id: int, db: DbSession, _: AdminUser) -> None:
    item = db.get(ScrapType, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Jenis limbah tidak ditemukan")
    db.delete(item)
    db.commit()
