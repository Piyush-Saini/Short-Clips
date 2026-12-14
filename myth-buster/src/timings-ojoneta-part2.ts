// OJONETA · Part 2 — Doctor Ke Chamber Mein. Every beat in SECONDS on the Part 2 voice-over (Vivek, first person).
// The brief's grid assumed 122 s of VO; the real take is 119.66 s, and each beat sits on the narrator's words
// (anchor phrase next to each scene). Scaled automatically if the take is re-recorded.
import { scaleOj, type OjScaled } from "./timings-ojoneta-common";

export const OJ2_DESIGN_AUDIO = 119.664;

const DESIGN = {
  // S1 · Recap + walk into the clinic — "Sahi doctor kaun hai, ye to samajh aa gaya… ab Manager Sir mujhe glaucoma specialist ke clinic le gaye"
  s1: { start: 0, end: 7.0, recap: 0.15, collapse: 1.9, recapEnd: 3.1, title: 3.4, door: 4.6 },
  // S2 · THE CALL — "Wahan Manager Sir ne paanch minute maange… nayi FDC… Latanoprost aur Netarsudil… OJONETA… add ya switch"
  s2: { start: 7.0, end: 18.99, chapter: 7.1, lines: [7.15, 9.6], card: 12.0, chips: [15.86, 17.33] },
  // S3 · Doctor — "Doctor bole: doosri companies se suna hai… Sun Pharma ke samples bhi aaye the, par kabhi try nahi kiya"
  s3: { start: 18.99, end: 25.41, lines: [19.19] },
  // S4 · Same manufacturer, price — "hum aur chaar aur companies… same manufacturer… lifetime therapy… lagbhag 50% kam"
  s4: { start: 25.41, end: 38.05, lines: [25.55, 36.33], merge: 26.44, mergeEnd: 29.43, infinity: 32.0, bars: 33.31, stamp: 35.83 },
  // S5 · Doubt 1 — "phir aaya doctor ka pehla doubt: Netarsudil ke saath hyperaemia… sahi counselling… kitne saal ki nazar… har patient ke liye nahi"
  s5: { start: 38.05, end: 56.62, doubt: 38.19, lines: [39.07, 43.99], answer: 46.94, timeline: 49.79, note: 52.94 },
  // S6 · Doubt 2 — "doctor ka doosra doubt: cold chain… 100% stress-free… manufacturing site se aapke counter tak… ice-packed boxes"
  s6: { start: 56.62, end: 71.07, doubt: 56.79, lines: [57.59, 60.79], stops: [64.52, 66.25, 68.72, 69.9] },
  // S7 · Chiller box → fridge — "Doctor bole amazing, to samples meri pharmacy ke fridge mein rakhwa do… thank you Sir, chiller box"
  s7: { start: 71.07, end: 80.19, lines: [71.19, 76.17], chiller: 75.38, slide: 77.3, close: 79.2 },
  // S8 · DEBRIEF walk — "Bahar aake maine kaha… Manager Sir bole: ye kaam normally 6–7 calls mein hota hai"
  s8: { start: 80.19, end: 90.99, chapter: 80.33, lines: [80.33, 84.95] },
  // S9 · 6 steps + visits — "isliye ye chhe cheezein yaad rakho: ek… chhe… kam se kam 6–7 visits… tab jaake success milegi"
  s9: { start: 90.99, end: 114.66, card: 91.08, steps: [93.05, 95.38, 99.09, 101.95, 105.41, 107.93], tracker: 110.61, fill: 110.9, fillEnd: 113.36, trophy: 113.57 },
  // S10 · Lightbulb — "Us din samjha OJONETA ko special aur highly scientific kyun kehte hain"
  s10: { start: 114.66, end: 119.66, bulb: 114.87, clear: 115.48, lines: [114.92] },
  // S11 · End card (end replaced by audio + 4 s)
  s11: { start: 119.5, end: 123.66, logo: 119.6, title: 119.85, chips: 120.35 },
};

export type Oj2Timings = OjScaled<typeof DESIGN>;
export const makeOj2Timings = (audioSeconds: number): Oj2Timings => scaleOj(DESIGN, OJ2_DESIGN_AUDIO, audioSeconds, "s11");
