// ALL timings of the video, in SECONDS. The grid is the voice-over itself (80.04 s): every beat is anchored to the moment
// the narrator says it (word timestamps from a transcription; the anchor phrase is noted next to each scene).
// makeTimings() multiplies every value by (actualAudioSeconds / DESIGN_AUDIO), so a re-recorded take of a slightly
// different length still lines up; the end card then holds 2 s past the voice-over.
// Components never hard-code frame numbers: they read T.<scene>.<beat> (seconds) and compare with the clock.

export const FPS = 30;
export const DESIGN_AUDIO = 80.04; // the voice-over length these times were written for
export const END_HOLD = 2; // seconds the end card holds after the voice-over

const DESIGN = {
  // S1 · Hook — "Tumhara manufacturer trustworthy nahi… Kya aapne bhi ye suna hai? Ye sach nahi. Ek myth hai."
  s1: { start: 0, end: 7.1, stamp: 0.35, tilt: 2.4, myth: 2.9, magnifier: 4.5, title: 5.75 },
  // S2 · Street — "Ye kahani hai meri ek call ki."
  s2: { start: 7.1, end: 9.0, step: 7.4, nameTag: 7.6 },
  // S3 · Chemist (RCPA) — "Call se pehle main hamesha chemist se milta hoon… Milflodex aur Soha likhte hain."
  s3: {
    start: 9.0, end: 18.8,
    lines: [9.15, 10.3, 11.8, 12.8, 13.3, 16.55, 18.0],
    packs: 16.95, evidence: [17.45, 17.75],
  },
  // S4 · Waiting area (ANALYSE) — "Waiting area mein ek hi sawal tha: dono brand Sun Pharma ke… Par kyun?"
  s4: {
    start: 18.8, end: 26.25, step: 19.0,
    thought: 19.2, // bubble starts expanding (0.8 s)
    cards: [19.9, 20.2], company: 21.7, strings: [21.95, 22.4], question: 25.3,
    thoughts: [20.75, 22.75, 25.0],
  },
  // S5 · Clock time-lapse + receptionist — "Pandrah minute baad meri baari aayi"
  s5: { start: 26.25, end: 28.9, sweep: 26.25, caption: 26.45, receptionist: 27.75, line: 27.8 },
  // S6 · Pitch — "Maine Mankind ka post-surgery portfolio rakha… Lubimoist… Mahaflox-D… bojh kam"
  s6: {
    start: 28.9, end: 40.3, step: 29.0,
    lines: [29.0, 29.7, 30.4, 33.7],
    products: [34.4, 35.7], badges: [[34.75, 35.2], [36.95]], meter: 37.55,
  },
  // S7 · Objection — "Tab Doctor Sahab ne asli wajah batayi… sirf self-manufactured brand likhte hain"
  s7: {
    start: 40.3, end: 48.4, dim: 40.3, step: 40.6,
    lines: [41.2, 45.6],
    myth: 47.35, // inflates over 0.9 s ("self-manufactured")
    rahul: { surprised: 43.4, thinking: 46.4, confident: 48.0 },
  },
  // S8 · Rahul turns it around — "Maine bahas nahi ki, bas shanti se sach bataya"
  s8: { start: 48.4, end: 53.5, lines: [48.55, 51.55, 52.35] },
  // S9 · Proof (EVIDENCE) — "Sample box khola aur saboot Doctor Sahab ke saamne rakh diya… wahi manufacturer hamara"
  s9: {
    start: 53.5, end: 60.0, step: 53.7,
    open: 53.75, glow: 54.2, // the Mahaflox-D pack comes up toward the doctor
    doctor: { leanIn: 54.9, surprised: 58.7, convinced: 59.6 },
    crack: 56.3, crackEnd: 58.6, pop: 59.15,
    lines: [58.3],
  },
  // S10 · Prescription — "Doctor Sahab ne dobara dekha aur bole, post-op mein Mahaflox-D se shuru karte hain"
  s10: { start: 60.0, end: 64.6, lines: [60.15, 61.75], rx: 62.3, write: 62.9, writeEnd: 63.9, tick: 64.05 },
  // S11 · Closing — "…competitors ke banaye hue bubble… argument se nahi, saboot se phodna… 60% se zyada…"
  s11: {
    start: 64.6, end: 76.7,
    texts: [64.85, 68.55],
    pops: [66.3, 67.4, 69.9, 70.5],
    stat: 71.9, statEnd: 73.3, statText: 73.4,
  },
  // S12 · End card — "Agla myth aapki clinic mein hai. Saboot taiyaar rakho." (end replaced by audio + END_HOLD)
  s12: { start: 76.7, end: 82.04, logo: 76.8, title: 77.0, cta: 77.15, recap: 77.7 },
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
