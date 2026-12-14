// OJONETA — Success Ka Formula: every scene and beat in SECONDS. The grid is the voice-over itself (172.92 s): each beat
// is anchored to the moment the narrator says it (word timestamps from a transcription; anchor phrase next to each scene).
// makeOjTimings() scales everything by (actualAudioSeconds / DESIGN_AUDIO) so a re-recorded take still lines up; the end
// card holds 4 s past the voice-over. Components never hard-code frame numbers.

export const OJ_FPS = 30;
export const OJ_DESIGN_AUDIO = 172.92;
export const OJ_END_HOLD = 4;

const DESIGN = {
  // S1 · Evening outside clinic — "OJONETA success hi nahi mil rahi thi… Vivek upset mat ho… regular product nahi hai"
  s1: { start: 0, end: 9.5, lines: [0.25, 5.0], hand: 4.4, title: 6.9 },
  // S2 · Chai tapri — "Ye ek highly specific science-oriented product hai… isliye pehle sahi doctor chuno"
  s2: { start: 9.5, end: 18.9, chapter: 9.7, lines: [9.75, 15.2], pack: 10.0, badges: [10.5, 12.1], funnel: 13.3, funnelFade: 14.6, funnelGlow: 16.6 },
  // S3 · Profile 1–3 — "Pehla… aggressive target IOP… doosra glaucoma specialists… third… Latanoprost aur Netarsudil"
  s3: { start: 18.9, end: 38.0, card: 19.0, rows: [19.1, 24.8, 31.3], subs: [22.2, 28.2, 34.5] },
  // S4 · Profile 4–6 — "fourth… follow-ups strong… paanchva RCPA data… aur chhatha, sabse zaroori… phir Sir bole: chalo"
  s4: { start: 38.0, end: 56.0, card: 38.05, rows: [38.2, 43.5, 48.5], subs: [41.5, 45.0, 50.2], stamp: 49.05, tracker: 51.0, lines: [52.1, 54.5] },
  // S5 · Clinic, THE CALL — "Glaucoma specialist ke clinic mein Manager Sir ne paanch minute maange… nayi FDC… OJONETA… add ya switch"
  s5: { start: 56.0, end: 70.6, chapter: 56.2, lines: [56.3, 60.5], card: 62.5, chips: [67.4, 68.9] },
  // S6 · Sun Pharma box — "Doctor bole: doosri companies se suna hai… par kabhi try nahi kiya"
  s6: { start: 70.6, end: 77.3, point: 70.8, lines: [70.8] },
  // S7 · Same manufacturer, price — "hum aur chaar aur companies… same manufacturer… lifetime therapy… ~50% kam"
  s7: { start: 77.3, end: 90.3, lines: [77.45, 88.6], merge: 78.4, mergeEnd: 81.6, infinity: 84.3, bars: 85.6, stamp: 88.1 },
  // S8 · Doubt 1 — "pehla doubt: Netarsudil ke saath hyperaemia… sahi counselling… kitne saal ki nazar… har patient ke liye nahi"
  s8: { start: 90.3, end: 109.75, doubt: 90.45, lines: [91.4, 96.7], answer: 99.6, timeline: 102.4, note: 105.5 },
  // S9 · Doubt 2 — "doosra doubt: cold chain… 100% stress-free… manufacturing site se aapke counter tak… ice-packed boxes"
  s9: { start: 109.75, end: 125.1, doubt: 109.9, lines: [110.6, 113.4], stops: [117.2, 119.3, 122.3, 123.7] },
  // S10 · Chiller box → fridge — "Doctor bole amazing, do samples meri pharmacy ke fridge mein rakhwa do"
  s10: { start: 125.1, end: 133.85, lines: [125.2, 129.4], chiller: 128.6, slide: 130.4, close: 132.6 },
  // S11 · Debrief walk — "Bahar aake maine kaha… Manager Sir bole: ye kaam normally 6–7 calls mein hota hai"
  s11: { start: 133.85, end: 144.4, chapter: 134.0, lines: [134.0, 138.4] },
  // S12 · 6 steps + visits — "isliye ye chhe cheezein yaad rakho: ek… chhe… kam se kam 6–7 visits… tab jaake success"
  s12: { start: 144.4, end: 168.2, card: 144.5, steps: [146.7, 148.45, 151.9, 154.55, 157.5, 159.9], tracker: 162.6, fill: 163.0, fillEnd: 166.4, trophy: 166.7 },
  // S13 · Lightbulb — "Us din samjha OJONETA ko special aur highly scientific kyun kehte hain"
  s13: { start: 168.2, end: 172.92, bulb: 168.45, clear: 169.0, lines: [168.5] },
  // S14 · End card (end replaced by audio + OJ_END_HOLD)
  s14: { start: 172.75, end: 176.92, logo: 172.85, title: 173.1, chips: 173.6 },
};

type Scaled<T> = T extends number ? number : T extends readonly (infer U)[] ? Scaled<U>[] : { [K in keyof T]: Scaled<T[K]> };
export type OjTimings = Scaled<typeof DESIGN> & { k: number; audio: number; total: number };
export type OjSceneKey = keyof typeof DESIGN;

const scale = (v: unknown, k: number): unknown =>
  typeof v === "number" ? v * k
    : Array.isArray(v) ? v.map((x) => scale(x, k))
      : Object.fromEntries(Object.entries(v as object).map(([key, x]) => [key, scale(x, k)]));

export const makeOjTimings = (audioSeconds: number): OjTimings => {
  const k = audioSeconds / OJ_DESIGN_AUDIO;
  const T = scale(DESIGN, k) as OjTimings;
  T.k = k;
  T.audio = audioSeconds;
  T.total = audioSeconds + OJ_END_HOLD;
  T.s14.end = T.total;
  return T;
};
