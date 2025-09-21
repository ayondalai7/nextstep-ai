from googleapiclient.discovery import build
from functools import lru_cache
import os

@lru_cache(maxsize=1)
def get_calendar_client(user_access_token=None):
    if user_access_token:
        # OAuth flow if user token is provided
        return build("calendar", "v3", credentials=user_access_token)
    else:
        # Service account (ADC on Cloud Run)
        return build("calendar", "v3")

def insert_event(title, start, end=None, description=None, calendar_id=None, user_access_token=None):
    service = get_calendar_client(user_access_token)
    event = {
        "summary": title,
        "description": description,
        "start": {"dateTime": start},
        "end": {"dateTime": end or start},
    }
    return service.events().insert(calendarId=calendar_id or "primary", body=event).execute()

def insert_plan_30(title, steps, start_date, region, slot_time, minutes_per_step, spacing_days, calendar_id=None, user_access_token=None):
    service = get_calendar_client(user_access_token)
    events = []
    # ... build recurring events logic here ...
    return events

def generate_plan_ics(title, steps, start_date, slot_time, minutes_per_step, spacing_days):
    # fallback ICS generator
    lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NextStepAI//EN"]
    # ... build .ics text ...
    lines.append("END:VCALENDAR")
    return "\n".join(lines)
