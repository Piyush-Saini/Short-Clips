// Sound-effect cue sheet. Files live in public/sfx/; any missing file is skipped silently (and listed by the report).
import type { Episode } from "./episodes/types";
import type { Timings } from "./timings";
import { dialogue } from "./components/Bubbles";

export const SFX_FILES = [
  "stamp.mp3", "whoosh.mp3", "street-ambience.mp3", "pop-small.mp3", "typewriter-soft.mp3", "string-draw.mp3", "clock-fast.mp3", "ding.mp3",
  "suspense-sting.mp3", "bubble-inflate.mp3", "box-open.mp3", "glow-shimmer.mp3", "glass-crack.mp3", "bubble-pop.mp3", "pen-write.mp3", "counter-tick.mp3",
] as const;
export type SfxFile = (typeof SFX_FILES)[number];
export type Cue = { file: SfxFile; at: number; volume: number; duration?: number; loop?: boolean };

export const cueSheet = (T: Timings, ep: Episode): Cue[] => {
  const cues: Cue[] = [];
  const add = (file: SfxFile, at: number, volume = 0.3, duration?: number, loop?: boolean) => cues.push({ file, at, volume, duration, loop });

  // S1
  add("stamp.mp3", T.s1.stamp, 0.4);
  add("whoosh.mp3", T.s1.magnifier, 0.3);
  add("stamp.mp3", T.s1.title, 0.35);
  // scene transitions
  for (const k of ["s2", "s4", "s6", "s9", "s11", "s12"] as const) add("whoosh.mp3", T[k].start, 0.22);
  // street ambience under S2–S3
  add("street-ambience.mp3", T.s2.start, 0.2, T.s3.end - T.s2.start, true);
  // every speech bubble: a small pop + very low typewriter while it types
  const convs = [
    dialogue(ep.chemist.lines, T.s3.lines, T.s3.end),
    dialogue([ep.waiting.receptionistLine], [T.s5.line], T.s5.end),
    dialogue(ep.pitch.lines, T.s6.lines, T.s6.products[0]),
    dialogue(ep.objection.lines, T.s7.lines, T.s7.end),
    dialogue(ep.turn.lines, T.s8.lines, T.s8.end),
    dialogue(ep.proof.lines, T.s9.lines, T.s9.end),
    dialogue(ep.prescription.lines, T.s10.lines, T.s10.end),
  ];
  for (const d of convs.flat()) {
    add("pop-small.mp3", d.start, 0.25);
    add("typewriter-soft.mp3", d.start + 0.1, 0.12, d.typeEnd - d.start - 0.1, true);
  }
  // S3 packs
  T.s3.evidence.forEach((at) => add("ding.mp3", at, 0.25));
  // S4 clue board
  add("pop-small.mp3", T.s4.thought, 0.25);
  T.s4.strings.forEach((at) => add("string-draw.mp3", at, 0.25));
  add("pop-small.mp3", T.s4.question, 0.3);
  // S5
  add("clock-fast.mp3", T.s5.sweep, 0.3, 1.5);
  // S6 badges
  T.s6.badges.flat().forEach((at) => add("ding.mp3", at, 0.25));
  // S7
  add("suspense-sting.mp3", T.s7.dim, 0.35);
  add("bubble-inflate.mp3", T.s7.myth, 0.3);
  // S9
  add("box-open.mp3", T.s9.open, 0.35);
  add("glow-shimmer.mp3", T.s9.glow, 0.25);
  add("glass-crack.mp3", T.s9.crack, 0.3);
  add("bubble-pop.mp3", T.s9.pop, 0.4);
  // S10
  add("pen-write.mp3", T.s10.write, 0.3, T.s10.writeEnd - T.s10.write);
  add("ding.mp3", T.s10.tick, 0.25);
  // S11
  T.s11.pops.forEach((at) => add("bubble-pop.mp3", at, 0.35));
  add("counter-tick.mp3", T.s11.stat, 0.3, T.s11.statEnd - T.s11.stat, true);
  return cues;
};
