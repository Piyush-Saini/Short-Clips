// Shared scaler for the OJONETA timing files. Each part writes its beats in SECONDS anchored to its own voice-over
// (word timestamps from a transcription). If a re-recorded take has a different length, every beat is scaled by
// actual / design so it still lines up. The end card holds OJ_END_HOLD seconds past the voice-over.
export const OJ_FPS = 30;
export const OJ_END_HOLD = 4;

type Scaled<T> = T extends number ? number : T extends readonly (infer U)[] ? Scaled<U>[] : { [K in keyof T]: Scaled<T[K]> };
export type OjScaled<D> = Scaled<D> & { k: number; audio: number; total: number };

const scale = (v: unknown, k: number): unknown =>
  typeof v === "number" ? v * k
    : Array.isArray(v) ? v.map((x) => scale(x, k))
      : Object.fromEntries(Object.entries(v as object).map(([key, x]) => [key, scale(x, k)]));

/** scale a design grid to the measured audio; `last` is the key of the final (end-card / to-be-continued) scene */
export const scaleOj = <D extends Record<string, { start: number; end: number }>>(design: D, designAudio: number, audioSeconds: number, last: keyof D): OjScaled<D> => {
  const k = audioSeconds / designAudio;
  const T = scale(design, k) as OjScaled<D>;
  T.k = k;
  T.audio = audioSeconds;
  T.total = audioSeconds + OJ_END_HOLD;
  (T as unknown as Record<string, { end: number }>)[last as string].end = T.total;
  return T;
};
