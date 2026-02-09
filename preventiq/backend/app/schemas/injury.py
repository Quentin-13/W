import uuid
from datetime import date, datetime

from pydantic import BaseModel


class InjuryCreate(BaseModel):
    player_id: uuid.UUID
    injury_type: str
    body_part: str | None = None
    severity: str | None = None
    occurred_at: date
    return_date: date | None = None
    days_out: int | None = None
    notes: str | None = None


class InjuryResponse(BaseModel):
    id: uuid.UUID
    player_id: uuid.UUID
    injury_type: str
    body_part: str | None
    severity: str | None
    occurred_at: date
    return_date: date | None
    days_out: int | None
    notes: str | None
    created_at: datetime

    model_config = {"from_attributes": True}
