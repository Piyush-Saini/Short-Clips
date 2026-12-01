// ============================================================================================
// ALL SCENE TIMINGS FOR "roots-wrong-vs-right" LIVE HERE. Values are in SECONDS.
//
// They were set against the attached voice-over (57.04 s), snapped to its measured pauses:
//   hook 0.1–3.2 · question 3.5–7.8 · wrong way 8.4–23.5 · call ends 24.1–28.4 · right way 29.0–44.6
//   (parts at 29.0 / 34.6 / 41.1) · doctor yes 45.0–49.4 · rules 50.1–55.1 · tagline to 57.0
//
// Change a value, then re-render:  node tools/render.mjs roots --out out/roots-wrong-vs-right.mp4
// Replace the voice-over: drop it at public/voiceover.wav (or .mp3), run  node tools/bake-vo.mjs ,
// and every value below is scaled by (new length / AUTHORED_FOR_SECONDS) automatically.
// ============================================================================================
import { VO_SECONDS } from "./canvas-core/rootsVoice";

export const FPS = 30;
/** the voice-over length these values were written for */
export const AUTHORED_FOR_SECONDS = 57.04;
/** the end card holds this long after the voice-over ends (not scaled) */
export const END_CARD_TAIL_SECONDS = 2.96;

const RAW = {
  // SCENE 1 — HOOK
  hookStart: 0.0,
  hookLineDrawEnd: 0.8,          // the white centre line finishes drawing
  hookTintEnd: 1.4,              // red / green tints fully in
  hookWords1: [0.15, 0.45, 0.95, 1.2] as number[],   // "Ek" "sawaal." "Do" "jawab."
  hookLine2From: 1.9, hookLine2To: 3.0,              // "Prescription sirf ek ko milega." word by word

  // SCENE 2 — THE QUESTION
  question: 3.4,
  bannerIn: 3.5,
  doctorAsk: [3.6, 7.6] as number[],                 // doctor bubble types the question (from, to)

  // SCENE 3 — WRONG WAY
  wrong: 8.1,
  wrongIngredients: [8.6, 10.2, 11.9, 13.5, 15.0, 16.4, 18.3, 20.0, 21.5] as number[], // each word group starts
  wrongTypeCharsPerSec: 26,       // fast, rushed typing
  doctorImpatient: 12.5,          // frown starts
  doctorWatch: [14.6, 17.4] as number[],             // glances at watch (from, to)
  doctorLooksAtChair: [19.0, 21.6] as number[],
  meterDrain: [8.6, 23.5] as number[],               // 100% -> 10%
  wrongCaption: 17.0,             // "Ingredients ki list ≠ answer"

  // SCENE 4 — CALL ENDS
  callEnds: 23.8,
  meterEmpty: 24.3,               // 10% -> 0% then flashes red twice
  rahulBubbleShrink: [23.9, 24.4] as number[],
  doctorNext: [24.1, 25.6] as number[],              // "Table par rakh do. Next."
  leftDesaturate: [26.0, 28.7] as number[],

  // SCENE 5 — RIGHT WAY
  right: 28.75,
  rightPart1: [29.04, 33.9] as number[],             // "...Thermokind-F nerve ko shaant karta hai..."
  rightPart2: [34.6, 40.2] as number[],              // "...Thermokind-Advance tubules ko seal karta hai..."
  rightPart3: [41.06, 43.3] as number[],             // "Agle paanch mareezon par try karenge, sir?"
  toothNerve: [29.04, 34.45] as number[],            // tooth animation (a) Nerve calm
  toothSeal: [34.45, 40.8] as number[],              // tooth animation (b) Tubule seal

  // SCENE 6 — DOCTOR SAYS YES
  yes: 44.8,
  doctorYes: [45.0, 47.6] as number[],               // "Ye saaf samajh aaya. Try karta hoon."

  // SCENE 7 — THREE RULES
  rules: 49.7,
  ruleTimes: [50.1, 51.6, 53.1] as number[],
  ruleTypeSeconds: 1.0,

  // SCENE 8 — END CARD
  endCard: 55.25,
};

// -------- scaling to the actual voice-over (do not edit below) --------
export const SCALE = VO_SECONDS / AUTHORED_FOR_SECONDS;
type Raw = typeof RAW;
const scaleAll = (o: Raw): Raw => Object.fromEntries(Object.entries(o).map(([k, v]) =>
  [k, Array.isArray(v) ? v.map((x) => x * SCALE) : typeof v === "number" && !k.endsWith("PerSec") && !k.endsWith("Seconds") ? v * SCALE : v])) as Raw;
export const T = scaleAll(RAW);
export const DURATION_SECONDS = VO_SECONDS + END_CARD_TAIL_SECONDS;
export const DURATION_FRAMES = Math.round(DURATION_SECONDS * FPS);
