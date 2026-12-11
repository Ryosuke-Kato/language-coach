/**
 * Z.ai (GLM) client helper.
 *
 * Z.ai exposes an OpenAI-compatible REST API, so we re-use the `openai`
 * package with a custom baseURL instead of importing @google/genai.
 *
 * API reference: https://docs.z.ai/api-reference/introduction
 */

import OpenAI from "openai";

export const ZAI_BASE_URL = "https://api.z.ai/api/paas/v4";

/** Flagship text / reasoning model — supports JSON output mode. */
export const ZAI_TEXT_MODEL = "glm-5.4";

/**
 * Multimodal model — supports inline images as `image_url` content parts.
 * GLM-5.4 and GLM-5.3-flash are the two models that accept multimodal input.
 */
export const ZAI_VISION_MODEL = "glm-5.3-flash";

/** Speech-to-text model (≤ 30 s / 25 MB audio; .wav and .mp3 preferred). */
export const ZAI_ASR_MODEL = "glm-asr-2512";

/** Text-to-speech model. */
export const ZAI_TTS_MODEL = "glm-tts";

/**
 * Default TTS voice.  Options: tongtong, chuichui, xiaochen, jam, kazi, douji, luodo.
 * All voices are multilingual and follow the language of the input text.
 */
export const ZAI_TTS_VOICE = "tongtong";

/**
 * Z.ai TTS accepts at most 1024 characters per request.
 * We stay slightly below the hard cap so multi-byte UTF-8 sequences never
 * cause off-by-one rejections.
 */
export const ZAI_TTS_MAX_CHARS = 950;

/** Returns true when demo mode is active or the secret is not configured. */
export const isZaiDemo = () =>
  process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !process.env.ZAI_API_KEY;

/** Create and return a configured OpenAI-SDK client pointed at Z.ai. */
export function createZaiClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.ZAI_API_KEY ?? "",
    baseURL: ZAI_BASE_URL,
    defaultHeaders: { "Accept-Language": "en-US,en" },
  });
}
