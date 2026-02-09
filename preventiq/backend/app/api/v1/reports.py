import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user, require_role
from app.models.user import User
from app.models.report import Report
from app.schemas.report import ReportResponse

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/", response_model=list[ReportResponse])
def get_reports(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    week_start: date | None = None,
    limit: int = Query(default=20, le=50),
):
    query = db.query(Report).filter(Report.club_id == current_user.club_id)
    if week_start:
        query = query.filter(Report.week_start == week_start)
    reports = query.order_by(Report.created_at.desc()).limit(limit).all()
    return reports


@router.get("/{report_id}/pdf")
def download_report_pdf(
    report_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    report = db.query(Report).filter(
        Report.id == report_id,
        Report.club_id == current_user.club_id,
    ).first()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Rapport introuvable")
    if not report.pdf_url:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="PDF non disponible")
    return RedirectResponse(url=report.pdf_url)


@router.post("/generate", status_code=status.HTTP_202_ACCEPTED)
def generate_report(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "coach")),
):
    try:
        from app.workers.tasks import generate_weekly_report
        generate_weekly_report.delay(str(current_user.club_id))
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Service de génération indisponible",
        )
    return {"message": "Génération du rapport lancée"}
