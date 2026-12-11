/**
 * Helpers for detecting and surfacing AI API quota / rate-limit errors.
 *
 * Z.ai (GLM) returns HTTP 429 when the account balance or rate limit is
 * exceeded.  The openai SDK surfaces this as `RateLimitError`.
 */

import OpenAI from "openai";

export const QUOTA_EXCEEDED_CODE = "QUOTA_EXCEEDED" as const;

export interface QuotaExceededError {
  error: string;
  code: typeof QUOTA_EXCEEDED_CODE;
}

/** Returns true when an error from the openai SDK (or legacy Gemini SDK) signals a quota / rate-limit hit. */
export function isQuotaError(err: unknown): boolean {
  if (err instanceof OpenAI.RateLimitError) return true;
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("resource_exhausted") ||
    msg.includes("resource has been exhausted") ||
    msg.includes("quota") ||
    msg.includes("rate limit") ||
    msg.includes("ratelimitexceeded") ||
    msg.includes("429")
  );
}

/** Standard response body returned by API routes when quota is exceeded. */
export const QUOTA_EXCEEDED_BODY: QuotaExceededError = {
  error:
    "You have reached the Z.ai API rate limit. Check your usage at https://open.bigmodel.cn and try again later, or top up your account balance.",
  code: QUOTA_EXCEEDED_CODE,
};
