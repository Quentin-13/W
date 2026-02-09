import uuid
from datetime import date, timedelta

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.player import Player
from app.models.metric import Questionnaire, RiskScore
from app.schemas.metric import (
    QuestionnaireCreate,
    QuestionnaireResponse,
    RiskScoreResponse,
    DailyRiskScoreResponse,
)

router = APIRouter(tags=["metrics"])


# ── Questionnaires ──────────────────────────────────────────


@router.post("/questionnaires", response_model=QuestionnaireResponse, status_code=status.HTTP_201_CREATED)
def create_questionnaire(
    data: QuestionnaireCreate,
    db: Session = Depends(get_db),
):
    # Verify player exists
    player = db.query(Player).filter(Player.id == data.player_id).first()
    if not player:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Joueur introuvable")

    # Check for duplicate
    existing = db.query(Questionnaire).filter(
        Questionnaire.player_id == data.player_id,
        Questionnaire.date == data.date,
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Questionnaire déjà soumis pour cette date",
        )

    questionnaire = Questionnaire(**data.model_dump())
    db.add(questionnaire)
    db.commit()
    db.refresh(questionnaire)

    # Trigger risk score calculation (async via Celery)
    try:
        from app.workers.tasks import calculate_player_risk_score_task
        calculate_player_risk_score_task.delay(str(data.player_id), str(data.date))
    except Exception:
        pass  # Don't fail if Celery is not available

    return questionnaire


@router.get("/questionnaires/player/{player_id}", response_model=list[QuestionnaireResponse])
def get_player_questionnaires(
    player_id: uuid.UUID,
    db: Session = Depends(get_db),
    days: int = Query(default=7, le=30),
):
    since = date.today() - timedelta(days=days)
    questionnaires = (
        db.query(Questionnaire)
        .filter(
            Questionnaire.player_id == player_id,
            Questionnaire.date >= since,
        )
        .order_by(Questionnaire.date.desc())
        .all()
    )
    return questionnaires


# ── Risk Scores ─────────────────────────────────────────────


@router.get("/risk-scores/daily", response_model=list[DailyRiskScoreResponse])
def get_daily_risk_scores(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    players = (
        db.query(Player)
        .filter(Player.club_id == current_user.club_id, Player.is_active.is_(True))
        .all()
    )

    result = []
    for player in players:
        latest = (
            db.query(RiskScore)
            .filter(RiskScore.player_id == player.id)
            .order_by(RiskScore.date.desc())
            .first()
        )
        if not latest:
            continue

        # Calculate trend
        week_ago_score = (
            db.query(RiskScore)
            .filter(
                RiskScore.player_id == player.id,
                RiskScore.date <= latest.date - timedelta(days=7),
            )
            .order_by(RiskScore.date.desc())
            .first()
        )
        trend = None
        if week_ago_score:
            diff = latest.score - week_ago_score.score
            if diff > 5:
                trend = "increasing"
            elif diff < -5:
                trend = "decreasing"
            else:
                trend = "stable"

        result.append(DailyRiskScoreResponse(
            player_id=player.id,
            player_name=f"{player.first_name} {player.last_name}",
            position=player.position,
            score=latest.score,
            risk_level=latest.risk_level,
            trend=trend,
            recommendations=latest.recommendations,
        ))

    # Sort by score descending (highest risk first)
    result.sort(key=lambda x: x.score, reverse=True)
    return result


@router.get("/risk-scores/player/{player_id}", response_model=list[RiskScoreResponse])
def get_player_risk_scores(
    player_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    days: int = Query(default=30, le=90),
):
    player = db.query(Player).filter(
        Player.id == player_id,
        Player.club_id == current_user.club_id,
    ).first()
    if not player:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Joueur introuvable")

    since = date.today() - timedelta(days=days)
    scores = (
        db.query(RiskScore)
        .filter(RiskScore.player_id == player_id, RiskScore.date >= since)
        .order_by(RiskScore.date.asc())
        .all()
    )
    return scores
