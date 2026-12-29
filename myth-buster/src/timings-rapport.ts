// "Rapport Builds Recognition" timing sheet (seconds on the voice-over clock).
// Scene starts = first word of each VO cue, from a word-level transcription of each VO
// (faster-whisper, run offline; @remotion/install-whisper-cpp needs a download host this machine can't reach).
// Everything is plain numbers so it can be nudged by hand.
export type Lang = "hi" | "en";
export type SceneKey = "s1" | "s2" | "s3" | "s4" | "s5" | "s6" | "s7";
export type Timing = {
  scenes: Record<SceneKey, number>; // start of each scene
  voEnd: number;                    // last word ends
  beats: {
    s1: { tear: number; split: number; line1: number; line2: number };
    s2: { b: [number, number, number][]; cards: number; stamp: number; clockFast: number; leave: number; recall: number };
    s3: { whip: number; text: number; door: number };
    s4: { b: [number, number, number][]; confetti: number; polaroids: number; chair: number };
    s5: { slide: number };
    s6: { l: [number, number, number] };
    s7: { hand: number; check: number; text: number; end: number };
  };
};
// b = [appear, typing ends, disappear]
export const TIMINGS: Record<Lang, Timing> = {
  hi: {
    scenes: { s1: 0, s2: 5.0, s3: 19.3, s4: 23.18, s5: 36.24, s6: 43.18, s7: 58.16 },
    voEnd: 61.68,
    beats: {
      s1: { tear: 1.45, split: 2.5, line1: 1.75, line2: 3.85 },
      s2: { b: [[5.6, 8.2, 9.3], [9.4, 10.1, 11.2], [15.3, 16.0, 16.9], [16.95, 17.3, 18.4]], cards: 11.6, stamp: 9.2, clockFast: 12.9, leave: 15.9, recall: 17.6 },
      s3: { whip: 19.3, text: 20.25, door: 22.4 },
      s4: { b: [[23.45, 26.15, 26.5], [26.55, 27.9, 28.55], [28.6, 30.3, 30.95], [31.0, 32.35, 32.65], [32.7, 34.3, 34.4], [34.45, 35.6, 36.3]], confetti: 26.15, polaroids: 35.0, chair: 35.7 },
      s5: { slide: 39.2 },
      s6: { l: [43.9, 48.2, 54.5] },
      s7: { hand: 58.3, check: 59.6, text: 59.0, end: 61.75 },
    },
  },
  // English VO not received yet (the "English" upload is the Hindi file). Placeholder = Hindi timings until it arrives.
  en: {
    scenes: { s1: 0, s2: 5.0, s3: 19.3, s4: 23.18, s5: 36.24, s6: 43.18, s7: 58.16 },
    voEnd: 61.68,
    beats: {
      s1: { tear: 1.45, split: 2.5, line1: 1.75, line2: 3.85 },
      s2: { b: [[5.6, 8.2, 9.3], [9.4, 10.1, 11.2], [15.3, 16.0, 16.9], [16.95, 17.3, 18.4]], cards: 11.6, stamp: 9.2, clockFast: 12.9, leave: 15.9, recall: 17.6 },
      s3: { whip: 19.3, text: 20.25, door: 22.4 },
      s4: { b: [[23.45, 26.15, 26.5], [26.55, 27.9, 28.55], [28.6, 30.3, 30.95], [31.0, 32.35, 32.65], [32.7, 34.3, 34.4], [34.45, 35.6, 36.3]], confetti: 26.15, polaroids: 35.0, chair: 35.7 },
      s5: { slide: 39.2 },
      s6: { l: [43.9, 48.2, 54.5] },
      s7: { hand: 58.3, check: 59.6, text: 59.0, end: 61.75 },
    },
  },
};
export const END_HOLD = 3;
