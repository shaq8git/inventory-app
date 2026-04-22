from __future__ import annotations
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from models.user import UserRole
from models.item import CategoryType
from models.requisition import ReqStatus
import uuid


# ── Auth ──────────────────────────────────────────────────
class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


# ── User ──────────────────────────────────────────────────
class UserOut(BaseModel):
    id: uuid.UUID
    full_name: str
    email: str
    role: UserRole
    photo_url: Optional[str]
    department: Optional[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.requester
    department: Optional[str] = None


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    department: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None
    photo_url: Optional[str] = None


# ── Category ──────────────────────────────────────────────
class CategoryOut(BaseModel):
    id: int
    name: str
    type: CategoryType
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryCreate(BaseModel):
    name: str
    type: CategoryType = CategoryType.other
    description: Optional[str] = None


# ── Supplier ──────────────────────────────────────────────
class SupplierOut(BaseModel):
    id: int
    name: str
    contact: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    address: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True


class SupplierCreate(BaseModel):
    name: str
    contact: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None


# ── Item ──────────────────────────────────────────────────
class ItemOut(BaseModel):
    id: int
    code: str
    name: str
    description: Optional[str]
    category_id: Optional[int]
    supplier_id: Optional[int]
    unit: str
    unit_price: float
    stock_qty: int
    reorder_level: int
    is_active: bool

    class Config:
        from_attributes = True


class ItemCreate(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    unit: str = "pcs"
    unit_price: float = 0
    stock_qty: int = 0
    reorder_level: int = 10


class ItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    supplier_id: Optional[int] = None
    unit: Optional[str] = None
    unit_price: Optional[float] = None
    stock_qty: Optional[int] = None
    reorder_level: Optional[int] = None
    is_active: Optional[bool] = None


# ── Requisition ───────────────────────────────────────────
class ReqItemIn(BaseModel):
    item_id: int
    qty_requested: int
    remarks: Optional[str] = None


class ReqItemOut(BaseModel):
    id: int
    item_id: int
    qty_requested: int
    qty_approved: Optional[int]
    qty_issued: Optional[int]
    unit_price: Optional[float]
    remarks: Optional[str]

    class Config:
        from_attributes = True


class RequisitionCreate(BaseModel):
    notes: Optional[str] = None
    items: List[ReqItemIn]


class RequisitionOut(BaseModel):
    id: uuid.UUID
    ref_no: str
    requester_id: uuid.UUID
    reviewer_id: Optional[uuid.UUID]
    status: ReqStatus
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    items: List[ReqItemOut] = []

    class Config:
        from_attributes = True


class RequisitionStatusUpdate(BaseModel):
    status: ReqStatus
    items: Optional[List[ReqItemOut]] = None
    notes: Optional[str] = None


# ── Dashboard Stats ───────────────────────────────────────
class DashboardStats(BaseModel):
    total_items: int
    low_stock_items: int
    pending_requisitions: int
    total_users: int
    total_requisitions: int
