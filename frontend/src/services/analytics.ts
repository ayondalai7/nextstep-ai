// src/services/analytics.ts
import { apiFetch } from "./api";

export interface SkillGap {
  skill: string;
  count: number;
}

export async function fetchSkillGaps(): Promise<SkillGap[]> {
  return apiFetch<SkillGap[]>("/analytics/gaps", { method: "GET" });
}
