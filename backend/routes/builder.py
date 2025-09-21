# backend/routes/builder.py
from fastapi import APIRouter, Depends, HTTPException
from backend.utils.auth import verify_firebase_token
from backend.utils.firestore import get_resume
from backend.utils.gemini import mentor_reply

router = APIRouter(prefix="/builder", tags=["builder"])

@router.post("/paths")
def generate_paths(uid: str = Depends(verify_firebase_token)):
    print(f"[builder] generating paths for UID={uid}")

    resume = get_resume(uid) or {}
    skills = resume.get("skills_raw", [])  # ✅ FIX: read actual field
    if not skills:
        raise HTTPException(
            status_code=400,
            detail="Resume not uploaded or no skills extracted. Please upload your resume first."
        )

    skills_str = ", ".join(skills)
    prompt = f"""
    Based on these skills: {skills_str},
    generate 3 possible career paths. For each path, include:

    ### Path Title
    Why this path is suitable (1–2 lines)
    Step-by-step roadmap (5 concise steps)
    """

    try:
        answer = mentor_reply(
            "You are a career mentor. Be region-aware, concise, and inspiring.",
            [{"role": "user", "content": prompt}],
        )
    except Exception as e:
        print(f"[builder ERROR] mentor_reply failed: {e}")
        answer = "⚠️ Unable to generate career paths. Please try again."

    return {"answer": answer}
