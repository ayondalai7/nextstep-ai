def translate_text(text: str, target_language: str = "en") -> str:
    # Stubbed version for demo (no API call, no billing)
    if target_language == "en":
        return text
    return f"[{target_language} translation of]: {text}"
