"""Initial schema

Revision ID: 001
Revises: None
Create Date: 2026-02-09
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID, JSONB

revision: str = "001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Clubs
    op.create_table(
        "clubs",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("logo_url", sa.Text, nullable=True),
        sa.Column("subscription_tier", sa.String(50), server_default="academy"),
        sa.Column("subscription_status", sa.String(50), server_default="active"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )

    # Users
    op.create_table(
        "users",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("club_id", UUID(as_uuid=True), sa.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("email", sa.String(255), unique=True, nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("first_name", sa.String(100), nullable=True),
        sa.Column("last_name", sa.String(100), nullable=True),
        sa.Column("role", sa.String(50), nullable=False),
        sa.Column("is_active", sa.Boolean, server_default=sa.text("TRUE")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )
    op.create_index("idx_users_email", "users", ["email"])

    # Players
    op.create_table(
        "players",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("club_id", UUID(as_uuid=True), sa.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("first_name", sa.String(100), nullable=False),
        sa.Column("last_name", sa.String(100), nullable=False),
        sa.Column("email", sa.String(255), nullable=True),
        sa.Column("position", sa.String(50), nullable=True),
        sa.Column("jersey_number", sa.Integer, nullable=True),
        sa.Column("date_of_birth", sa.Date, nullable=True),
        sa.Column("photo_url", sa.Text, nullable=True),
        sa.Column("is_active", sa.Boolean, server_default=sa.text("TRUE")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )
    op.create_index("idx_players_club", "players", ["club_id"])

    # Questionnaires
    op.create_table(
        "questionnaires",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("player_id", UUID(as_uuid=True), sa.ForeignKey("players.id", ondelete="CASCADE"), nullable=False),
        sa.Column("date", sa.Date, nullable=False),
        sa.Column("fatigue_level", sa.Integer, nullable=False),
        sa.Column("sleep_quality", sa.Integer, nullable=False),
        sa.Column("has_pain", sa.Boolean, server_default=sa.text("FALSE")),
        sa.Column("pain_locations", JSONB, nullable=True),
        sa.Column("mood_level", sa.Integer, nullable=False),
        sa.Column("ready_to_play", sa.String(50), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
        sa.UniqueConstraint("player_id", "date", name="uq_questionnaire_player_date"),
    )
    op.create_index("idx_questionnaires_player_date", "questionnaires", ["player_id", sa.text("date DESC")])

    # Training Sessions
    op.create_table(
        "training_sessions",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("club_id", UUID(as_uuid=True), sa.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("session_date", sa.Date, nullable=False),
        sa.Column("session_type", sa.String(50), nullable=True),
        sa.Column("uploaded_by", UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )

    # Player Metrics
    op.create_table(
        "player_metrics",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("player_id", UUID(as_uuid=True), sa.ForeignKey("players.id", ondelete="CASCADE"), nullable=False),
        sa.Column("session_id", UUID(as_uuid=True), sa.ForeignKey("training_sessions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("date", sa.Date, nullable=False),
        sa.Column("total_distance", sa.Float, nullable=True),
        sa.Column("high_speed_running", sa.Float, nullable=True),
        sa.Column("sprint_distance", sa.Float, nullable=True),
        sa.Column("num_sprints", sa.Integer, nullable=True),
        sa.Column("num_accelerations", sa.Integer, nullable=True),
        sa.Column("num_decelerations", sa.Integer, nullable=True),
        sa.Column("player_load", sa.Float, nullable=True),
        sa.Column("max_speed", sa.Float, nullable=True),
        sa.Column("acute_load", sa.Float, nullable=True),
        sa.Column("chronic_load", sa.Float, nullable=True),
        sa.Column("acwr", sa.Float, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )
    op.create_index("idx_metrics_player_date", "player_metrics", ["player_id", sa.text("date DESC")])

    # Risk Scores
    op.create_table(
        "risk_scores",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("player_id", UUID(as_uuid=True), sa.ForeignKey("players.id", ondelete="CASCADE"), nullable=False),
        sa.Column("date", sa.Date, nullable=False),
        sa.Column("score", sa.Integer, nullable=False),
        sa.Column("risk_level", sa.String(50), nullable=False),
        sa.Column("acwr_score", sa.Integer, server_default=sa.text("0")),
        sa.Column("fatigue_score", sa.Integer, server_default=sa.text("0")),
        sa.Column("pain_score", sa.Integer, server_default=sa.text("0")),
        sa.Column("load_spike_score", sa.Integer, server_default=sa.text("0")),
        sa.Column("asymmetry_score", sa.Integer, server_default=sa.text("0")),
        sa.Column("recommendations", JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
        sa.UniqueConstraint("player_id", "date", name="uq_risk_score_player_date"),
    )
    op.create_index("idx_risk_scores_player_date", "risk_scores", ["player_id", sa.text("date DESC")])

    # Injuries
    op.create_table(
        "injuries",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("player_id", UUID(as_uuid=True), sa.ForeignKey("players.id", ondelete="CASCADE"), nullable=False),
        sa.Column("injury_type", sa.String(100), nullable=False),
        sa.Column("body_part", sa.String(100), nullable=True),
        sa.Column("severity", sa.String(50), nullable=True),
        sa.Column("occurred_at", sa.Date, nullable=False),
        sa.Column("return_date", sa.Date, nullable=True),
        sa.Column("days_out", sa.Integer, nullable=True),
        sa.Column("notes", sa.Text, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )

    # Reports
    op.create_table(
        "reports",
        sa.Column("id", UUID(as_uuid=True), primary_key=True, server_default=sa.text("gen_random_uuid()")),
        sa.Column("club_id", UUID(as_uuid=True), sa.ForeignKey("clubs.id", ondelete="CASCADE"), nullable=False),
        sa.Column("week_start", sa.Date, nullable=False),
        sa.Column("week_end", sa.Date, nullable=False),
        sa.Column("report_type", sa.String(50), server_default="weekly"),
        sa.Column("pdf_url", sa.Text, nullable=True),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("recipients", JSONB, nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("NOW()")),
    )


def downgrade() -> None:
    op.drop_table("reports")
    op.drop_table("injuries")
    op.drop_table("risk_scores")
    op.drop_table("player_metrics")
    op.drop_table("training_sessions")
    op.drop_table("questionnaires")
    op.drop_table("players")
    op.drop_table("users")
    op.drop_table("clubs")
