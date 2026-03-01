from datetime import datetime

from pydantic import BaseModel


class DataRecordCreate(BaseModel):
    title: str
    content: str


class DataRecordUpdate(BaseModel):
    title: str | None = None
    content: str | None = None


class DataRecordOut(BaseModel):
    id: str
    title: str
    content: str
    created_by: str | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
