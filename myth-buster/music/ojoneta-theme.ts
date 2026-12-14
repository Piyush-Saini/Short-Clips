// OJONETA series theme: background bed under the narration of Part 1 and Part 2. Composed note by note
// for these two films and rendered offline with the anidoodle music engine in ../reel (no samples, no
// third-party recordings, nothing to license). Render:
//   cd ../reel && node tools/music.mjs render ../myth-buster/music/ojoneta-theme.ts#ojonetaTheme ../myth-buster/public/music/ojoneta-part1-bed.mp3 --fit --seconds 66.7
// Warm, hopeful, mentor-like; sparse on purpose: the melody breathes in 4-bar answers and rests while the voice talks.
import type { Material } from "../../reel/src/canvas-core/music/compose";

export const ojonetaTheme = (): Material => ({
  style: "lofiElectronic", title: "OJONETA — series bed", seed: 4127, mood: "hopeful",
  bpm: 88, key: "F", mode: "major", meter: "4/4",
  moodControls: { energy: 0.38, warmth: 0.68, brightness: 0.42, tension: 0.22, space: 0.52 },
  swing: 0.53, dyn: [0.56, 0.62], tail: 3,
  chords: {
    Fmaj9: { voicing: "[E3 G3 A3 C4]", bass: "F2:1.5 F2:.5 r:1 C3:1" },
    Dm9: { voicing: "[F3 A3 C4 E4]", bass: "D2:1.5 D2:.5 r:1 A2:1" },
    Bbmaj9: { voicing: "[F3 A3 C4 D4]", bass: "Bb1:1.5 Bb1:.5 r:1 F2:1" },
    C9sus4: { voicing: "[F3 G3 Bb3 D4]", bass: "C2:1.5 C2:.5 r:.5 G2:.5 C2:1" },
    Gm9: { voicing: "[F3 A3 Bb3 D4]", bass: "G1:1.5 G1:.5 r:1 D2:1" },
    Am7: { voicing: "[G3 C4 E4]", bass: "A1:1.5 A1:.5 r:1 E2:1" },
  },
  motifs: {
    ask: "r:.5 A4:.5 C5:.5 F5:1 E5:.5 r:1 | D5:1 C5:.5 A4:.5 G4:1.5 r:.5",
    answer: "r:.5 A4:.5 C5:.5 F5:1 G5:.5 r:1 | F5:1 E5:.5 D5:.5 C5:1.5 r:.5",
    askUp: "r:.5 Bb4:.5 D5:.5 G5:1 F5:.5 r:1 | E5:1 D5:.5 C5:.5 A4:1.5 r:.5",
    answerHigh: "r:.5 C5:.5 D5:.5 F5:1 A5:.5 r:1 | G5:1 F5:.5 E5:.5 D5:1 C5:1",
    rest4: "r:4 | r:4 | r:4 | r:4",
    home: "A4:1 C5:.5 A4:.5 F4:2 | r:4",
  },
  grooves: {
    main: { family: "bounce", density: 0.32, variation: 0.3 },
    half: { family: "halfTime", density: 0.3, variation: 0.2 },
  },
  sections: [
    { kind: "intro", bars: 2, harmony: ["Fmaj9", "Dm9"], chordVel: 0.5, energy: 0.35 },
    { kind: "groove", bars: 8, harmony: ["Fmaj9", "Dm9", "Bbmaj9", "C9sus4"], lead: ["ask", "answer", "rest4"], energy: 0.42, stretch: true },
    { kind: "half", bars: 4, harmony: ["Gm9", "Am7", "Bbmaj9", "C9sus4"], groove: "half", lead: ["askUp", "answerHigh"], energy: 0.45 },
    { kind: "hook", bars: 8, harmony: ["Fmaj9", "Dm9", "Bbmaj9", "C9sus4"], lead: ["ask", "answerHigh", "rest4"], energy: 0.5 },
    { kind: "outro", bars: 2, harmony: ["Fmaj9", "~"], lead: ["home"], energy: 0.35 },
  ],
});
