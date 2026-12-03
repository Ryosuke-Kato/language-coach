export { cn } from "cn";

/**
 * Parse a fetch Response as JSON safely.
 * Returns null when the body is not valid JSON (e.g. an HTML error page).
 */
export async function safeJson<T = Record<string, unknown>>(res: Response): Promise<T | null> {
  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("application/json") && !ct.includes("text/json")) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Fetch with an AbortController timeout (ms). Throws on timeout.
 */
export async function fetchWithTimeout(
  input: RequestInfo,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}
