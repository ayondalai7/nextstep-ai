# backend/main.py
import os
import pathlib
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Safe dotenv: only load if file exists (prevents surprises in Cloud Run)
from dotenv import load_dotenv
BASE_DIR = pathlib.Path(__file__).parent
env_path = BASE_DIR / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://nextstep-ai.web.app", "https://nextstep-ai.firebaseapp.com","https://nextstep-ai-8373a.web.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "ok", "message": "NextStep-AI backend running"}


from backend.routes import (
    calendar,
    translate,
    resume,
    mentor,
    builder,
    skills,
    history,
    analytics,
)

# Prefix /api for all
app.include_router(calendar.router,  prefix="/api")
app.include_router(translate.router, prefix="/api")
app.include_router(resume.router,    prefix="/api")
app.include_router(mentor.router,    prefix="/api")
app.include_router(builder.router,   prefix="/api")
app.include_router(skills.router,    prefix="/api")
app.include_router(history.router,   prefix="/api")
app.include_router(analytics.router, prefix="/api")
