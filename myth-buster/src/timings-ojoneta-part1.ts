// OJONETA · Part 1 — Sahi Doctor Kaun? Every beat in SECONDS on the Part 1 voice-over (Manager speaking to Vivek).
// The brief's grid assumed 64 s of VO; the real take is 62.69 s, and each beat sits on the narrator's words
// (anchor phrase next to each scene). Scaled automatically if the take is re-recorded.
import { scaleOj, type OjScaled } from "./timings-ojoneta-common";

export const OJ1_DESIGN_AUDIO = 62.688;
const NEVER = 1e6;

const DESIGN = {
  // S1 · Office — "Vivek, maine notice kiya hai… tumhari OJONETA ki prescriptions kam ho gayi hain"
  s1: { start: 0, end: 5.0, chart: 0.15, walkEnd: 1.6, cloud: 1.5, calm: 3.4, lines: [0.3, 3.6], title: 2.3 },
  // S2 · Tablet turns to the map — "problem product mein nahi, tumhare doctor selection mein hai"
  s2: { start: 5.0, end: 10.2, flip: 5.3, lines: [5.4] },
  // S3 · Pins grey / specialists glow / card — "har ophthalmologist ko pitch nahi… specialist hai ya nahi… sirf specialised doctors… highly specific science-oriented"
  s3: { start: 10.2, end: 29.8, lines: [10.45], lineEnd: 19.8, greyFrom: 11.0, greyTo: 16.0, glow: 17.0, card: 20.2, badges: [23.3, 24.6] },
  // S4 · Profile ①②③ — "pehla… aggressive target IOP (yaani eye pressure kaafi neeche)… doosra… teesra… Latanoprost aur Netarsudil"
  s4: { start: 29.8, end: 45.8, card: 29.9, rows: [30.0, 34.85, 40.55], subs: [32.9, NEVER, NEVER] },
  // S5 · Profile ④⑤⑥ + stamp + visits — "chautha… follow-up strong… paanch RCPA… chhe, sabse zaroori… 6–7 visit se pehle koi conclusion mat banao"
  s5: { start: 45.8, end: 59.9, card: 45.85, rows: [45.95, 51.2, 55.25], subs: [NEVER, NEVER, NEVER], stamp: 56.0, tracker: 57.4, lines: [58.4] },
  // S6 · Corridor, clinic door — "Samjha? Chalo, ab main dikhata hoon"
  s6: { start: 59.9, end: 62.69, lines: [60.5], door: 61.8 },
  // S7 · Freeze-frame → To Be Continued (end replaced by audio + 4 s)
  s7: { start: 62.69, end: 66.69, freeze: 62.6, card: 62.75 },
};

export type Oj1Timings = OjScaled<typeof DESIGN>;
export const makeOj1Timings = (audioSeconds: number): Oj1Timings => scaleOj(DESIGN, OJ1_DESIGN_AUDIO, audioSeconds, "s7");
