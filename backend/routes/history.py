from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from backend.utils.auth import verify_firebase_token
from backend.utils.firestore import get_chat_history

router = APIRouter(prefix="/history", tags=["history"])

@router.get("/mentor", response_model=List[Dict[str, Any]])
def mentor_history(uid: str = Depends(verify_firebase_token), limit: int = 20):
    return get_chat_history(uid, limit=limit)
