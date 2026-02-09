import uuid
from datetime import date, timedelta

from loguru import logger

from app.workers.celery_app import celery_app
from app.core.database import SessionLocal
from app.models.club import Club
from app.models.player import Player
from app.models.user import User
from app.models.metric import Questionnaire
from app.services.risk_calculator import calculate_player_risk_score, save_risk_score
from app.services.email_service import send_risk_alert, send_questionnaire_reminder


@celery_app.task(name="app.workers.tasks.calculate_player_risk_score_task")
def calculate_player_risk_score_task(player_id: str, target_date: str) -> dict:
    """Calculate risk score for a single player."""
    db = SessionLocal()
    try:
        result = calculate_player_risk_score(db, uuid.UUID(player_id), date.fromisoformat(target_date))
        save_risk_score(db, uuid.UUID(player_id), date.fromisoformat(target_date), result)
        return result
    finally:
        db.close()


@celery_app.task(name="app.workers.tasks.calculate_daily_risk_scores")
def calculate_daily_risk_scores():
    """Calculate risk scores for all active players across all clubs. Runs daily at 6h."""
    db = SessionLocal()
    try:
        clubs = db.query(Club).filter(Club.subscription_status == "active").all()
        today = date.today()
        total = 0
        alerts = 0

        for club in clubs:
            players = db.query(Player).filter(
                Player.club_id == club.id, Player.is_active.is_(True)
            ).all()

            # Get staff emails for alerts
            staff = db.query(User).filter(
                User.club_id == club.id,
                User.is_active.is_(True),
                User.role.in_(["admin", "coach", "medical"]),
            ).all()
            staff_emails = [u.email for u in staff]

            for player in players:
                result = calculate_player_risk_score(db, player.id, today)
                save_risk_score(db, player.id, today, result)
                total += 1

                if result["score"] > 60 and staff_emails:
                    player_name = f"{player.first_name} {player.last_name}"
                    send_risk_alert(staff_emails, player_name, result["score"], result["recommendations"])
                    alerts += 1

        logger.info(f"Daily risk scores: {total} calculated, {alerts} alerts sent")
        return {"players_calculated": total, "alerts_sent": alerts}
    finally:
        db.close()


@celery_app.task(name="app.workers.tasks.process_csv_upload")
def process_csv_upload(task_id: str, csv_content: str, uploaded_by: str, club_id: str) -> dict:
    """Process uploaded CSV data asynchronously."""
    db = SessionLocal()
    try:
        from app.services.csv_processor import process_csv_data
        result = process_csv_data(db, csv_content, uuid.UUID(uploaded_by), uuid.UUID(club_id))

        # Trigger risk score recalculation for affected players
        today = date.today()
        players = db.query(Player).filter(
            Player.club_id == uuid.UUID(club_id), Player.is_active.is_(True)
        ).all()
        for player in players:
            rs = calculate_player_risk_score(db, player.id, today)
            save_risk_score(db, player.id, today, rs)

        return result
    finally:
        db.close()


@celery_app.task(name="app.workers.tasks.generate_weekly_report")
def generate_weekly_report(club_id: str) -> dict:
    """Generate weekly report for a single club."""
    db = SessionLocal()
    try:
        from app.services.report_generator import generate_pdf_report
        today = date.today()
        week_start = today - timedelta(days=today.weekday() + 7)  # Previous Monday
        week_end = week_start + timedelta(days=6)

        pdf_url = generate_pdf_report(db, uuid.UUID(club_id), week_start, week_end)
        return {"club_id": club_id, "pdf_url": pdf_url}
    finally:
        db.close()


@celery_app.task(name="app.workers.tasks.generate_weekly_reports_all_clubs")
def generate_weekly_reports_all_clubs():
    """Generate weekly reports for all active clubs. Runs Monday at 8h."""
    db = SessionLocal()
    try:
        clubs = db.query(Club).filter(Club.subscription_status == "active").all()
        for club in clubs:
            generate_weekly_report.delay(str(club.id))
        logger.info(f"Queued weekly reports for {len(clubs)} clubs")
        return {"clubs_queued": len(clubs)}
    finally:
        db.close()


@celery_app.task(name="app.workers.tasks.send_questionnaire_reminders")
def send_questionnaire_reminders():
    """Send reminders to players who haven't filled questionnaire today."""
    db = SessionLocal()
    try:
        today = date.today()
        clubs = db.query(Club).filter(Club.subscription_status == "active").all()
        sent = 0

        for club in clubs:
            players = db.query(Player).filter(
                Player.club_id == club.id,
                Player.is_active.is_(True),
                Player.email.isnot(None),
            ).all()

            for player in players:
                existing = db.query(Questionnaire).filter(
                    Questionnaire.player_id == player.id,
                    Questionnaire.date == today,
                ).first()

                if not existing and player.email:
                    send_questionnaire_reminder(player.email, player.first_name)
                    sent += 1

        logger.info(f"Questionnaire reminders sent: {sent}")
        return {"reminders_sent": sent}
    finally:
        db.close()
