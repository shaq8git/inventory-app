import uuid
import enum
from sqlalchemy import Column, Integer, String, Numeric, DateTime, ForeignKey, Enum as PgEnum, func, Text
from sqlalchemy.dialects.postgresql import UUID
from core.database import Base


class ReqStatus(str, enum.Enum):
    draft     = "draft"
    pending   = "pending"
    approved  = "approved"
    rejected  = "rejected"
    fulfilled = "fulfilled"


class Requisition(Base):
    __tablename__ = "requisitions"

    id           = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ref_no       = Column(String(30), unique=True, nullable=False)
    requester_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    reviewer_id  = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    status       = Column(PgEnum(ReqStatus, name="req_status"), nullable=False, default=ReqStatus.draft)
    notes        = Column(Text, nullable=True)
    created_at   = Column(DateTime(timezone=True), server_default=func.now())
    updated_at   = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class ReqItem(Base):
    __tablename__ = "req_items"

    id              = Column(Integer, primary_key=True, autoincrement=True)
    requisition_id  = Column(UUID(as_uuid=True), ForeignKey("requisitions.id", ondelete="CASCADE"), nullable=False)
    item_id         = Column(Integer, ForeignKey("items.id"), nullable=False)
    qty_requested   = Column(Integer, nullable=False)
    qty_approved    = Column(Integer, nullable=True)
    qty_issued      = Column(Integer, nullable=True)
    unit_price      = Column(Numeric(12, 2), nullable=True)
    remarks         = Column(Text, nullable=True)
