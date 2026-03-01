import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import require_role
from app.database import get_db
from app.models.user import User
from app.schemas.user import RoleUpdate, UserOut

router = APIRouter(prefix="/api/users", tags=["users"])


def _to_out(user: User) -> dict:
    return {
        "id": str(user.id),
        "email": user.email,
        "role": user.role,
        "created_at": user.created_at,
    }


@router.get("/", response_model=list[UserOut])
async def list_users(
    _user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()))
    return [_to_out(u) for u in result.scalars().all()]


@router.patch("/{user_id}/role", response_model=UserOut)
async def change_role(
    user_id: uuid.UUID,
    body: RoleUpdate,
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db),
):
    if current_user.id == user_id:
        raise HTTPException(status_code=400, detail="Cannot change your own role")

    result = await db.execute(select(User).where(User.id == user_id))
    target_user = result.scalar_one_or_none()
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Guard to ensure that there is at least one admin
    if target_user.role == "admin" and body.role != "admin":
        count_result = await db.execute(
            select(func.count()).select_from(User).where(User.role == "admin")
        )
        admin_count = count_result.scalar()
        if admin_count <= 1:
            raise HTTPException(
                status_code=400, detail="Cannot demote the last admin"
            )

    target_user.role = body.role
    await db.commit()
    await db.refresh(target_user)
    return _to_out(target_user)
