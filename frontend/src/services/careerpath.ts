// src/services/careerpath.ts
import { apiFetch } from "./api";

export interface ParsedPath {
  title: string;
  why: string;
  steps: string[];
}

export function parseCareerPaths(raw: string): ParsedPath[] {
  try {
    const json = JSON.parse(raw);
    if (Array.isArray(json)) return json;
    return [];
  } catch {
    return [];
  }
}

export async function fetchCareerPaths(): Promise<{ answer: string }> {
  return apiFetch<{ answer: string }>("/builder/paths", { method: "POST" });
}
