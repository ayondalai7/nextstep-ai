// src/services/resume.ts
import { apiFetch } from "./api";

export interface ParsedResume {
  name?: string;
  email?: string;
  phone?: string;
  skills?: string[];
  skills_raw?: string[];
  skills_categorized?: {
    core: string[];
    adjacent: string[];
    gaps: string[];
  };
  raw_excerpt?: string;
}

export async function analyzeResume(file: File): Promise<ParsedResume> {
  const formData = new FormData();
  formData.append("file", file);

  return apiFetch<ParsedResume>("/resume/analyze", {
    method: "POST",
    body: formData,
  });
}

export async function handleOffload(): Promise<{ status: string; message: string }> {
  return apiFetch<{ status: string; message: string }>("/resume/offload", { method: "DELETE" });
}

export async function fetchResume(): Promise<ParsedResume | null> {
  return apiFetch<ParsedResume | null>("/resume/get", { method: "GET" });
}
