# backend/utils/auth.py
import firebase_admin
from firebase_admin import auth as admin_auth
from fastapi import Header, HTTPException, Depends
from typing import Optional

# Initialize Firebase once
if not firebase_admin._apps:
    firebase_admin.initialize_app()

def get_bearer_token(authorization: Optional[str] = Header(None)) -> str:
    """
    Extracts Bearer token from the Authorization header.
    """
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Please sign in first (missing or invalid Authorization header). Expected: 'Bearer <token>'"
        )
    return authorization.split(" ", 1)[1].strip()

def verify_firebase_token(token: str = Depends(get_bearer_token)) -> str:
    """
    Verifies Firebase ID token and returns the UID.
    """
    try:
        decoded = admin_auth.verify_id_token(token)
        return decoded["uid"]   # ✅ return only uid
    except Exception as e:
        raise HTTPException(
            status_code=401,
            detail=f"Invalid or expired Firebase token: {str(e)}"
        )
