// src/services/translate.ts
import { apiFetch } from "./api";

export async function translateAdvice(
  text: string,
  target: string
): Promise<{ success: boolean; data: { translated: string } }> {
  return apiFetch<{ success: boolean; data: { translated: string } }>("/translate", {
    method: "POST",
    body: JSON.stringify({ text, target }),
  });
}
