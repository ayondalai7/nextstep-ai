# backend/routes/mentor.py
from fastapi import APIRouter, Depends, HTTPException
from backend.utils.auth import verify_firebase_token
from backend.utils.gemini import mentor_reply as gemini_reply
from backend.utils.vertex import mentor_reply as vertex_reply
from backend.utils.firestore import get_resume  # 🔑 new

router = APIRouter(prefix="/mentor", tags=["mentor"])

@router.post("/{model}")
def chat_mentor(model: str, body: dict, uid: str = Depends(verify_firebase_token)):
    messages = body.get("messages")
    if not messages or not isinstance(messages, list):
        raise HTTPException(status_code=400, detail="Missing messages")

    # 🔑 Fetch resume context from Firestore
    resume = get_resume(uid)
    resume_context = ""
    if resume:
        resume_context = (
            f"\n\nCandidate Profile:\n"
            f"- Name: {resume.get('name')}\n"
            f"- Email: {resume.get('email')}\n"
            f"- Phone: {resume.get('phone')}\n"
            f"- Skills (raw): {', '.join(resume.get('skills_raw', []))}\n"
            f"- Skills (categorized): {resume.get('skills_categorized')}\n"
            f"- Resume excerpt: {resume.get('raw_excerpt', '')[:500]}...\n"
        )

    # Base system prompt
    system_prompt = (
        "You are an AI career mentor. Be concise, clear, and helpful.\n"
        "Always ground your advice in the candidate's profile when available."
        + resume_context  # attach resume data here
    )

    # Route to Gemini or Vertex
    if model == "gemini":
        answer = gemini_reply(system_prompt, messages)
    elif model == "vertex":
        answer = vertex_reply(system_prompt, messages)
    else:
        raise HTTPException(status_code=400, detail="Unknown mentor model")

    return {"reply": answer}
