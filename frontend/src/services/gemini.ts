// src/services/gemini.ts
import { apiFetch } from "./api";

export interface MentorChatResponse {
  reply: string;
}

export async function askGemini(question: string): Promise<MentorChatResponse> {
  return apiFetch<MentorChatResponse>("/gemini/ask", {
    method: "POST",
    body: JSON.stringify({ question }),
  });
}
