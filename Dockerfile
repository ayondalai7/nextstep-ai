FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 1) Install deps first for better layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 2) Copy app
COPY . .

# 3) Make sure /app (which contains "backend/") is importable
ENV PYTHONPATH=/app

# Cloud Run will set $PORT. Default to 8080 for local runs.
ENV PORT=8080
EXPOSE 8080

# Robust: run from repo root, import backend.main:app;
# if your backend is a package (backend/__init__.py) this works.
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
