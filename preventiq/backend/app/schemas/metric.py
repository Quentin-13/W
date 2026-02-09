import uuid
from datetime import date, datetime

from pydantic import BaseModel, Field


class QuestionnaireCreate(BaseModel):
    player_id: uuid.UUID
    date: date
    fatigue_level: int = Field(ge=1, le=10)
    sleep_quality: int = Field(ge=1, le=10)
    has_pain: bool = False
    pain_locations: dict | None = None
    mood_level: int = Field(ge=1, le=10)
    ready_to_play: str | None = None


class QuestionnaireResponse(BaseModel):
    id: uuid.UUID
    player_id: uuid.UUID
    date: date
    fatigue_level: int
    sleep_quality: int
    has_pain: bool
    pain_locations: dict | None
    mood_level: int
    ready_to_play: str | None
    created_at: datetime

    model_config = {"from_attributes": True}


class TrainingSessionResponse(BaseModel):
    id: uuid.UUID
    club_id: uuid.UUID
    session_date: date
    session_type: str | None
    uploaded_at: datetime

    model_config = {"from_attributes": True}


class PlayerMetricResponse(BaseModel):
    id: uuid.UUID
    player_id: uuid.UUID
    session_id: uuid.UUID
    date: date
    total_distance: float | None
    high_speed_running: float | None
    sprint_distance: float | None
    num_sprints: int | None
    num_accelerations: int | None
    num_decelerations: int | None
    player_load: float | None
    max_speed: float | None
    acute_load: float | None
    chronic_load: float | None
    acwr: float | None
    created_at: datetime

    model_config = {"from_attributes": True}


class RiskScoreResponse(BaseModel):
    id: uuid.UUID
    player_id: uuid.UUID
    date: date
    score: int
    risk_level: str
    acwr_score: int
    fatigue_score: int
    pain_score: int
    load_spike_score: int
    asymmetry_score: int
    recommendations: list | None
    created_at: datetime

    model_config = {"from_attributes": True}


class DailyRiskScoreResponse(BaseModel):
    player_id: uuid.UUID
    player_name: str
    position: str | None
    score: int
    risk_level: str
    trend: str | None = None
    recommendations: list | None = None
