// ============================================================================================
// ALL SCENE TIMINGS FOR "SevenVisits" (film id: sevenVisits). Values are in SECONDS.
//
// The brief was written for 60 s; the voice-over is 69.64 s, so the brief's scene times were scaled by
// 69.64 / 60 = 1.16 and each scene edge was then snapped to the nearest real pause in the voice-over:
//   intro 0–3.4 ("7 visits." "1 prescription." "Kaise?") · visit-1 4.1 · visit-2 10.9 · visit-3 17.2
//   visit-4 22.1 · visit-5 27.7 · visit-6 34.0 · visit-7 39.3 · twist 46.5 · rules 54.8 · end card 65.3
//
// Change a value, then re-render:  node tools/render.mjs sevenVisits --out out/roots-seven-visits.mp4 --poster-frame 1260
// Replace the voice-over: drop it at public/voiceover-seven-visits.wav (or .mp3), run  node tools/prepare.mjs ,
// and every value below is scaled by (new length / AUTHORED_FOR_SECONDS) automatically.
// ============================================================================================
import { VO_SECONDS } from "./canvas-core/sevenVisitsVoice";

export const FPS = 30;
/** the voice-over length these values were written for */
export const AUTHORED_FOR_SECONDS = 69.64;
/** the end card holds this long after the voice-over ends (not scaled) */
export const END_CARD_TAIL_SECONDS = 0.36;

const RAW = {
  // SCENE 1 — INTRO (black)
  introRoll: [0.2, 1.6] as number[],            // VisitCounter rolls 1 -> 7
  introWords: [0.35, 1.75, 3.1] as number[],     // "7 visits." / "1 prescription." / "Kaise?"

  // SCENE 2 — VISIT 1/7
  visit1: 4.1,
  v1RahulTalk: [4.85, 7.75] as number[],
  v1DoctorNahi: [8.5, 10.0] as number[],          // "Nahi, main Ketorol likhta hoon."
  v1Stamp: 9.75,                                  // NAHI

  // SCENE 3 — VISIT 2/7
  visit2: 10.85,
  v2RahulAsk: [11.05, 14.6] as number[],          // "Sir, extraction ke baad ... kya hoti hai?"
  v2DoctorAnswer: [15.25, 16.3] as number[],      // "Raat ko dard."
  v2Mood: 15.25,                                   // 🤔
  v2Card: 14.7,                                    // "Pitch nahi, sawaal poochha"

  // SCENE 4 — VISIT 3/7
  visit3: 17.2,
  v3Chart: 17.6,                                   // dosing chart appears; rows every 0.45 s
  v3DoctorHmm: [20.57, 21.6] as number[],          // "Hmm, dosing clear hai."
  v3Card: 19.45,                                   // "Doctor ki problem ka solution laya"

  // SCENE 5 — VISIT 4/7
  visit4: 22.1,
  v4TabletDrop: 22.7,
  v4Dissolve: [23.0, 25.1] as number[],            // tablet fizzes away; timer counts 0 -> 28 s and stops
  v4Mood: 25.15,                                   // 🙂
  v4Stamp: 25.3,                                   // DEKHTE HAIN
  v4Card: 25.4,                                    // "Proof dikhaya, sirf bola nahi"

  // SCENE 6 — VISIT 5/7 (waiting room)
  visit5: 27.7,
  v5Handover: [29.3, 30.3] as number[],            // note travels from Rahul to the assistant
  v5WalkOut: [30.6, 32.6] as number[],
  v5Card: 31.3,                                    // "Doctor ke time ki izzat ki"

  // SCENE 7 — VISIT 6/7
  visit6: 34.0,
  v6RahulRecall: [34.25, 36.9] as number[],        // "Sir, aapne pichhli baar poochha tha… yeh raha jawab."
  v6DoctorAchha: [37.56, 38.9] as number[],        // "Achha, tumhe yaad tha?"
  v6Card: 36.6,                                    // "Pichhli baat yaad rakhi"

  // SCENE 8 — VISIT 7/7
  visit7: 39.3,
  v7Mood: 39.5,                                    // 😊
  v7Stamp: 40.97,                                  // LIKH DIYA (+ confetti)
  v7DoctorLikh: [43.55, 45.6] as number[],         // "Likh diya. Agli baar aur batana."

  // SCENE 9 — TWIST (split screen)
  twist: 46.5,
  twMontage: [46.9, 51.4] as number[],             // second MR: VISIT 1..7, same bubble each time
  twReceptionist: [51.8, 53.4] as number[],        // "Doctor sahab ne mana kiya hai."
  twMarks: 53.0,                                   // red ❌ / green ✅
  twCaption: 52.3,                                 // "Same visits. Alag result."

  // SCENE 10 — RULES
  rules: 54.8,
  ruleTimes: [56.53, 58.25, 59.92] as number[],
  ruleTypeSeconds: 1.1,
  rulesFinalLine: 62.0,                            // "Persistence = Value, pichhe padna nahi"

  // SCENE 11 — END CARD
  endCard: 65.25,
};

// -------- scaling to the actual voice-over (do not edit below) --------
export const SCALE = VO_SECONDS / AUTHORED_FOR_SECONDS;
type Raw = typeof RAW;
const scaleAll = (o: Raw): Raw => Object.fromEntries(Object.entries(o).map(([k, v]) =>
  [k, Array.isArray(v) ? v.map((x) => x * SCALE) : typeof v === "number" && !k.endsWith("Seconds") ? v * SCALE : v])) as Raw;
export const T = scaleAll(RAW);
export const DURATION_SECONDS = VO_SECONDS + END_CARD_TAIL_SECONDS;
export const DURATION_FRAMES = Math.round(DURATION_SECONDS * FPS);
