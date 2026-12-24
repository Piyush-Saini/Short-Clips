// Roots Mankind "Same Training" (Moxiforce-CV) regional versions: background bed under the narration.
// Composed note by note for this film and rendered offline with the anidoodle music engine in ../reel
// (no samples, no third-party recordings, nothing to license). Render (seconds = film length):
//   cd ../reel && node tools/music.mjs render ../myth-buster/music/roots-same-training-theme.ts#rootsSameTrainingTheme ../myth-buster/public/regional/music-ta.mp3 --fit --seconds 86.9
// Starts light and curious, dips for Aman's missed chance, opens up for Ravi and the closing line.
import type { Material } from "../../reel/src/canvas-core/music/compose";

export const rootsSameTrainingTheme = (): Material => ({
  style: "lofiElectronic", title: "Roots Mankind — Same Training bed", seed: 7351, mood: "hopeful",
  bpm: 92, key: "D", mode: "major", meter: "4/4",
  moodControls: { energy: 0.4, warmth: 0.66, brightness: 0.46, tension: 0.24, space: 0.5 },
  swing: 0.52, dyn: [0.55, 0.63], tail: 3,
  chords: {
    Dmaj9: { voicing: "[E3 F#3 A3 C#4]", bass: "D2:1.5 D2:.5 r:1 A2:1" },
    Bm9: { voicing: "[D3 F#3 A3 C#4]", bass: "B1:1.5 B1:.5 r:1 F#2:1" },
    Gmaj9: { voicing: "[D3 F#3 A3 B3]", bass: "G1:1.5 G1:.5 r:1 D2:1" },
    A9sus4: { voicing: "[D3 E3 G3 B3]", bass: "A1:1.5 A1:.5 r:.5 E2:.5 A1:1" },
    Em9: { voicing: "[D3 F#3 G3 B3]", bass: "E2:1.5 E2:.5 r:1 B1:1" },
    Fsm7: { voicing: "[E3 A3 C#4]", bass: "F#1:1.5 F#1:.5 r:1 C#2:1" },
  },
  motifs: {
    ask: "r:.5 F#4:.5 A4:.5 D5:1 C#5:.5 r:1 | B4:1 A4:.5 F#4:.5 E4:1.5 r:.5",
    answer: "r:.5 F#4:.5 A4:.5 D5:1 E5:.5 r:1 | D5:1 C#5:.5 B4:.5 A4:1.5 r:.5",
    low: "r:1 B3:.5 D4:.5 F#4:1 E4:1 | D4:2 r:2",
    lift: "r:.5 A4:.5 B4:.5 D5:1 F#5:.5 r:1 | E5:1 D5:.5 C#5:.5 B4:1 A4:1",
    rest4: "r:4 | r:4 | r:4 | r:4",
    home: "F#4:1 A4:.5 F#4:.5 D4:2 | r:4",
  },
  grooves: {
    main: { family: "bounce", density: 0.3, variation: 0.3 },
    half: { family: "halfTime", density: 0.26, variation: 0.2 },
  },
  sections: [
    { kind: "intro", bars: 2, harmony: ["Dmaj9", "Bm9"], chordVel: 0.5, energy: 0.36 },
    { kind: "groove", bars: 8, harmony: ["Dmaj9", "Bm9", "Gmaj9", "A9sus4"], lead: ["ask", "answer", "rest4"], energy: 0.42, stretch: true },
    { kind: "half", bars: 8, harmony: ["Em9", "Fsm7", "Gmaj9", "A9sus4"], groove: "half", lead: ["low", "rest4"], energy: 0.34 },
    { kind: "hook", bars: 8, harmony: ["Dmaj9", "Bm9", "Gmaj9", "A9sus4"], lead: ["lift", "answer", "rest4"], energy: 0.5 },
    { kind: "outro", bars: 2, harmony: ["Dmaj9", "~"], lead: ["home"], energy: 0.36 },
  ],
});
