import enum
from sqlalchemy import Column, Integer, String, Numeric, Boolean, DateTime, ForeignKey, Enum as PgEnum, func, Text
from core.database import Base


class CategoryType(str, enum.Enum):
    consumable = "consumable"
    equipment  = "equipment"
    stationery = "stationery"
    it         = "it"
    other      = "other"


class Category(Base):
    __tablename__ = "categories"

    id          = Column(Integer, primary_key=True, autoincrement=True)
    name        = Column(String(80), unique=True, nullable=False)
    type        = Column(PgEnum(CategoryType, name="category_type"), nullable=False, default=CategoryType.other)
    description = Column(Text, nullable=True)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())


class Item(Base):
    __tablename__ = "items"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    code          = Column(String(40), unique=True, nullable=False)
    name          = Column(String(150), nullable=False)
    description   = Column(Text, nullable=True)
    category_id   = Column(Integer, ForeignKey("categories.id", ondelete="SET NULL"), nullable=True)
    supplier_id   = Column(Integer, ForeignKey("suppliers.id"), nullable=True)
    unit          = Column(String(20), nullable=False, default="pcs")
    unit_price    = Column(Numeric(12, 2), nullable=False, default=0)
    stock_qty     = Column(Integer, nullable=False, default=0)
    reorder_level = Column(Integer, nullable=False, default=10)
    is_active     = Column(Boolean, nullable=False, default=True)
    created_at    = Column(DateTime(timezone=True), server_default=func.now())
    updated_at    = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class Supplier(Base):
    __tablename__ = "suppliers"

    id         = Column(Integer, primary_key=True, autoincrement=True)
    name       = Column(String(120), unique=True, nullable=False)
    contact    = Column(String(120), nullable=True)
    email      = Column(String(255), nullable=True)
    phone      = Column(String(30), nullable=True)
    address    = Column(Text, nullable=True)
    is_active  = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
