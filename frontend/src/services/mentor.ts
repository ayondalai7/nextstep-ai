// src/services/mentor.ts
import { apiFetch } from "./api";

export interface MentorChatResponse {
  reply: string;
}

export async function askMentor(mentor: string, question: string): Promise<MentorChatResponse> {
  return apiFetch<MentorChatResponse>(`/mentor/${mentor}`, {
    method: "POST",
    body: JSON.stringify({ question }),
  });
}
