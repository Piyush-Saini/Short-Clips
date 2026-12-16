// ALL timings of the video, in SECONDS. The grid is the voice-over itself (75.86 s): every beat is anchored to the moment
// the narrator says it (word timestamps from a transcription; the anchor phrase is noted next to each scene).
// makeTimings() multiplies every value by (actualAudioSeconds / DESIGN_AUDIO), so a re-recorded take of a slightly
// different length still lines up; the end card then holds 3.5 s past the voice-over.
// Components never hard-code frame numbers: they read T.<scene>.<beat> (seconds) and compare with the clock.

export const FPS = 30;
export const DESIGN_AUDIO = 75.864; // the voice-over length these times were written for
export const END_HOLD = 3.5; // seconds the end card holds after the voice-over

const DESIGN = {
  // S1 · Hook — "Tumhara manufacturer trustworthy nahi… Kya aapne bhi ye suna hai? Ye sach nahi. Ek myth hai."
  s1: { start: 0, end: 6.72, stamp: 0.39, tilt: 2.65, myth: 3.18, magnifier: 4.84, title: 5.75 },
  // S2 · Street — "Ye kahani hai meri ek call ki."
  s2: { start: 6.72, end: 9.2, step: 7, nameTag: 7.27 },
  // S3 · Chemist (RCPA) — "Call se pehle main hamesha chemist se milta hoon… Milflodex aur Soha likhte hain."
  s3: {
    start: 9.2, end: 19.67,
    lines: [9.41, 10.72, 12.23, 13.19, 13.6, 17.12, 18.76],
    packs: 17.57, evidence: [18.14, 18.48],
  },
  // S4 · Waiting area (ANALYSE) — "Waiting area mein ek hi sawal tha: dono brand Sun Pharma ke… Par kyun?"
  s4: {
    start: 19.67, end: 27.54, step: 19.89,
    thought: 20.09, // bubble starts expanding (0.8 s)
    cards: [20.82, 21.13], company: 22.68, strings: [22.94, 23.41], question: 26.48,
    thoughts: [21.7, 23.77, 26.14],
  },
  // S5 · Clock time-lapse + receptionist — "Pandrah minute baad meri baari aayi"
  s5: { start: 27.54, end: 30.06, sweep: 27.54, caption: 27.74, receptionist: 28.91, line: 28.95 },
  // S6 · Pitch — "Maine Mankind ka post-surgery portfolio rakha… Lubimoist… Mahaflox-D… bojh kam"
  s6: {
    start: 30.06, end: 42.38, step: 30.16,
    lines: [30.16, 30.89, 31.62, 35.34],
    products: [36.17, 37.41], badges: [[36.6, 37.11], [38.13]], meter: 38.52,
  },
  // S7 · Objection — "Tab Doctor Sahab ne asli wajah batayi… sirf self-manufactured brand likhte hain"
  s7: {
    start: 42.38, end: 51.45, dim: 42.38, step: 42.72,
    lines: [43.37, 48.26],
    myth: 50.25, // inflates over 0.9 s ("self-manufactured")
    rahul: { surprised: 45.77, thinking: 49.17, confident: 50.99 },
  },
  // S8 · Rahul turns it around — "Maine bahas nahi ki, bas shanti se sach bataya"
  s8: { start: 51.45, end: 56.24, lines: [51.62, 54.39, 55.01] },
  // S9 · Proof (EVIDENCE) — "Sample box khola aur saboot Doctor Sahab ke saamne rakh diya… wahi manufacturer hamara"
  s9: {
    start: 56.24, end: 63.67, step: 56.42,
    open: 56.47, glow: 56.88, // the Mahaflox-D pack comes up toward the doctor
    doctor: { leanIn: 57.53, surprised: 62.14, convinced: 63.2 },
    crack: 58.86, crackEnd: 62.02, pop: 62.67,
    lines: [61.66],
  },
  // S10 · Prescription — "Doctor Sahab ne dobara dekha aur bole, post-op mein Mahaflox-D se shuru karte hain"
  s10: { start: 63.67, end: 68.49, lines: [63.82, 65.33], rx: 65.94, write: 66.6, writeEnd: 67.71, tick: 67.88 },
  // S11 · Closing — "Aaj bahut myths competitors ke banaye hue bubble hote hain. Unhe argument se nahi, logic se tackle karna padta hai."
  s11: { start: 68.49, end: 75.7, texts: [68.76, 72.61], pops: [70.27, 71.41, 73.88, 74.45] },
  // S12 · End card, no voice-over (end replaced by audio + END_HOLD)
  s12: { start: 75.7, end: 79.36, logo: 75.8, title: 76.05, recap: 76.6 },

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
