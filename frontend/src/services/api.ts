// src/services/api.ts
import { auth } from "./firebase";

/**
 * Resolve API base with strong sanitization and fallbacks.
 * Priority:
 *   1) VITE_API_BASE_URL (sanitized)
 *   2) "/api" to use Firebase Hosting rewrite (no CORS headaches)
 *   3) "http://127.0.0.1:8000/api" for local dev
 */
function resolveApiBase(): string {
  let raw = (import.meta.env as Record<string, unknown>)["VITE_API_BASE_URL"] as string | undefined;

  // If someone accidentally put "VITE_API_BASE_URL=..." inside the value, strip it.
  if (raw && raw.includes("VITE_API_BASE_URL=")) {
    const idx = raw.indexOf("VITE_API_BASE_URL=");
    raw = raw.slice(idx + "VITE_API_BASE_URL=".length);
  }

  // Trim quotes & whitespace just in case
  raw = raw?.trim().replace(/^["']|["']$/g, "");

  // Choose base
  let base = raw || "/api"; // prefer Hosting rewrite to Cloud Run
  if (import.meta.env.MODE === "development" && !raw) {
    base = "http://127.0.0.1:8000/api";
  }

  // Normalize trailing slashes
  return base.replace(/\/+$/, "");
}

const API_BASE = resolveApiBase();
console.log("[api] API_BASE =", API_BASE);

export async function apiFetch<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

  // Always attach a fresh ID token (if logged in)
  const token = await auth.currentUser?.getIdToken();

  // DEBUG (keep for now)
  console.log("FETCH URL:", url);
  console.log("Auth token being sent:", token ? token.substring(0, 12) + "…" : "NO TOKEN");

  const headers: Record<string, string> = { ...(options.headers as Record<string, string> | undefined) };

  // Don’t set Content-Type for FormData (browser will set correct boundary)
  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] ?? "application/json";
  }
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    ...options,
    headers,
    cache: "no-store",     // avoid disk cache weirdness on POST/redirect
    redirect: "follow",    // follow 301/307 if FastAPI normalizes slashes
  });

  // If proxy/hosting returned HTML, fail loudly with a good message
  const ct = res.headers.get("content-type") || "";
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    console.error("[apiFetch] ERROR", res.status, msg);
    throw new Error(`API error ${res.status}: ${msg || res.statusText}`);
  }
  if (ct.includes("text/html")) {
    const html = await res.text().catch(() => "");
    throw new Error(
      `Received HTML instead of JSON. Likely hitting Hosting fallback page. URL=${url}\nFirst 120 chars: ${html.slice(0, 120)}`
    );
  }

  return (await res.json()) as T;
}
