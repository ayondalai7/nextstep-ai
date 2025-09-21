from fastapi import APIRouter, Depends
from backend.utils.auth import verify_firebase_token
from backend.utils.bigquery import top_skill_gaps

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/skill-gaps")
def skill_gaps(uid: str = Depends(verify_firebase_token)):
    return {"gaps": top_skill_gaps()}
