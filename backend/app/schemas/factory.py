from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class FactoryBase(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    address: str | None = None
    phone: str | None = None
    template_key: str | None = None
    notes: str | None = None


class FactoryCreate(FactoryBase):
    pass


class FactoryUpdate(BaseModel):
    name: str | None = None
    address: str | None = None
    phone: str | None = None
    template_key: str | None = None
    notes: str | None = None


class FactoryOut(FactoryBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
