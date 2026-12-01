// ============================================================================================
// ALL SCENE TIMINGS FOR "SPOT THE FAKE". Values are in SECONDS on the 55-second design grid of the brief.
// At render time every value is multiplied by (episode audio length / DESIGN_SECONDS), so a longer or
// shorter voice-over stretches or squeezes the whole episode proportionally.
//
// Episode 1's voice-over is 81.6 s (scale 1.4836). The scene edges below were nudged from the brief's
// round numbers so that, once scaled, each one lands inside a real pause of that voice-over.
// ============================================================================================

export const FPS = 30;
export const DESIGN_SECONDS = 55;

export const BASE = {
  // 1 COLD OPEN
  coldOpen: 0,
  coldOpenLine: 0.9,              // centre line over the divider fades in

  // 2 THE ATTACK
  attack: 4.04,
  buntyTyping: [4.15, 6.6],       // fast typing
  attackBubble: [4.4, 6.3],       // "Chal Monday hai…"
  enterSlam: 6.75,
  flyingEmail: [6.95, 8.0],       // arc from Bunty's monitor into the office laptop
  pingA: 8.25,
  pingB: 8.75,

  // 3 THE TEMPTATION
  temptation: 10.04,
  temptBubble: [10.9, 13.3],      // "Haan… haan… click kar…"
  cursorDrift: [10.5, 15.7],      // the cursor creeps toward A's button

  // 4 FREEZE
  freeze: 15.91,
  ruko: 16.15,
  countdown: [17.1, 21.2],        // 5 -> 1

  // 5 NIGHTMARE
  nightmare: 21.43,
  montage: [21.55, 28.9],         // six equal cuts

  // 6 REWIND
  rewind: 28.98,
  rewindSnap: 30.35,              // tape stops, the office snaps back clean
  rewindText: 30.45,

  // 7 SPOTTING THE CLUES
  clues: 31.54,
  clueTimes: [32.0, 35.35, 38.7, 42.05],
  clueSeconds: 3.3,
  clue3Hover: [0.6, 1.6],         // inside clue 3: cursor travels onto the button, then the tooltip shows

  // 8 REPORT
  report: 45.5,
  forwardClick: 45.85,
  composeOpen: 46.05,
  typeTo: [46.2, 46.85],
  sendClick: 46.98,
  toast: 47.08,
  den: 47.6,                      // cut to Bunty's den
  blocked: 47.7,
  throwHeadphones: 48.2,
  buntyFinal: [47.95, 49.25],     // "Ye Mankind wale bahut smart ho gaye hain…"

  // 9 CHAI BEAT
  sip: 49.41,

  // 10 END CARD
  endCard: 50.35,
  endLine1: 50.65,
  endEmail: 51.1,
  endBunty: 51.8,
};

export type Timings = { [K in keyof typeof BASE]: (typeof BASE)[K] extends number[] ? number[] : number };

/** every timing scaled to the episode's audio length (seconds) */
export const scaleTimings = (audioSeconds: number): Timings & { scale: number; total: number } => {
  const k = audioSeconds / DESIGN_SECONDS;
  const out = Object.fromEntries(Object.entries(BASE).map(([key, v]) => [key, Array.isArray(v) ? v.map((x) => x * k) : v * k]));
  return { ...(out as Timings), scale: k, total: audioSeconds };
};
