from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from app.core.deps import AdminUser, CurrentUser, DbSession
from app.models import Factory
from app.schemas import FactoryCreate, FactoryOut, FactoryUpdate

router = APIRouter(prefix="/factories", tags=["factories"])


@router.get("", response_model=list[FactoryOut])
def list_factories(db: DbSession, _: CurrentUser) -> list[Factory]:
    return list(db.execute(select(Factory).order_by(Factory.name)).scalars())


@router.post("", response_model=FactoryOut, status_code=status.HTTP_201_CREATED)
def create_factory(payload: FactoryCreate, db: DbSession, _: AdminUser) -> Factory:
    if db.execute(select(Factory).where(Factory.name == payload.name)).scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Nama pabrik sudah terdaftar")
    factory = Factory(**payload.model_dump())
    db.add(factory)
    db.commit()
    db.refresh(factory)
    return factory


@router.patch("/{factory_id}", response_model=FactoryOut)
def update_factory(
    factory_id: int, payload: FactoryUpdate, db: DbSession, _: AdminUser
) -> Factory:
    factory = db.get(Factory, factory_id)
    if not factory:
        raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(factory, k, v)
    db.commit()
    db.refresh(factory)
    return factory


@router.delete("/{factory_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_factory(factory_id: int, db: DbSession, _: AdminUser) -> None:
    factory = db.get(Factory, factory_id)
    if not factory:
        raise HTTPException(status_code=404, detail="Pabrik tidak ditemukan")
    db.delete(factory)
    db.commit()
