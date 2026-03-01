from datetime import datetime

from pydantic import BaseModel, field_validator


class UserOut(BaseModel):
    id: str
    email: str
    role: str
    created_at: datetime

    model_config = {"from_attributes": True}


class RoleUpdate(BaseModel):
    role: str

    @field_validator("role")
    @classmethod
    def validate_role(cls, v: str) -> str:
        if v not in ("read_only", "read_write", "admin"):
            raise ValueError("Role must be read_only, read_write, or admin")
        return v
