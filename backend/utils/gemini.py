import os
import requests

def mentor_reply(system_prompt: str, messages: list[dict]) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return "Gemini API key missing."

    url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent"
    headers = {"Content-Type": "application/json"}
    params = {"key": api_key}

    body = {
        "contents": [
            {"role": "user", "parts": [{"text": system_prompt}]},
            *[{"role": m["role"], "parts": [{"text": m["content"]}]} for m in messages]
        ]
    }

    try:
        resp = requests.post(url, headers=headers, params=params, json=body, timeout=30)
        data = resp.json()
        return data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
    except Exception as e:
        return f"Gemini call failed: {e}"
