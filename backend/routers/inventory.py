from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List

from core.database import get_db
from core.security import get_current_user, require_roles
from models.user import User
from models.item import Item, Category, Supplier
from schemas import ItemOut, ItemCreate, ItemUpdate, CategoryOut, CategoryCreate, SupplierOut, SupplierCreate

router = APIRouter(prefix="/api", tags=["Inventory"])


# ── Dashboard Stats ────────────────────────────────────────
@router.get("/dashboard/stats")
async def dashboard_stats(
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
):
    from models.requisition import Requisition, ReqStatus
    total_items = (await db.execute(select(func.count()).select_from(Item))).scalar()
    low_stock   = (await db.execute(select(func.count()).select_from(Item).where(Item.stock_qty <= Item.reorder_level))).scalar()
    pending_req = (await db.execute(select(func.count()).select_from(Requisition).where(Requisition.status == ReqStatus.pending))).scalar()
    total_users = (await db.execute(select(func.count()).select_from(User))).scalar()
    total_req   = (await db.execute(select(func.count()).select_from(Requisition))).scalar()
    return {
        "total_items": total_items,
        "low_stock_items": low_stock,
        "pending_requisitions": pending_req,
        "total_users": total_users,
        "total_requisitions": total_req,
    }


# ── Categories ─────────────────────────────────────────────
@router.get("/categories", response_model=List[CategoryOut])
async def list_categories(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Category).order_by(Category.name))
    return [CategoryOut.model_validate(c) for c in result.scalars().all()]


@router.post("/categories", response_model=CategoryOut, status_code=201)
async def create_category(payload: CategoryCreate, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin"))):
    cat = Category(**payload.model_dump())
    db.add(cat)
    await db.flush()
    return CategoryOut.model_validate(cat)


@router.delete("/categories/{cat_id}", status_code=204)
async def delete_category(cat_id: int, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin"))):
    result = await db.execute(select(Category).where(Category.id == cat_id))
    cat = result.scalar_one_or_none()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    await db.delete(cat)


# ── Suppliers ──────────────────────────────────────────────
@router.get("/suppliers", response_model=List[SupplierOut])
async def list_suppliers(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Supplier).order_by(Supplier.name))
    return [SupplierOut.model_validate(s) for s in result.scalars().all()]


@router.post("/suppliers", response_model=SupplierOut, status_code=201)
async def create_supplier(payload: SupplierCreate, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin"))):
    sup = Supplier(**payload.model_dump())
    db.add(sup)
    await db.flush()
    return SupplierOut.model_validate(sup)


@router.delete("/suppliers/{sup_id}", status_code=204)
async def delete_supplier(sup_id: int, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin"))):
    result = await db.execute(select(Supplier).where(Supplier.id == sup_id))
    sup = result.scalar_one_or_none()
    if not sup:
        raise HTTPException(status_code=404, detail="Supplier not found")
    await db.delete(sup)


# ── Items ──────────────────────────────────────────────────
@router.get("/items", response_model=List[ItemOut])
async def list_items(db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Item).order_by(Item.name))
    return [ItemOut.model_validate(i) for i in result.scalars().all()]


@router.post("/items", response_model=ItemOut, status_code=201)
async def create_item(payload: ItemCreate, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin", "manager"))):
    item = Item(**payload.model_dump())
    db.add(item)
    await db.flush()
    return ItemOut.model_validate(item)


@router.get("/items/{item_id}", response_model=ItemOut)
async def get_item(item_id: int, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)):
    result = await db.execute(select(Item).where(Item.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return ItemOut.model_validate(item)


@router.patch("/items/{item_id}", response_model=ItemOut)
async def update_item(item_id: int, payload: ItemUpdate, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin", "manager"))):
    result = await db.execute(select(Item).where(Item.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(item, field, value)
    await db.flush()
    return ItemOut.model_validate(item)


@router.delete("/items/{item_id}", status_code=204)
async def delete_item(item_id: int, db: AsyncSession = Depends(get_db), _: User = Depends(require_roles("admin"))):
    result = await db.execute(select(Item).where(Item.id == item_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await db.delete(item)
