from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Literal
from backend.utils.calendar_service import insert_event, insert_plan_30, generate_plan_ics
from backend.utils.auth import verify_firebase_token

router = APIRouter(prefix="/calendar", tags=["calendar"])

# ----------------- Single Event -----------------
class EventIn(BaseModel):
    title: str = Field(..., min_length=3)
    start: str  # ISO datetime with tz recommended
    end: Optional[str] = None
    description: Optional[str] = None
    calendar_id: Optional[str] = None
    user_access_token: Optional[str] = None  # if MODE=oauth

@router.post("/insert")
async def insert_calendar_event(body: EventIn, uid: str = Depends(verify_firebase_token)):
    try:
        data = insert_event(
            title=body.title,
            start=body.start,
            end=body.end,
            description=body.description,
            calendar_id=body.calendar_id,
            user_access_token=body.user_access_token,
        )
        return {"success": True, "event": data}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ----------------- 30-Day Plan -----------------
class PlanIn(BaseModel):
    title: str = Field(..., min_length=3)
    steps: List[str] = Field(..., min_length=1)
    start_date: str = Field(..., description="YYYY-MM-DD")
    region: Literal["IN","US","EU"] = "IN"
    slot_time: str = "09:00"         # HH:MM local time
    minutes_per_step: int = 60
    spacing_days: Optional[int] = None
    calendar_id: Optional[str] = None
    user_access_token: Optional[str] = None
    download_ics: bool = False       # NEW: fallback flag

    @field_validator("start_date")
    @classmethod
    def _check_date(cls, v: str):
        try:
            datetime.strptime(v, "%Y-%m-%d")
        except Exception:
            raise ValueError("start_date must be YYYY-MM-DD")
        return v

@router.post("/plan30")
async def plan_30_days(body: PlanIn, uid: str = Depends(verify_firebase_token)):
    try:
        # Fallback: generate ICS if requested or no OAuth token
        if body.download_ics or not body.user_access_token:
            ics_text = generate_plan_ics(
                title=body.title,
                steps=body.steps,
                start_date=body.start_date,
                slot_time=body.slot_time,
                minutes_per_step=body.minutes_per_step,
                spacing_days=body.spacing_days,
            )
            return Response(
                content=ics_text,
                media_type="text/calendar",
                headers={"Content-Disposition": 'attachment; filename="plan.ics"'}
            )

        # Normal OAuth/service insert
        events = insert_plan_30(
            title=body.title,
            steps=body.steps,
            start_date=body.start_date,
            region=body.region,
            slot_time=body.slot_time,
            minutes_per_step=body.minutes_per_step,
            spacing_days=body.spacing_days,
            calendar_id=body.calendar_id,
            user_access_token=body.user_access_token,
        )
        return {"success": True, "count": len(events), "events": events}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
