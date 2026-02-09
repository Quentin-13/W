import csv
import io
import uuid
from datetime import date, timedelta

from sqlalchemy.orm import Session
from loguru import logger

from app.models.player import Player
from app.models.metric import TrainingSession, PlayerMetric


def process_csv_data(
    db: Session,
    csv_content: str,
    uploaded_by: uuid.UUID,
    club_id: uuid.UUID,
) -> dict:
    """
    Parse CSV GPS data and create training sessions + player metrics.
    Returns summary of processed data.
    """
    reader = csv.DictReader(io.StringIO(csv_content))
    rows = list(reader)

    if not rows:
        return {"players_processed": 0, "errors": ["Fichier CSV vide"]}

    # Group by date
    sessions_by_date: dict[str, list[dict]] = {}
    for row in rows:
        d = row.get("date", "").strip()
        if d:
            sessions_by_date.setdefault(d, []).append(row)

    # Get all players in club for name matching
    players = db.query(Player).filter(Player.club_id == club_id, Player.is_active.is_(True)).all()
    player_lookup = _build_player_lookup(players)

    processed = 0
    errors = []

    for session_date_str, date_rows in sessions_by_date.items():
        try:
            session_date = date.fromisoformat(session_date_str)
        except ValueError:
            errors.append(f"Date invalide: {session_date_str}")
            continue

        # Create training session
        training_session = TrainingSession(
            club_id=club_id,
            session_date=session_date,
            session_type="training",
            uploaded_by=uploaded_by,
        )
        db.add(training_session)
        db.flush()

        for row in date_rows:
            player_name = row.get("player_name", "").strip()
            player = _match_player(player_name, player_lookup)

            if not player:
                errors.append(f"Joueur introuvable: {player_name}")
                continue

            metric = PlayerMetric(
                player_id=player.id,
                session_id=training_session.id,
                date=session_date,
                total_distance=_safe_float(row.get("distance")),
                high_speed_running=_safe_float(row.get("high_speed_running")),
                sprint_distance=_safe_float(row.get("sprint_distance")),
                num_sprints=_safe_int(row.get("sprints")),
                num_accelerations=_safe_int(row.get("accelerations")),
                num_decelerations=_safe_int(row.get("decelerations")),
                player_load=_safe_float(row.get("player_load")),
                max_speed=_safe_float(row.get("max_speed")),
            )

            # Calculate rolling loads
            _calculate_rolling_loads(db, metric, player.id, session_date)

            db.add(metric)
            processed += 1

    db.commit()

    logger.info(f"CSV processed: {processed} player-sessions, {len(errors)} errors")
    return {"players_processed": processed, "errors": errors}


def _build_player_lookup(players: list[Player]) -> dict[str, Player]:
    """Build lookup dict: 'lastname firstname' -> Player."""
    lookup = {}
    for p in players:
        # Multiple key formats for fuzzy matching
        full = f"{p.last_name} {p.first_name}".lower().strip()
        reverse = f"{p.first_name} {p.last_name}".lower().strip()
        last = p.last_name.lower().strip()
        lookup[full] = p
        lookup[reverse] = p
        lookup[last] = p
    return lookup


def _match_player(name: str, lookup: dict[str, Player]) -> Player | None:
    """Match player name from CSV to database player."""
    normalized = name.lower().strip()
    if normalized in lookup:
        return lookup[normalized]
    # Try partial match
    for key, player in lookup.items():
        if normalized in key or key in normalized:
            return player
    return None


def _calculate_rolling_loads(db: Session, metric: PlayerMetric, player_id: uuid.UUID, target_date: date):
    """Calculate acute (7d) and chronic (28d) loads for the metric."""
    if metric.player_load is None:
        return

    # Get historical loads
    loads_28d = (
        db.query(PlayerMetric.player_load)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date > target_date - timedelta(days=28),
            PlayerMetric.date <= target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )
    loads_7d = [l for l in loads_28d if True]  # We'd need date filtering in memory

    # Simple approach: query separately
    acute_loads = (
        db.query(PlayerMetric.player_load)
        .filter(
            PlayerMetric.player_id == player_id,
            PlayerMetric.date > target_date - timedelta(days=7),
            PlayerMetric.date <= target_date,
            PlayerMetric.player_load.isnot(None),
        )
        .all()
    )

    all_acute = [l[0] for l in acute_loads] + [metric.player_load]
    all_chronic = [l[0] for l in loads_28d] + [metric.player_load]

    metric.acute_load = sum(all_acute) / len(all_acute) if all_acute else metric.player_load
    metric.chronic_load = sum(all_chronic) / len(all_chronic) if all_chronic else metric.player_load

    if metric.chronic_load and metric.chronic_load > 0:
        metric.acwr = metric.acute_load / metric.chronic_load
    else:
        metric.acwr = 1.0


def _safe_float(val: str | None) -> float | None:
    if val is None or val.strip() == "":
        return None
    try:
        return float(val)
    except ValueError:
        return None


def _safe_int(val: str | None) -> int | None:
    if val is None or val.strip() == "":
        return None
    try:
        return int(float(val))
    except ValueError:
        return None
