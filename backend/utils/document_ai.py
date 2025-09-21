import os
from functools import lru_cache
from google.cloud import documentai

@lru_cache(maxsize=1)
def get_docai_client():
    return documentai.DocumentProcessorServiceClient()

def parse_resume(content: bytes, mime_type: str):
    """Parse resume PDF using Document AI Resume Parser."""
    project = os.getenv("DOCUMENT_AI_PROJECT_ID") or os.getenv("VERTEX_PROJECT_ID")
    location = os.getenv("DOCUMENT_AI_LOCATION", "us")
    processor_id = os.getenv("DOCUMENT_AI_PROCESSOR_ID")

    if not (project and processor_id):
        return {
            "raw_excerpt": "",
            "skills_raw": [],
            "skills_categorized": {"core": [], "adjacent": [], "gaps": []},
            "name": None,
            "email": None,
            "phone": None,
        }

    name = f"projects/{project}/locations/{location}/processors/{processor_id}"
    client = get_docai_client()

    request = {
        "name": name,
        "raw_document": {"content": content, "mime_type": mime_type},
    }

    result = client.process_document(request=request).document
    text = result.text or ""

    # Initialize
    name_val = email_val = phone_val = None
    skills = []

    # Extract entities
    for ent in result.entities:
        etype = ent.type_.lower()
        val = ent.mention_text.strip() if ent.mention_text else None

        if not val:
            continue

        if etype in ["person_name", "name"]:
            name_val = val
        elif etype == "email":
            email_val = val
        elif etype == "phone_number":
            phone_val = val
        elif etype == "skill":
            skills.append(val)

    return {
        "raw_excerpt": text[:1000],
        "skills_raw": skills,
        "skills_categorized": {
            "core": skills[:3],        # naive split, improve later
            "adjacent": skills[3:6],
            "gaps": [],
        },
        "name": name_val,
        "email": email_val,
        "phone": phone_val,
    }
