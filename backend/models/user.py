import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Enum as PgEnum, func, text
from sqlalchemy.dialects.postgresql import UUID
from core.database import Base
import enum


class UserRole(str, enum.Enum):
    admin = "admin"
    manager = "manager"
    requester = "requester"


class User(Base):
    __tablename__ = "users"

    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name   = Column(String(120), nullable=False)
    email       = Column(String(255), unique=True, nullable=False)
    hashed_pw   = Column(String, nullable=False)
    role        = Column(PgEnum(UserRole, name="user_role"), nullable=False, default=UserRole.requester)
    photo_url   = Column(String, nullable=True)
    department  = Column(String(80), nullable=True)
    is_active   = Column(Boolean, nullable=False, default=True)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
