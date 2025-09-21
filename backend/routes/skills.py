# backend/routes/skills.py
from fastapi import APIRouter, Depends
from backend.utils.auth import verify_firebase_token
from backend.utils.firestore import get_resume

router = APIRouter(prefix="/skills", tags=["skills"])


@router.post("/categorize")
def get_categorized_skills(uid: str = Depends(verify_firebase_token)):
    """Return Gemini-categorized skills (core/adjacent/gaps)."""
    resume = get_resume(uid)
    if not resume:
        return {"categories": {"core": [], "adjacent": [], "gaps": []}}

    categories = resume.get("skills_categorized", {})
    return {"categories": categories or {"core": [], "adjacent": [], "gaps": []}}
