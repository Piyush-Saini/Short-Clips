// ============================================================================================
// ALL SCENE TIMINGS FOR EPISODE 2, "BUNTY GATE KE BAHAR" (v2). Values are in SECONDS of the Ep2 voice-over.
//
// v2 is anchored to the voice-over itself, not to the brief's round numbers. Speech chunks were measured
// (silence detection) and English anchor words were located with an offline keyword spotter:
//   "block" 5.6 · "office" 10.8 · "website" 17.5 · "chat" 24.7 · "public" 29.8 · "chat…teams" 35.6–38.1
//   "microsoft" 41.8 · "data…office" 43.8–44.5 · "access denied" 47.8–48.6 · "block" 51.0
//   "office…data…office" 53.8–55.0 · "info sec" 58.2 · "trick" 62.5
// Every on-screen line starts on the speech chunk that says it.
//
// If the voice-over is replaced, every value is scaled by (new length / AUTHORED_FOR_SECONDS);
// for a re-recorded read with different pacing, re-anchor these values instead.
// ============================================================================================

export const FPS = 30;
export const AUTHORED_FOR_SECONDS = 63.25;

export const BASE2 = {
  // A · HOOK — the blocked site (speech 0.00–1.42 "Yaar, ye bhi block?!")
  hookSlam: 0.0,
  nehaBlocked: [0.05, 1.3],

  // B · PULL BACK to the building (pause 3.77–4.68)
  pullback: 3.8,
  pullbackEnd: 5.1,
  exteriorQ: 4.68,                // "Ye block kyun hai?"
  exteriorGo: 6.78,               // "Chalo bahar se dekhte hain."

  // C · PEHLE… (after the long pause 8.48–10.16)
  flashback: 9.3,
  flashbackLabel: 10.16,
  folders: [11.6, 13.7, 15.99, 17.11],   // each folder leaves on a speech chunk
  folderFlight: 1.5,
  buntyCloseUp: 19.0,
  buntyCatch: [19.13, 20.9],      // "Aaj ka catch toh zabardast hai!"

  // D · AB… (one window per beat: "chat" 24.7 … "public" 29.8)
  now: 23.5,
  nowLabel: 23.69,
  seals: [24.62, 27.97, 29.49],
  sealSeconds: 1.2,
  wideSealed: 31.0,
  emptyNet: 31.7,
  wallBang: 32.4,
  buntyAngry: [32.52, 34.4],      // "Arre! Khidki kisne band ki?!"

  // E · MS TEAMS ("chat … teams" 35.6–38.1)
  teams: 35.2,
  teamsLabel: 35.67,
  dragFile: [36.0, 36.8],
  transfer: [36.9, 38.2],
  videoCall: [38.4, 40.2],

  // F · MICROSOFT COPILOT ("microsoft" 41.8), then the dome ("data … office" 43.8)
  copilot: 40.2,
  copilotLabel: 40.41,
  prompt: [40.7, 41.9],
  summary: [42.0, 43.4],
  dome: 43.6,
  domeLabel: 43.75,

  // G · THE GATE ("access denied" 47.8)
  gate: 46.0,
  walk: [46.2, 47.5],
  denied: 47.8,

  // H · THE PEEK (speech 49.38–52.92)
  peek: 49.0,
  realising: 49.3,
  nehaRealise: [49.38, 52.6],     // "Achha… ye block mere liye nahi… Bunty ke liye hai!"

  // I · BLIND DOWN, Bunty slumps ("Office ka data, office mein hi." 53.81)
  blind: [52.92, 53.5],
  defeated: 53.55,
  tagline: 53.81,

  // J · END CARD (55.27 pause; lines on 56.12, 58.22, 61.21)
  endCard: 55.6,
  endLines: 55.7,                 // line 1 (already spoken) then line 2 on the next speech chunk
  endLine2: 56.12,
  endEmail: 58.22,
  endBunty: 61.21,
};

type Base = typeof BASE2;
export type Timings2 = { [K in keyof Base]: Base[K] extends number[] ? number[] : number };
export const scaleTimings2 = (audioSeconds: number): Timings2 & { scale: number; total: number } => {
  const k = audioSeconds / AUTHORED_FOR_SECONDS;
  const out = Object.fromEntries(Object.entries(BASE2).map(([key, v]) => [key, Array.isArray(v) ? v.map((x) => x * k) : (v as number) * k]));
  return { ...(out as Timings2), scale: k, total: audioSeconds };
};
