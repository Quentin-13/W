import uuid
from datetime import datetime

from pydantic import BaseModel


class ClubCreate(BaseModel):
    name: str
    logo_url: str | None = None
    subscription_tier: str = "academy"


class ClubResponse(BaseModel):
    id: uuid.UUID
    name: str
    logo_url: str | None
    subscription_tier: str
    subscription_status: str
    created_at: datetime

    model_config = {"from_attributes": True}
