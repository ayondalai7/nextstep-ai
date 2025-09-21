// src/services/history.ts
import { apiFetch } from "./api";

export interface ChatTurn {
  source: string;
  request: string;
  response: string;
  createdAt: string;
}

export async function fetchMentorHistory(limit = 20): Promise<ChatTurn[]> {
  return apiFetch<ChatTurn[]>(`/history/mentor?limit=${limit}`, { method: "GET" });
}
