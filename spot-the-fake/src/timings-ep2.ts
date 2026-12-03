// ============================================================================================
// ALL SCENE TIMINGS FOR EPISODE 2, "BUNTY GATE KE BAHAR". Seconds on the brief's 58-second design grid.
// At render time every value is multiplied by (episode audio length / DESIGN_SECONDS).
//
// Episode 2's voice-over is 63.25 s (scale 1.0905). The scene edges were nudged from the brief's round numbers
// so that, once scaled, each lands inside a real pause of that voice-over:
//   4.0->4.36  8.0->8.72  17.35->18.92  24.0->26.17  31.0->33.81  36.7->40.02  43.65->47.60  48.92->53.35
// ============================================================================================

export const FPS = 30;
export const DESIGN_SECONDS = 58;

export const BASE2 = {
  // 1 OFFICE — the blocked site
  office: 0,
  click: 1.25,                     // Neha clicks; the blocked screen pops up
  frustrated: 1.55,
  nehaBlocked: [1.8, 3.2],         // "Yaar, ye bhi block?!"

  // 2 PULL BACK to the building at night
  pullback: 4.0,
  pullbackEnd: 5.6,
  exteriorLine: [5.3, 7.8],        // centre text

  // 3 FLASHBACK "PEHLE…"
  flashback: 8.0,
  folders: [8.9, 10.7, 12.5, 14.3],  // each folder leaves its window
  folderFlight: 1.5,               // seconds from window to net
  counterSteps: [12, 29, 47],      // shown on the LeakCounter (values live in ep2.json)
  buntyCatch: [15.1, 16.9],        // "Aaj ka catch toh zabardast hai!"

  // 4 NOW "AB…"
  now: 17.35,
  seals: [17.9, 19.4, 20.9],       // BrickSeal per window
  sealSeconds: 1.25,
  emptyNet: 22.2,
  wallBang: 22.6,
  buntyAngry: [22.7, 23.8],        // "Arre! Khidki kisne band ki?!"

  // 5 INSIDE: MS Teams
  cutaway: 24.0,
  teamsPanel: 24.6,
  dragFile: [25.2, 26.1],
  transfer: [26.2, 27.6],
  videoCall: [27.9, 30.7],

  // 6 Microsoft Copilot + the shield dome
  copilot: 31.0,
  prompt: [31.5, 32.7],            // "Is report ka summary bana do."
  summary: [32.9, 34.4],
  dome: 34.6,

  // 7 BUNTY AT THE GATE, then peeking
  gate: 36.7,
  walk: [36.8, 37.9],
  denied: 38.0,
  peek: 39.4,                      // cut inside: Bunty's eyes above the window ledge
  realising: 40.1,
  nehaRealise: [40.5, 43.2],       // "Achha… ye block mere liye nahi… Bunty ke liye hai!"

  // 8 BLIND DOWN, Bunty defeated
  blind: [43.8, 44.6],
  backToTeams: 44.8,
  defeated: 45.6,
  buntyDefeated: [46.1, 48.4],     // "Ye Mankind wale har raasta band kar rahe hain…"

  // 9 END CARD
  endCard: 48.92,
  endLines: 49.3,
  endEmail: 50.7,
  endBunty: 51.6,
};

type Base = typeof BASE2;
export type Timings2 = { [K in keyof Base]: Base[K] extends number[] ? number[] : number };
/** counterSteps are values, not times, and pass through unscaled */
export const scaleTimings2 = (audioSeconds: number): Timings2 & { scale: number; total: number } => {
  const k = audioSeconds / DESIGN_SECONDS;
  const out = Object.fromEntries(Object.entries(BASE2).map(([key, v]) => [key, key === "counterSteps" ? v : Array.isArray(v) ? v.map((x) => x * k) : (v as number) * k]));
  return { ...(out as Timings2), scale: k, total: audioSeconds };
};
