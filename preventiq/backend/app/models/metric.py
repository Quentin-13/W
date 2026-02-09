import uuid
from datetime import date, datetime, timezone

from sqlalchemy import String, Boolean, Integer, Float, Date, DateTime, ForeignKey, UniqueConstraint, CheckConstraint
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Questionnaire(Base):
    __tablename__ = "questionnaires"
    __table_args__ = (
        UniqueConstraint("player_id", "date", name="uq_questionnaire_player_date"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("players.id", ondelete="CASCADE"), index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    fatigue_level: Mapped[int] = mapped_column(Integer, CheckConstraint("fatigue_level BETWEEN 1 AND 10"))
    sleep_quality: Mapped[int] = mapped_column(Integer, CheckConstraint("sleep_quality BETWEEN 1 AND 10"))
    has_pain: Mapped[bool] = mapped_column(Boolean, default=False)
    pain_locations: Mapped[dict | None] = mapped_column(JSONB, nullable=True)
    mood_level: Mapped[int] = mapped_column(Integer, CheckConstraint("mood_level BETWEEN 1 AND 10"))
    ready_to_play: Mapped[str | None] = mapped_column(String(50), nullable=True)  # yes_100, yes_tired, no
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    player = relationship("Player", back_populates="questionnaires")


class TrainingSession(Base):
    __tablename__ = "training_sessions"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    club_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("clubs.id", ondelete="CASCADE"))
    session_date: Mapped[date] = mapped_column(Date, nullable=False)
    session_type: Mapped[str | None] = mapped_column(String(50), nullable=True)  # training, match, recovery
    uploaded_by: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    club = relationship("Club", back_populates="training_sessions")
    metrics = relationship("PlayerMetric", back_populates="session", cascade="all, delete-orphan")


class PlayerMetric(Base):
    __tablename__ = "player_metrics"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("players.id", ondelete="CASCADE"), index=True)
    session_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("training_sessions.id", ondelete="CASCADE"))
    date: Mapped[date] = mapped_column(Date, nullable=False)

    # GPS metrics
    total_distance: Mapped[float | None] = mapped_column(Float, nullable=True)
    high_speed_running: Mapped[float | None] = mapped_column(Float, nullable=True)
    sprint_distance: Mapped[float | None] = mapped_column(Float, nullable=True)
    num_sprints: Mapped[int | None] = mapped_column(Integer, nullable=True)
    num_accelerations: Mapped[int | None] = mapped_column(Integer, nullable=True)
    num_decelerations: Mapped[int | None] = mapped_column(Integer, nullable=True)
    player_load: Mapped[float | None] = mapped_column(Float, nullable=True)
    max_speed: Mapped[float | None] = mapped_column(Float, nullable=True)

    # Calculated metrics
    acute_load: Mapped[float | None] = mapped_column(Float, nullable=True)
    chronic_load: Mapped[float | None] = mapped_column(Float, nullable=True)
    acwr: Mapped[float | None] = mapped_column(Float, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    player = relationship("Player", back_populates="metrics")
    session = relationship("TrainingSession", back_populates="metrics")


class RiskScore(Base):
    __tablename__ = "risk_scores"
    __table_args__ = (
        UniqueConstraint("player_id", "date", name="uq_risk_score_player_date"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    player_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("players.id", ondelete="CASCADE"), index=True)
    date: Mapped[date] = mapped_column(Date, nullable=False)
    score: Mapped[int] = mapped_column(Integer, CheckConstraint("score BETWEEN 0 AND 100"))
    risk_level: Mapped[str] = mapped_column(String(50))  # low, moderate, high

    # Contributing factors
    acwr_score: Mapped[int] = mapped_column(Integer, default=0)
    fatigue_score: Mapped[int] = mapped_column(Integer, default=0)
    pain_score: Mapped[int] = mapped_column(Integer, default=0)
    load_spike_score: Mapped[int] = mapped_column(Integer, default=0)
    asymmetry_score: Mapped[int] = mapped_column(Integer, default=0)

    # Recommendations
    recommendations: Mapped[list | None] = mapped_column(JSONB, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    player = relationship("Player", back_populates="risk_scores")
