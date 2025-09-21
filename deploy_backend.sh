#!/bin/bash
set -e

PROJECT_ID="nextstep-ai-8373a"
SERVICE_NAME="nextstep-backend"
REGION="us-central1"

echo "🔨 Building Docker image for $SERVICE_NAME..."
gcloud builds submit \
  --tag gcr.io/$PROJECT_ID/$SERVICE_NAME .

echo "🚀 Deploying $SERVICE_NAME to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image gcr.io/$PROJECT_ID/$SERVICE_NAME:latest \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated

echo "✅ Deployment complete!"
echo "🌐 Service URL:"
gcloud run services describe $SERVICE_NAME \
  --region $REGION \
  --format 'value(status.url)'
