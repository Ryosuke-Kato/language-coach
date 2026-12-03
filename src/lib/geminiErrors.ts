/**
 * Helpers for detecting and surfacing Gemini API quota / rate-limit errors.
 *
 * Gemini returns HTTP 429 with messages containing "RESOURCE_EXHAUSTED",
 * "quota", or "rate limit" when the free-tier limit is reached.
 */

export const QUOTA_EXCEEDED_CODE = "QUOTA_EXCEEDED" as const;

export interface QuotaExceededError {
  error: string;
  code: typeof QUOTA_EXCEEDED_CODE;
}

/** Returns true when an error from the @google/genai SDK signals a quota hit. */
export function isQuotaError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("resource_exhausted") ||
    msg.includes("resource has been exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("rateLimitExceeded") ||
    msg.includes("429")
  );
}

/** Standard response body returned by API routes when quota is exceeded. */
export const QUOTA_EXCEEDED_BODY: QuotaExceededError = {
  error:
    "You have reached the Gemini API free-tier limit. Check your usage at https://aistudio.google.com and try again later, or upgrade your plan.",
  code: QUOTA_EXCEEDED_CODE,
};
