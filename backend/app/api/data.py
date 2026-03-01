import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import require_role
from app.database import get_db
from app.models.data_record import DataRecord
from app.models.user import User
from app.schemas.data import DataRecordCreate, DataRecordOut, DataRecordUpdate

router = APIRouter(prefix="/api/data", tags=["data"])


def _to_out(record: DataRecord) -> dict:
    return {
        "id": str(record.id),
        "title": record.title,
        "content": record.content,
        "created_by": str(record.created_by) if record.created_by else None,
        "created_at": record.created_at,
        "updated_at": record.updated_at,
    }


@router.get("/", response_model=list[DataRecordOut])
async def list_records(
    _user: User = Depends(require_role("read_only")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(DataRecord).order_by(DataRecord.created_at.desc()))
    return [_to_out(r) for r in result.scalars().all()]


@router.post("/", response_model=DataRecordOut, status_code=201)
async def create_record(
    body: DataRecordCreate,
    user: User = Depends(require_role("read_write")),
    db: AsyncSession = Depends(get_db),
):
    record = DataRecord(title=body.title, content=body.content, created_by=user.id)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return _to_out(record)


@router.get("/{record_id}", response_model=DataRecordOut)
async def get_record(
    record_id: uuid.UUID,
    _user: User = Depends(require_role("read_only")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(DataRecord).where(DataRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return _to_out(record)


@router.put("/{record_id}", response_model=DataRecordOut)
async def update_record(
    record_id: uuid.UUID,
    body: DataRecordUpdate,
    _user: User = Depends(require_role("read_write")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(DataRecord).where(DataRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    if body.title is not None:
        record.title = body.title
    if body.content is not None:
        record.content = body.content
    await db.commit()
    await db.refresh(record)
    return _to_out(record)


@router.delete("/{record_id}", status_code=204)
async def delete_record(
    record_id: uuid.UUID,
    _user: User = Depends(require_role("read_write")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(DataRecord).where(DataRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    await db.delete(record)
    await db.commit()
