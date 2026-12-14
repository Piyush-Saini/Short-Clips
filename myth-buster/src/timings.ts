// ALL timings of the video, in SECONDS on the 84 s design grid of the brief.
// makeTimings() multiplies every value by (actualAudioSeconds / 84); the end card then holds 2 s past the voice-over.
// Components never hard-code frame numbers: they read T.<scene>.<beat> (seconds) and compare with the clock.

export const FPS = 30;
export const DESIGN_AUDIO = 84; // the voice-over length these times were written for
export const END_HOLD = 2; // seconds the end card holds after the voice-over

const DESIGN = {
  // S1 · Hook — dark cabin, NO stamp, tilt up to the myth bubble, magnifier + title
  s1: { start: 0, end: 6, stamp: 0.5, tilt: 1.3, myth: 2.0, magnifier: 3.0, title: 3.5 },
  // S2 · Street — Rahul walks to the chemist
  s2: { start: 6, end: 9, step: 6.3, nameTag: 6.6 },
  // S3 · Chemist (RCPA) — one start time per line in episode.chemist.lines
  s3: {
    start: 9, end: 19,
    lines: [9.25, 10.25, 11.75, 12.85, 13.45, 16.6, 18.0],
    packs: 17.15, evidence: [17.65, 17.95],
  },
  // S4 · Waiting area (ANALYSE) — thought bubble + clue board
  s4: {
    start: 19, end: 28, step: 19.3,
    thought: 19.8, // bubble starts expanding (0.8 s)
    cards: [20.6, 20.95], company: 21.35, strings: [21.7, 22.3], question: 26.3,
    thoughts: [22.7, 24.4, 25.8],
  },
  // S5 · Clock time-lapse + receptionist
  s5: { start: 28, end: 31, sweep: 28.25, caption: 28.6, receptionist: 29.85, line: 30.0 },
  // S6 · Pitch
  s6: {
    start: 31, end: 42, step: 31.3,
    lines: [31.5, 32.5, 33.6, 37.6],
    products: [38.3, 39.6], badges: [[38.9, 39.3], [40.15]], meter: 40.6,
  },
  // S7 · Objection — dim, sting, myth bubble inflates
  s7: {
    start: 42, end: 51, dim: 42.0, step: 42.4,
    lines: [42.9, 46.6],
    myth: 49.0, // inflates over 0.9 s
    rahul: { surprised: 44.0, thinking: 47.6, confident: 50.2 },
  },
  // S8 · Rahul turns it around
  s8: { start: 51, end: 56, lines: [51.2, 54.3, 55.1] },
  // S9 · Proof (EVIDENCE) — box opens toward the doctor; myth cracks, pops
  s9: {
    start: 56, end: 63, step: 56.2,
    open: 56.6, glow: 57.0,
    doctor: { leanIn: 57.6, surprised: 60.0, convinced: 61.0 },
    crack: 58.2, crackEnd: 60.2, pop: 60.4,
    lines: [61.4],
  },
  // S10 · Prescription
  s10: { start: 63, end: 69, lines: [63.3, 64.8], rx: 65.6, write: 66.2, writeEnd: 67.6, tick: 67.8 },
  // S11 · Closing — myth pops, lesson, stat
  s11: {
    start: 69, end: 81,
    texts: [69.4, 72.6],
    pops: [70.6, 71.6, 73.8, 74.8],
    stat: 76.0, statEnd: 77.6, statText: 77.4,
  },
  // S12 · End card (its end is replaced by audio + END_HOLD)
  s12: { start: 81, end: 86, logo: 81.1, title: 81.4, recap: 81.8, cta: 82.8 },
};

type Scaled<T> = T extends number ? number : T extends readonly (infer U)[] ? Scaled<U>[] : { [K in keyof T]: Scaled<T[K]> };
export type Timings = Scaled<typeof DESIGN> & { k: number; audio: number; total: number };
export type SceneKey = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7" | "s8" | "s9" | "s10" | "s11" | "s12";
export const SCENES: SceneKey[] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"];

const scale = (v: unknown, k: number): unknown =>
  typeof v === "number" ? v * k
    : Array.isArray(v) ? v.map((x) => scale(x, k))
      : Object.fromEntries(Object.entries(v as object).map(([key, x]) => [key, scale(x, k)]));

export const makeTimings = (audioSeconds: number): Timings => {
  const k = audioSeconds / DESIGN_AUDIO;
  const T = scale(DESIGN, k) as Timings;
  T.k = k;
  T.audio = audioSeconds;
  T.total = audioSeconds + END_HOLD;
  T.s12.end = T.total;
  return T;
};

/** A cut-down timeline for the test pass: Scenes 1–4 only. */
export const testDuration = (T: Timings) => T.s4.end;
