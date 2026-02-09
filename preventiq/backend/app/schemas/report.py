import uuid
from datetime import date, datetime

from pydantic import BaseModel


class ReportResponse(BaseModel):
    id: uuid.UUID
    club_id: uuid.UUID
    week_start: date
    week_end: date
    report_type: str
    pdf_url: str | None
    sent_at: datetime | None
    recipients: list | None
    created_at: datetime

    model_config = {"from_attributes": True}
