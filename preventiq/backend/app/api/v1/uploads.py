import csv
import io
import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.api.deps import get_current_user, require_role
from app.models.user import User

router = APIRouter(prefix="/uploads", tags=["uploads"])

# In-memory task status tracking (in production, use Redis)
_task_statuses: dict[str, dict] = {}

REQUIRED_COLUMNS = {"date", "player_name", "distance", "player_load"}


@router.post("/csv")
def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("admin", "coach")),
):
    if not file.filename or not file.filename.endswith(".csv"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Le fichier doit être un CSV",
        )

    content = file.file.read().decode("utf-8")
    reader = csv.DictReader(io.StringIO(content))

    if not reader.fieldnames:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Fichier CSV vide ou mal formaté",
        )

    # Validate required columns
    columns = set(reader.fieldnames)
    missing = REQUIRED_COLUMNS - columns
    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Colonnes manquantes: {', '.join(missing)}",
        )

    # Generate task ID and process asynchronously
    task_id = str(uuid.uuid4())

    try:
        from app.workers.tasks import process_csv_upload
        process_csv_upload.delay(task_id, content, str(current_user.id), str(current_user.club_id))
    except Exception:
        # Fallback: process synchronously if Celery not available
        _task_statuses[task_id] = {"status": "processing"}
        try:
            from app.services.csv_processor import process_csv_data
            result = process_csv_data(db, content, current_user.id, current_user.club_id)
            _task_statuses[task_id] = {"status": "completed", **result}
        except Exception as e:
            _task_statuses[task_id] = {"status": "failed", "error": str(e)}

    return {"task_id": task_id, "status": "processing"}


@router.get("/{task_id}/status")
def get_upload_status(task_id: str):
    # Check Celery task first
    try:
        from app.workers.celery_app import celery_app
        result = celery_app.AsyncResult(task_id)
        if result.state == "SUCCESS":
            return {"status": "completed", **result.result}
        elif result.state == "FAILURE":
            return {"status": "failed", "error": str(result.result)}
        elif result.state == "PENDING":
            # Check in-memory fallback
            if task_id in _task_statuses:
                return _task_statuses[task_id]
            return {"status": "processing"}
        return {"status": result.state.lower()}
    except Exception:
        if task_id in _task_statuses:
            return _task_statuses[task_id]
        return {"status": "unknown"}
