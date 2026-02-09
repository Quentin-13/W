import uuid
from datetime import date, timedelta

from sqlalchemy.orm import Session
from loguru import logger

from app.models.metric import Questionnaire, PlayerMetric, RiskScore


def calculate_player_risk_score(db: Session, player_id: uuid.UUID, target_date: date) -> dict:
    """
    Calculate injury risk score for a player on a given date.
    Returns dict with score (0-100), risk_level, component scores, and recommendations.
    """
    acwr_score = _calculate_acwr_score(db, player_id, target_date)
    fatigue_score = _calculate_fatigue_score(db, player_id, target_date)
    pain_score = _calculate_pain_score(db, player_id, target_date)
    load_spike_score = _calculate_load_spike_score(db, player_id, target_date)
    asymmetry_score = 0  # Future: from specific sensor data

    total = min(acwr_score + fatigue_score + pain_score + load_spike_score + asymmetry_score, 100)

    if total <= 29:
        risk_level = "low"
    elif total <= 60:
        risk_level = "moderate"
    else:
        risk_level = "high"

    recommendations = _generate_recommendations(
        total, acwr_score, fatigue_score, pain_score, load_spike_score, db, player_id, target_date
    )

    result = {
        "score": total,
        "risk_level": risk_level,
        "acwr_score": acwr_score,
        "fatigue_score": fatigue_score,
        "pain_score": pain_score,
        "load_spike_score": load_spike_score,
        "asymmetry_score": asymmetry_score,
        "recommendations": recommendations,
    }

    logger.info(f"Risk score for player {player_id} on {target_date}: {total} ({risk_level})")
    return result


def save_risk_score(db: Session, player_id: uuid.UUID, target_date: date, result: dict) -> RiskScore:
    """Save or update risk score in database."""
    existing = db.query(RiskScore).filter(
        RiskScore.player_id == player_id,
        RiskScore.date == target_date,
    ).first()

    if existing:
        for key, value in result.items():
            setattr(existing, key, value)
        db.commit()
        db.refresh(existing)
        return existing

    risk_score = RiskScore(
        player_id=player_id,
        date=target_date,
        **result,
    )
    db.add(risk_score)
    db.commit()
    db.refresh(risk_score)
    return risk_score


def _calculate_acwr_score(db: Session, player_id: uuid.UUID, target_date: date) -> int:
    """ACWR (Acute:Chronic Workload Ratio) — max 30 points."""
    acute_start = target_date - timedelta(days=7)
    chronic_start = target_date - timedelta(days=28)

    acute_metrics = (
        db.query(PlayerMetric)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date > acute_start,
            PlayerMetric.date <= target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )

    chronic_metrics = (
        db.query(PlayerMetric)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date > chronic_start,
            PlayerMetric.date <= target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )

    if not acute_metrics or not chronic_metrics:
        return 0

    acute_load = sum(m.player_load for m in acute_metrics) / len(acute_metrics)
    chronic_load = sum(m.player_load for m in chronic_metrics) / len(chronic_metrics)

    if chronic_load == 0:
        return 20  # No chronic baseline = detraining risk

    acwr = acute_load / chronic_load

    if acwr > 1.5:
        return 30
    elif acwr >= 1.3:
        return 20
    elif acwr >= 1.0:
        return 5
    elif acwr >= 0.8:
        return 10
    else:
        return 20


def _calculate_fatigue_score(db: Session, player_id: uuid.UUID, target_date: date) -> int:
    """Fatigue assessment — max 25 points (+10 bonus for consecutive high fatigue)."""
    since = target_date - timedelta(days=7)
    questionnaires = (
        db.query(Questionnaire)
        .filter(
            Questionnaire.player_id == player_id,
            Questionnaire.date > since,
            Questionnaire.date <= target_date,
        )
        .order_by(Questionnaire.date.asc())
        .all()
    )

    if not questionnaires:
        return 0

    avg_fatigue = sum(q.fatigue_level for q in questionnaires) / len(questionnaires)

    if avg_fatigue >= 8:
        score = 25
    elif avg_fatigue >= 7:
        score = 20
    elif avg_fatigue >= 6:
        score = 15
    elif avg_fatigue >= 5:
        score = 10
    else:
        score = 0

    # Bonus: 3+ consecutive days with fatigue >= 7
    consecutive = 0
    max_consecutive = 0
    for q in questionnaires:
        if q.fatigue_level >= 7:
            consecutive += 1
            max_consecutive = max(max_consecutive, consecutive)
        else:
            consecutive = 0

    if max_consecutive >= 3:
        score = min(score + 10, 35)  # Cap with bonus

    return score


def _calculate_pain_score(db: Session, player_id: uuid.UUID, target_date: date) -> int:
    """Pain assessment — max 30 points."""
    since = target_date - timedelta(days=7)
    questionnaires = (
        db.query(Questionnaire)
        .filter(
            Questionnaire.player_id == player_id,
            Questionnaire.date > since,
            Questionnaire.date <= target_date,
        )
        .all()
    )

    if not questionnaires:
        return 0

    score = 0
    pain_days = sum(1 for q in questionnaires if q.has_pain)

    # 3+ days with pain
    if pain_days >= 3:
        score += 15

    # Repeated pain in same location
    location_counts: dict[str, int] = {}
    pain_intensities: list[float] = []
    for q in questionnaires:
        if q.pain_locations:
            for location, intensity in q.pain_locations.items():
                location_counts[location] = location_counts.get(location, 0) + 1
                pain_intensities.append(intensity)

    if any(count >= 3 for count in location_counts.values()):
        score += 15

    # Average pain intensity > 6
    if pain_intensities and (sum(pain_intensities) / len(pain_intensities)) > 6:
        score += 10

    return min(score, 30)


def _calculate_load_spike_score(db: Session, player_id: uuid.UUID, target_date: date) -> int:
    """Load spike detection — max 15 points."""
    # Today's load
    today_metrics = (
        db.query(PlayerMetric)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date == target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )

    if not today_metrics:
        return 0

    today_load = sum(m.player_load for m in today_metrics) / len(today_metrics)

    # Previous 7 days average
    since = target_date - timedelta(days=7)
    prev_metrics = (
        db.query(PlayerMetric)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date > since,
            PlayerMetric.date < target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )

    if not prev_metrics:
        return 0

    avg_prev_load = sum(m.player_load for m in prev_metrics) / len(prev_metrics)

    if avg_prev_load == 0:
        return 0

    spike_pct = (today_load - avg_prev_load) / avg_prev_load

    if spike_pct >= 0.5:
        return 15
    elif spike_pct >= 0.3:
        return 10
    elif spike_pct >= 0.2:
        return 5
    return 0


def _generate_recommendations(
    total: int,
    acwr_score: int,
    fatigue_score: int,
    pain_score: int,
    load_spike_score: int,
    db: Session,
    player_id: uuid.UUID,
    target_date: date,
) -> list[dict]:
    """Generate auto recommendations based on scores."""
    recommendations = []

    if total > 70:
        recommendations.append({
            "type": "rest",
            "priority": "high",
            "message": "PRIORITÉ : Jour de repos ou entraînement très léger recommandé",
        })

    if acwr_score >= 30:
        recommendations.append({
            "type": "reduce_load",
            "priority": "high",
            "message": "Réduire la charge d'entraînement de 20-30% pendant 2-3 jours",
        })
    elif acwr_score >= 20:
        recommendations.append({
            "type": "reduce_load",
            "priority": "medium",
            "message": "Ratio charge aiguë/chronique déséquilibré — ajuster progressivement",
        })

    if fatigue_score >= 25:
        recommendations.append({
            "type": "recovery",
            "priority": "high",
            "message": "Améliorer la récupération : 8h+ de sommeil, hydratation optimale",
        })

    if pain_score >= 15:
        # Find repeated pain locations
        since = target_date - timedelta(days=7)
        questionnaires = (
            db.query(Questionnaire)
            .filter(
                Questionnaire.player_id == player_id,
                Questionnaire.date > since,
                Questionnaire.date <= target_date,
            )
            .all()
        )
        location_counts: dict[str, int] = {}
        for q in questionnaires:
            if q.pain_locations:
                for loc in q.pain_locations:
                    location_counts[loc] = location_counts.get(loc, 0) + 1

        top_locations = sorted(location_counts.items(), key=lambda x: x[1], reverse=True)[:2]
        zones = ", ".join(loc for loc, _ in top_locations) if top_locations else "zone signalée"

        recommendations.append({
            "type": "medical",
            "priority": "high",
            "message": f"Consultation médicale recommandée — surveiller {zones}",
        })

    if load_spike_score >= 10:
        recommendations.append({
            "type": "monitoring",
            "priority": "medium",
            "message": "Spike de charge détecté — monitoring renforcé pendant 48h",
        })

    return recommendations
