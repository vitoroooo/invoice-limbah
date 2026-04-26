from datetime import date, datetime
from enum import Enum

from sqlalchemy import Date, DateTime, ForeignKey, Numeric, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.database import Base


class InvoiceType(str, Enum):
    SALES = "sales"  # Penjualan limbah ke peleburan
    PURCHASE = "purchase"  # Pembelian limbah dari pabrik


class _InvoiceBase:
    id: Mapped[int] = mapped_column(primary_key=True)
    invoice_number: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    invoice_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    total_amount: Mapped[float] = mapped_column(Numeric(18, 2), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    file_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    ocr_raw_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    ocr_confidence: Mapped[float | None] = mapped_column(Numeric(5, 2), nullable=True)
    is_verified: Mapped[bool] = mapped_column(default=False, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
    )


class SalesInvoice(_InvoiceBase, Base):
    """Invoice penjualan limbah dari kita ke peleburan/pabrik pembeli."""

    __tablename__ = "sales_invoices"

    factory_id: Mapped[int] = mapped_column(
        ForeignKey("factories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    scrap_type_id: Mapped[int | None] = mapped_column(
        ForeignKey("scrap_types.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_by_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )

    factory: Mapped["Factory"] = relationship("Factory", lazy="joined")  # noqa: F821
    scrap_type: Mapped["ScrapType | None"] = relationship("ScrapType", lazy="joined")  # noqa: F821
    created_by: Mapped["User"] = relationship("User", lazy="joined")  # noqa: F821


class PurchaseInvoice(_InvoiceBase, Base):
    """Invoice pembelian limbah dari pabrik/supplier ke kita."""

    __tablename__ = "purchase_invoices"

    factory_id: Mapped[int] = mapped_column(
        ForeignKey("factories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    scrap_type_id: Mapped[int | None] = mapped_column(
        ForeignKey("scrap_types.id", ondelete="SET NULL"), nullable=True, index=True
    )
    created_by_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="RESTRICT"), nullable=False
    )

    factory: Mapped["Factory"] = relationship("Factory", lazy="joined")  # noqa: F821
    scrap_type: Mapped["ScrapType | None"] = relationship("ScrapType", lazy="joined")  # noqa: F821
    created_by: Mapped["User"] = relationship("User", lazy="joined")  # noqa: F821
