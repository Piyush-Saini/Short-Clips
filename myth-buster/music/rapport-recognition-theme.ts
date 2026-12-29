// Roots Mankind "Rapport Builds Recognition": warm, light background bed under the narration.
// Composed note by note for this film and rendered offline with the anidoodle music engine in ../reel
// (no samples, no third-party recordings, nothing to license). Render (seconds = film length):
//   cd ../reel && node tools/music.mjs render ../myth-buster/music/rapport-recognition-theme.ts#rapportRecognitionTheme ../myth-buster/public/music/rapport-bg.mp3 --fit --seconds 64.7
// Opens airy (new-year morning), stays neutral through the first visit, warms and lifts for the second visit and the lesson.
import type { Material } from "../../reel/src/canvas-core/music/compose";

export const rapportRecognitionTheme = (): Material => ({
  style: "folk", title: "Roots Mankind — Rapport bed", seed: 2611, mood: "hopeful",
  bpm: 96, key: "F", mode: "major", meter: "4/4",
  moodControls: { energy: 0.38, warmth: 0.78, brightness: 0.52, tension: 0.18, space: 0.3 },
  swing: 0.5, dyn: [0.52, 0.62], tail: 3,
  chords: {
    Fadd9: { voicing: "[F3 A3 C4 G4]", bass: "F2:2 C3:1 F2:1" },
    Dm7: { voicing: "[F3 A3 C4 D4]", bass: "D2:2 A2:1 D2:1" },
    Bbmaj7: { voicing: "[F3 A3 Bb3 D4]", bass: "Bb1:2 F2:1 Bb1:1" },
    Csus4: { voicing: "[F3 G3 C4 E4]", bass: "C2:2 G2:1 C2:1" },
    Am7: { voicing: "[E3 G3 C4 E4]", bass: "A1:2 E2:1 A1:1" },
    Gm7: { voicing: "[F3 Bb3 D4]", bass: "G1:2 D2:1 G1:1" },
  },
  motifs: {
    morning: "r:1 C5:.5 D5:.5 F5:1 E5:1 | D5:1.5 C5:.5 A4:2",
    reply: "r:1 C5:.5 D5:.5 F5:1 G5:1 | A5:1.5 G5:.5 F5:2",
    plain: "r:2 A4:1 C5:1 | Bb4:2 A4:2",
    warm: "r:.5 F5:.5 G5:.5 A5:1 C6:.5 r:1 | Bb5:1 A5:.5 G5:.5 F5:2",
    rest4: "r:4 | r:4 | r:4 | r:4",
    home: "A4:1 C5:1 F5:2 | r:4",
  },
  grooves: {
    soft: { family: "folkStrum", density: 0.22, variation: 0.2 },
    main: { family: "folkStrum", density: 0.3, variation: 0.3 },
  },
  sections: [
    { kind: "intro", bars: 2, harmony: ["Fadd9", "Csus4"], groove: "soft", chordVel: 0.62, energy: 0.36 },
    { kind: "verse", bars: 8, harmony: ["Fadd9", "Dm7", "Bbmaj7", "Csus4"], groove: "soft", lead: ["morning", "plain", "rest4"], energy: 0.34, stretch: true },
    { kind: "hook", bars: 8, harmony: ["Bbmaj7", "Fadd9", "Gm7", "Csus4"], groove: "main", lead: ["warm", "reply", "rest4"], energy: 0.44 },
    { kind: "bridge", bars: 4, harmony: ["Dm7", "Am7", "Bbmaj7", "Csus4"], groove: "main", lead: ["morning", "rest4"], energy: 0.4 },
    { kind: "outro", bars: 2, harmony: ["Fadd9", "~"], lead: ["home"], energy: 0.32 },
  ],
});
