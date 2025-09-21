import os
from functools import lru_cache
from google.cloud import aiplatform
import vertexai
from vertexai.generative_models import GenerativeModel

@lru_cache(maxsize=1)
def get_vertex_ai():
    aiplatform.init(project=os.getenv("VERTEX_PROJECT_ID"))
    return aiplatform

def mentor_reply(system_prompt: str, messages: list[dict]) -> str:
    project = (
        os.getenv("VERTEX_PROJECT_ID")
        or os.getenv("DOCUMENT_AI_PROJECT_ID")
        or os.getenv("GOOGLE_CLOUD_PROJECT")
    )
    location = os.getenv("VERTEX_LOCATION", "us-central1")

    if not project:
        return "Vertex AI is not fully configured. Please use Gemini for now."

    try:
        vertexai.init(project=project, location=location)
        model_name = os.getenv("VERTEX_MODEL", "gemini-2.0-flash-lite")
        model = GenerativeModel(model_name)

        prompt = system_prompt + "\n\n" + "\n".join(
            [m["content"] for m in messages if m.get("role") == "user"]
        )

        resp = model.generate_content(prompt)
        return getattr(resp, "text", None) or str(resp)

    except Exception as e:
        return f"Vertex AI call failed: {e}. Try Gemini."
