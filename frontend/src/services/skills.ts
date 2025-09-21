// src/services/skills.ts
import { apiFetch } from "./api";

export interface SkillsResponse {
  categories: {
    core: string[];
    adjacent: string[];
    gaps: string[];
  };
}

export async function fetchSkillsCategorized(): Promise<SkillsResponse> {
  return await apiFetch<SkillsResponse>("/skills/get", { method: "GET" });
}
