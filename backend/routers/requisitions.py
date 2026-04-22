import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from core.database import get_db
from core.security import get_current_user, require_roles
from models.user import User
from models.requisition import Requisition, ReqItem, ReqStatus
from schemas import RequisitionCreate, RequisitionOut, RequisitionStatusUpdate, ReqItemOut

router = APIRouter(prefix="/api/requisitions", tags=["Requisitions"])


def _gen_ref() -> str:
    now = datetime.utcnow()
    return f"REQ-{now.strftime('%Y%m')}-{str(uuid.uuid4())[:6].upper()}"


@router.get("/", response_model=List[RequisitionOut])
async def list_requisitions(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role in ("admin", "manager"):
        result = await db.execute(select(Requisition).order_by(Requisition.created_at.desc()))
    else:
        result = await db.execute(
            select(Requisition)
            .where(Requisition.requester_id == current_user.id)
            .order_by(Requisition.created_at.desc())
        )
    reqs = result.scalars().all()
    out = []
    for req in reqs:
        items_result = await db.execute(select(ReqItem).where(ReqItem.requisition_id == req.id))
        items = [ReqItemOut.model_validate(i) for i in items_result.scalars().all()]
        data = RequisitionOut.model_validate(req)
        data.items = items
        out.append(data)
    return out


@router.post("/", response_model=RequisitionOut, status_code=201)
async def create_requisition(
    payload: RequisitionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    req = Requisition(
        ref_no=_gen_ref(),
        requester_id=current_user.id,
        status=ReqStatus.pending,
        notes=payload.notes,
    )
    db.add(req)
    await db.flush()

    for line in payload.items:
        ri = ReqItem(
            requisition_id=req.id,
            item_id=line.item_id,
            qty_requested=line.qty_requested,
            remarks=line.remarks,
        )
        db.add(ri)
    await db.flush()

    items_result = await db.execute(select(ReqItem).where(ReqItem.requisition_id == req.id))
    items = [ReqItemOut.model_validate(i) for i in items_result.scalars().all()]
    data = RequisitionOut.model_validate(req)
    data.items = items
    return data


@router.get("/{req_id}", response_model=RequisitionOut)
async def get_requisition(
    req_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(Requisition).where(Requisition.id == req_id))
    req = result.scalar_one_or_none()
    if not req:
        raise HTTPException(status_code=404, detail="Requisition not found")
    if current_user.role == "requester" and str(req.requester_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Forbidden")

    items_result = await db.execute(select(ReqItem).where(ReqItem.requisition_id == req.id))
    items = [ReqItemOut.model_validate(i) for i in items_result.scalars().all()]
    data = RequisitionOut.model_validate(req)
    data.items = items
    return data


@router.patch("/{req_id}/status", response_model=RequisitionOut)
async def update_status(
    req_id: str,
    payload: RequisitionStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_roles("admin", "manager")),
):
    result = await db.execute(select(Requisition).where(Requisition.id == req_id))
    req = result.scalar_one_or_none()
    if not req:
        raise HTTPException(status_code=404, detail="Requisition not found")

    req.status = payload.status
    req.reviewer_id = current_user.id
    if payload.notes:
        req.notes = payload.notes
    await db.flush()

    items_result = await db.execute(select(ReqItem).where(ReqItem.requisition_id == req.id))
    items = [ReqItemOut.model_validate(i) for i in items_result.scalars().all()]
    data = RequisitionOut.model_validate(req)
    data.items = items
    return data
