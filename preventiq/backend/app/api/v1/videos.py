from fastapi import APIRouter

router = APIRouter(prefix="/videos", tags=["videos"])


@router.get("/")
def list_videos():
    """Placeholder for future video analysis feature."""
    return {"message": "Coming soon"}
