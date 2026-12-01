// Sound-effect cue sheet. Files live in public/sfx/ (made by tools/make_sfx.py — swap in your own
// recordings with the same names any time). Cues are placed from the scaled timings, so they follow the audio.
import type { Episode } from "./episodes/types";
import type { scaleTimings } from "./timings";

export const SFX_FILES = {
  typing: "keyboard-typing.wav", enter: "enter-slam.wav", whoosh: "whoosh.wav", ping: "notification-ping.wav", heartbeat: "heartbeat.wav",
  freeze: "freeze-hit.wav", glitch: "glitch.wav", rewind: "vhs-rewind.wav", pop: "pop.wav", chime: "success-chime.wav", buzzer: "error-buzzer.wav", chips: "chips-crunch.wav",
} as const;
export type SfxName = keyof typeof SFX_FILES;
export type Cue = { at: number; name: SfxName; volume: number };

export const cueSheet = (ep: Episode, T: ReturnType<typeof scaleTimings>): Cue[] => {
  const c: Cue[] = [], add = (at: number, name: SfxName, volume = 0.5) => c.push({ at, name, volume });
  // 2 attack
  for (let x = T.buntyTyping[0]; x < T.buntyTyping[1] - 0.3; x += 1.1) add(x, "typing", 0.45);
  add(T.attackBubble[0], "pop", 0.4); add(T.enterSlam, "enter", 0.6); add(T.flyingEmail[0] + 0.1, "whoosh", 0.55);
  add(T.pingA, "ping", 0.5); add(T.pingB, "ping", 0.45);
  // 3 temptation: a heartbeat that speeds up, chips crunching
  let x = T.cursorDrift[0], gap = 1.05; while (x < T.freeze - 0.2) { add(x, "heartbeat", 0.75); x += gap; gap = Math.max(0.42, gap * 0.86); }
  add(T.temptBubble[0], "pop", 0.4); for (let y = T.temptation + 0.6; y < T.freeze - 0.3; y += 0.9) add(y, "chips", 0.25);
  // 4 freeze
  add(T.ruko, "freeze", 0.75); for (let i = 0; i < 5; i++) add(T.countdown[0] + (i * (T.countdown[1] - T.countdown[0])) / 5, "pop", 0.35);
  // 5 nightmare
  const L = (T.montage[1] - T.montage[0]) / 6; for (let i = 0; i < 6; i++) add(T.montage[0] + i * L, "glitch", 0.45);
  add(T.montage[0] + 0.35 * L, "buzzer", 0.4); add(T.montage[0] + 3 * L + 0.1, "whoosh", 0.4); add(T.montage[0] + 5 * L, "ping", 0.4);
  // 6 rewind
  add(T.rewind, "rewind", 0.6); add(T.rewindSnap, "pop", 0.45);
  // 7 clues
  T.clueTimes.forEach((ct, i) => { add(ct, "pop", 0.45); if (ep.clues[i]?.bunty) add(ct + 0.35, "pop", 0.3); });
  // 8 report
  add(T.forwardClick, "pop", 0.4); add(T.composeOpen, "whoosh", 0.3); add(T.typeTo[0], "typing", 0.4); add(T.sendClick, "pop", 0.45); add(T.sendClick + 0.12, "whoosh", 0.4);
  add(T.toast, "chime", 0.55); add(T.blocked, "buzzer", 0.5); add(T.throwHeadphones, "whoosh", 0.45); add(T.throwHeadphones + 0.05, "chips", 0.5);
  // 10 end
  add(T.endCard, "whoosh", 0.35); add(T.endEmail, "chime", 0.4);
  return c;
};
