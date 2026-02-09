import uuid
from datetime import date, datetime

from pydantic import BaseModel


class PlayerCreate(BaseModel):
    first_name: str
    last_name: str
    email: str | None = None
    position: str | None = None
    jersey_number: int | None = None
    date_of_birth: date | None = None
    photo_url: str | None = None


class PlayerUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    position: str | None = None
    jersey_number: int | None = None
    date_of_birth: date | None = None
    photo_url: str | None = None
    is_active: bool | None = None


class PlayerResponse(BaseModel):
    id: uuid.UUID
    club_id: uuid.UUID
    first_name: str
    last_name: str
    email: str | None
    position: str | None
    jersey_number: int | None
    date_of_birth: date | None
    photo_url: str | None
    is_active: bool
    created_at: datetime
    current_risk_score: int | None = None
    risk_level: str | None = None
    trend: str | None = None

    model_config = {"from_attributes": True}


class PlayerDetail(PlayerResponse):
    risk_scores: list = []
    recent_questionnaires: list = []
    recent_metrics: list = []
