from celery import Celery
from celery.schedules import crontab

from app.core.config import get_settings

settings = get_settings()

celery_app = Celery(
    "preventiq",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.workers.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Europe/Paris",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
)

celery_app.conf.beat_schedule = {
    "calculate-risk-scores-daily": {
        "task": "app.workers.tasks.calculate_daily_risk_scores",
        "schedule": crontab(hour=6, minute=0),
    },
    "generate-weekly-reports": {
        "task": "app.workers.tasks.generate_weekly_reports_all_clubs",
        "schedule": crontab(day_of_week=1, hour=8, minute=0),
    },
    "reminder-questionnaire-morning": {
        "task": "app.workers.tasks.send_questionnaire_reminders",
        "schedule": crontab(hour=8, minute=0),
    },
    "reminder-questionnaire-midmorning": {
        "task": "app.workers.tasks.send_questionnaire_reminders",
        "schedule": crontab(hour=10, minute=0),
    },
}
