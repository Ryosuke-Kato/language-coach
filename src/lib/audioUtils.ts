/**
 * Client-side audio utilities.
 *
 * Import ONLY from "use client" components — these functions use the Web Audio
 * API which is not available in Node / server-side rendering.
 *
 * Problem solved here
 * -------------------
 * The browser's MediaRecorder produces webm/opus (Chrome) or mp4/aac (Safari).
 * Z.ai's GLM-ASR-2512 transcription endpoint only accepts .wav and .mp3, and
 * has a hard limit of ≤ 30 seconds per request.
 *
 * Solution
 * --------
 * 1. Decode any browser blob with AudioContext.decodeAudioData() → AudioBuffer.
 * 2. Split the buffer into chunks of at most `maxSecs` seconds (default 28 s,
 *    staying safely below the 30-second limit).
 * 3. Encode each chunk as a standard 16-bit mono PCM WAV blob.
 *
 * The caller uploads every WAV blob to the transcription endpoint in sequence
 * and concatenates the resulting transcript strings.
 */

/** Encode an AudioBuffer as 16-bit mono PCM WAV. */
function encodeWav(buffer: AudioBuffer): ArrayBuffer {
  const sr = buffer.sampleRate;
  const n = buffer.length;

  // Mix all channels down to mono.
  const mono = new Float32Array(n);
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < n; i++) mono[i] += ch[i];
  }
  if (buffer.numberOfChannels > 1) {
    const inv = 1 / buffer.numberOfChannels;
    for (let i = 0; i < n; i++) mono[i] *= inv;
  }

  const dataBytes = n * 2; // 16-bit = 2 bytes per sample
  const ab = new ArrayBuffer(44 + dataBytes);
  const v = new DataView(ab);
  const str = (o: number, s: string) =>
    [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));

  // RIFF header
  str(0, "RIFF");
  v.setUint32(4, 36 + dataBytes, true);
  str(8, "WAVE");

  // fmt chunk (16-byte PCM)
  str(12, "fmt ");
  v.setUint32(16, 16, true);       // subchunk1 size
  v.setUint16(20, 1, true);        // PCM format
  v.setUint16(22, 1, true);        // mono
  v.setUint32(24, sr, true);       // sample rate
  v.setUint32(28, sr * 2, true);   // byte rate
  v.setUint16(32, 2, true);        // block align
  v.setUint16(34, 16, true);       // bits per sample

  // data chunk
  str(36, "data");
  v.setUint32(40, dataBytes, true);

  // Write 16-bit signed PCM samples
  let off = 44;
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, mono[i]));
    v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    off += 2;
  }

  return ab;
}

/**
 * Decode any browser-recorded audio blob and return one or more WAV blobs,
 * each at most `maxSecs` seconds long.
 *
 * @param blob     - Raw audio blob from MediaRecorder (webm, mp4, ogg, etc.)
 * @param maxSecs  - Maximum duration per WAV chunk in seconds (default 28)
 * @returns        - Array of WAV blobs ready to upload to the ASR endpoint.
 *                   Returns [] when the blob is empty (silent / no audio).
 */
export async function blobToWavChunks(blob: Blob, maxSecs = 28): Promise<Blob[]> {
  if (blob.size === 0) return [];

  // .slice(0) creates an owned copy — decodeAudioData detaches the ArrayBuffer
  const raw = (await blob.arrayBuffer()).slice(0);

  const ctx = new AudioContext();
  let decoded: AudioBuffer;
  try {
    decoded = await ctx.decodeAudioData(raw);
  } finally {
    // Don't await; we don't need the context any more and closing is async.
    void ctx.close().catch(() => {});
  }

  const sr = decoded.sampleRate;
  const chunkLen = Math.floor(maxSecs * sr);
  const total = decoded.length;

  if (total === 0) return [];

  // Create chunks using a fresh context (the original was closed above).
  const encCtx = new AudioContext({ sampleRate: sr });
  const chunks: Blob[] = [];

  try {
    for (let start = 0; start < total; start += chunkLen) {
      const end = Math.min(start + chunkLen, total);
      const cb = encCtx.createBuffer(decoded.numberOfChannels, end - start, sr);
      for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
        cb.copyToChannel(
          decoded.getChannelData(ch).slice(start, end),
          ch
        );
      }
      chunks.push(new Blob([encodeWav(cb)], { type: "audio/wav" }));
    }
  } finally {
    void encCtx.close().catch(() => {});
  }

  return chunks;
}

/**
 * Returns the first MediaRecorder MIME type the current browser supports.
 * Falls back to "" (browser default) when none of the candidates match.
 */
export function getSupportedAudioMimeType(): string {
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  return candidates.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}
