import os
from functools import lru_cache
from datetime import datetime
from google.cloud import firestore

@lru_cache(maxsize=1)
def get_firestore_client():
    """Return a cached Firestore client (lazy init)."""
    return firestore.Client(project=os.getenv("VERTEX_PROJECT_ID"))

def set_user_profile(uid: str, data: dict):
    get_firestore_client().collection("users").document(uid).set(data, merge=True)

def get_user_profile(uid: str) -> dict | None:
    doc = get_firestore_client().collection("users").document(uid).get()
    return doc.to_dict() if doc.exists else None

# --- Resume Helpers ---
def save_resume(uid: str, parsed: dict):
    get_firestore_client().collection("users").document(uid).set({"resume": parsed}, merge=True)

def get_resume(uid: str) -> dict | None:
    profile = get_user_profile(uid)
    return profile.get("resume") if profile else None

def save_chat_turn(uid: str, source: str, request, response):
    ref = (
        get_firestore_client().collection("users")
        .document(uid)
        .collection("mentorChats")
        .document()
    )
    ref.set({
        "source": source,
        "request": request,
        "response": response,
        "createdAt": datetime.utcnow().isoformat(),
    })

def get_chat_history(uid: str, limit: int = 20):
    ref = (
        get_firestore_client().collection("users")
        .document(uid)
        .collection("mentorChats")
        .order_by("createdAt", direction=firestore.Query.DESCENDING)
        .limit(limit)
    )
    docs = ref.stream()
    return [doc.to_dict() for doc in docs]

def delete_resume(uid: str):
    get_firestore_client().collection("users").document(uid).update({"resume": firestore.DELETE_FIELD})
