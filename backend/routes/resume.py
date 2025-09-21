# backend/routes/resume.py
from fastapi import APIRouter, File, UploadFile, Depends, HTTPException
import json, re

# ✅ Use absolute imports (safe for Cloud Run)
from backend.utils.auth import verify_firebase_token
from backend.utils.document_ai import parse_resume
from backend.utils.firestore import (
    get_firestore_client,
    save_resume,
    delete_resume,
    get_resume,
)
from backend.utils.bigquery import log_skills
from backend.utils.gemini import mentor_reply

router = APIRouter(prefix="/resume", tags=["resume"])


@router.get("/resume")
def read_resume():
    db = get_firestore_client()   # only initializes client once
    docs = [doc.to_dict() for doc in db.collection("resumes").stream()]
    return docs


def _flatten_categories(data) -> list[str]:
    """Flatten nested lists/dicts of categories into a simple string list."""
    if isinstance(data, list):
        return [str(x).strip() for x in data if x]
    if isinstance(data, dict):
        flat = []
        for v in data.values():
            flat.extend(_flatten_categories(v))
        return flat
    return [str(data).strip()]


@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    uid: str = Depends(verify_firebase_token)
):
    print(f"[resume] /analyze for uid={uid}")

    # Validate file type
    if not file.content_type or "pdf" not in file.content_type:
        raise HTTPException(status_code=400, detail="Only PDF resumes are supported")

    content = await file.read()

    # Step 1: parse raw text/skills from Document AI
    doc_result = parse_resume(content, mime_type=file.content_type)
    raw_text = doc_result.get("raw_excerpt", "")

    # Step 2: categorize skills via Gemini
    prompt = f"""
    You are an AI career assistant.
    Extract the candidate's skills from this resume text and categorize them into JSON:
    {{ "core": [], "adjacent": [], "gaps": [] }}
    Resume text:
    {raw_text}
    Return ONLY JSON.
    """
    gemini_output = mentor_reply(
        "You are a structured extractor. Return strictly JSON with keys: core, adjacent, gaps.",
        [{"role": "user", "content": prompt}],
    )

    categorized = {"core": [], "adjacent": [], "gaps": []}
    try:
        parsed_json = None
        if isinstance(gemini_output, str):
            cleaned = re.sub(r"^```(?:json)?|```$", "", gemini_output.strip(), flags=re.M).strip()
            parsed_json = json.loads(cleaned)
        elif isinstance(gemini_output, dict):
            parsed_json = gemini_output

        if parsed_json:
            categorized = {
                "core": _flatten_categories(parsed_json.get("core", [])),
                "adjacent": _flatten_categories(parsed_json.get("adjacent", [])),
                "gaps": _flatten_categories(parsed_json.get("gaps", [])),
            }
    except Exception as e:
        print(f"[WARN] Gemini parse failed; using empty categories. Error: {e}")

    # Step 3: persist in Firestore
    result = {
        "name": doc_result.get("name"),
        "email": doc_result.get("email"),
        "phone": doc_result.get("phone"),
        "skills_raw": doc_result.get("skills_raw", []),
        "skills_categorized": categorized,
        "raw_excerpt": raw_text,
    }
    save_resume(uid, result)
    print(f"[resume] saved resume for uid={uid}")

    # Step 4: log raw skills to BigQuery (optional)
    try:
        if result["skills_raw"]:
            log_skills(uid, result["skills_raw"])
    except Exception as e:
        print(f"[WARN] BigQuery logging failed: {e}")

    return result


@router.get("/get")
def get_resume_data(uid: str = Depends(verify_firebase_token)):
    """Fetch current saved resume for this user."""
    resume = get_resume(uid)
    return resume or {}


@router.delete("/offload")
def offload_resume(uid: str = Depends(verify_firebase_token)):
    """Delete the saved resume for this user."""
    print(f"[resume] /offload for uid={uid}")
    delete_resume(uid)
    return {"status": "ok", "message": "Resume offloaded"}
