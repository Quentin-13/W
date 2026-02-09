import uuid

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user, require_role
from app.models.user import User
from app.models.player import Player
from app.models.metric import RiskScore, Questionnaire, PlayerMetric
from app.schemas.player import PlayerResponse, PlayerCreate, PlayerUpdate, PlayerDetail
from app.schemas.metric import RiskScoreResponse, QuestionnaireResponse, PlayerMetricResponse

router = APIRouter(prefix="/players", tags=["players"])


def _get_trend(db: Session, player_id: uuid.UUID) -> str | None:
    """Compare latest risk score to 7 days ago."""
    scores = (
        db.query(RiskScore)
        .filter(RiskScore.player_id == player_id)
        .order_by(RiskScore.date.desc())
        .limit(8)
        .all()
    )
    if len(scores) < 2:
        return None
    latest = scores[0].score
    week_ago = scores[-1].score
    if latest > week_ago + 5:
        return "increasing"
    elif latest < week_ago - 5:
        return "decreasing"
    return "stable"


@router.get("/", response_model=list[PlayerResponse])
def get_players(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    position: str | None = None,
    is_active: bool = True,
    limit: int = Query(default=50, le=100),
    offset: int = 0,
):
    query = db.query(Player).filter(
        Player.club_id == current_user.club_id,
        Player.is_active == is_active,
    )
    if position:
        query = query.filter(Player.position == position)

    players = query.order_by(Player.last_name).offset(offset).limit(limit).all()

    result = []
    for player in players:
        latest_score = (
            db.query(RiskScore)
            .filter(RiskScore.player_id == player.id)
            .order_by(RiskScore.date.desc())
            .first()
        )
        resp = PlayerResponse.model_validate(player)
        if latest_score:
            resp.current_risk_score = latest_score.score
            resp.risk_level = latest_score.risk_level
        resp.trend = _get_trend(db, player.id)
        result.append(resp)

    return result


@router.get("/{player_id}", response_model=PlayerDetail)
def get_player(
    player_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    player = db.query(Player).filter(
        Player.id == player_id,
        Player.club_id == current_user.club_id,
    ).first()
    if not player:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Joueur introuvable")

    # Get last 30 days risk scores
    risk_scores = (
        db.query(RiskScore)
        .filter(RiskScore.player_id == player_id)
        .order_by(RiskScore.date.desc())
        .limit(30)
        .all()
    )
    # Get last 7 days questionnaires
    questionnaires = (
        db.query(Questionnaire)
        .filter(Questionnaire.player_id == player_id)
        .order_by(Questionnaire.date.desc())
        .limit(7)
        .all()
    )
    # Get last 30 days metrics
    metrics = (
        db.query(PlayerMetric)
        .filter(PlayerMetric.player_id == player_id)
        .order_by(PlayerMetric.date.desc())
        .limit(30)
        .all()
    )

    latest_score = risk_scores[0] if risk_scores else None

    result = PlayerDetail.model_validate(player)
    result.current_risk_score = latest_score.score if latest_score else None
    result.risk_level = latest_score.risk_level if latest_score else None
    result.trend = _get_trend(db, player.id)
    result.risk_scores = [RiskScoreResponse.model_validate(s) for s in risk_scores]
    result.recent_questionnaires = [QuestionnaireResponse.model_validate(q) for q in questionnaires]
    result.recent_metrics = [PlayerMetricResponse.model_validate(m) for m in metrics]

    return result


@router.post("/", response_model=PlayerResponse, status_code=status.HTTP_201_CREATED)
def create_player(
    data: PlayerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "coach")),
):
    player = Player(
        club_id=current_user.club_id,
        **data.model_dump(),
    )
    db.add(player)
    db.commit()
    db.refresh(player)
    return PlayerResponse.model_validate(player)


@router.put("/{player_id}", response_model=PlayerResponse)
def update_player(
    player_id: uuid.UUID,
    data: PlayerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "coach")),
):
    player = db.query(Player).filter(
        Player.id == player_id,
        Player.club_id == current_user.club_id,
    ).first()
    if not player:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Joueur introuvable")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(player, field, value)

    db.commit()
    db.refresh(player)
    return PlayerResponse.model_validate(player)


@router.delete("/{player_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_player(
    player_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin")),
):
    player = db.query(Player).filter(
        Player.id == player_id,
        Player.club_id == current_user.club_id,
    ).first()
    if not player:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Joueur introuvable")

    # Soft delete
    player.is_active = False
    db.commit()
