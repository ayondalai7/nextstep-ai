from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from backend.utils.translate_service import translate_text

router = APIRouter(prefix="/translate", tags=["translate"])

class TranslateIn(BaseModel):
    text: str
    target: str = "en"

@router.post("")
async def translate_endpoint(body: TranslateIn):
    try:
        translated = translate_text(body.text, body.target)
        return {"success": True, "translated": translated}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
