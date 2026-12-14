// OJONETA — Success Ka Formula: voice-over, music, SFX, scenes, and persistent overlays (chapter label, logo, footer).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { EpisodeCtx, useT } from "../context";
import type { Episode } from "../episodes/types";
import type { OjEpisode } from "../episodes/types-ojoneta";
import { OJ_FPS, makeOjTimings, type OjTimings } from "../timings-ojoneta";
import { dialogue } from "../components/Bubbles";
import { ChapterLabel, Footer, Logo } from "../components/Labels";
import { C } from "../theme";
import { OjContext, useOj, S1Evening, S2Tapri, S3S4Profile, S5Call, S6Box, S7Price, S8Hyperaemia, S9ColdChain, S10Fridge, S11Walk, S12Steps, S13Bulb, S14End } from "./Scenes";

export type OjProps = { episode: OjEpisode; audioSeconds: number; available: string[]; testPass?: boolean };

export const OJ_SFX = [
  "stamp.mp3", "whoosh.mp3", "pop-small.mp3", "typewriter-soft.mp3", "ding.mp3",
  "sad-trombone-soft.mp3", "cafe-ambience.mp3", "tick.mp3", "slide-merge.mp3", "bar-grow.mp3", "alert-soft.mp3",
  "ice-chime.mp3", "fridge-close.mp3", "trophy.mp3", "lightbulb-pop.mp3",
] as const;
type Sfx = (typeof OJ_SFX)[number];
type Cue = { file: Sfx; at: number; volume: number; duration?: number; loop?: boolean };

const cues = (T: OjTimings, ep: OjEpisode): Cue[] => {
  const c: Cue[] = [];
  const add = (file: Sfx, at: number, volume = 0.3, duration?: number, loop?: boolean) => c.push({ file, at, volume, duration, loop });
  add("sad-trombone-soft.mp3", 1.6, 0.25);
  add("stamp.mp3", T.s1.title, 0.35);
  for (const k of ["s2", "s3", "s5", "s11", "s12", "s14"] as const) add("whoosh.mp3", T[k].start, 0.22);
  add("cafe-ambience.mp3", T.s2.start, 0.15, T.s4.end - T.s2.start, true);
  T.s2.badges.forEach((a) => add("ding.mp3", a, 0.25));
  [...T.s3.rows, ...T.s4.rows].forEach((a) => add("tick.mp3", a + 0.35, 0.3));
  add("stamp.mp3", T.s4.stamp, 0.35);
  add("slide-merge.mp3", T.s7.merge + 0.5, 0.3);
  add("bar-grow.mp3", T.s7.bars + 0.2, 0.25);
  add("stamp.mp3", T.s7.stamp, 0.35);
  add("alert-soft.mp3", T.s8.doubt, 0.3);
  add("alert-soft.mp3", T.s9.doubt, 0.3);
  T.s9.stops.forEach((a) => add("ice-chime.mp3", a, 0.22));
  add("ice-chime.mp3", T.s10.chiller, 0.3);
  add("fridge-close.mp3", T.s10.close + 0.4, 0.35);
  T.s12.steps.forEach((a) => add("tick.mp3", a + 0.35, 0.3));
  add("trophy.mp3", T.s12.trophy, 0.35);
  add("lightbulb-pop.mp3", T.s13.bulb, 0.35);
  const convs = [
    dialogue(ep.s1.lines, T.s1.lines, T.s1.end), dialogue(ep.s2.lines, T.s2.lines, T.s2.end), dialogue(ep.profile.s4lines, T.s4.lines, T.s4.end),
    dialogue(ep.s5.lines, T.s5.lines, T.s5.end), dialogue(ep.s6.lines, T.s6.lines, T.s6.end), dialogue(ep.s7.lines, T.s7.lines, T.s7.end),
    dialogue(ep.s8.lines, T.s8.lines, T.s8.end), dialogue(ep.s9.lines, T.s9.lines, T.s9.end), dialogue(ep.s10.lines, T.s10.lines, T.s10.end),
    dialogue(ep.s11.lines, T.s11.lines, T.s11.end), dialogue(ep.s13.lines, T.s13.lines, T.s13.end),
  ];
  for (const d of convs.flat()) {
    add("pop-small.mp3", d.start, 0.25);
    add("typewriter-soft.mp3", d.start + 0.1, 0.12, Math.max(0.1, d.typeEnd - d.start - 0.1), true);
  }
  return c;
};

const f = (s: number) => Math.round(s * OJ_FPS);

const Overlays: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const fromS2 = t >= T.s2.start;
  return (
    <>
      <ChapterLabel texts={ep.chapters} changes={[T.s2.chapter, T.s5.chapter, T.s11.chapter]} t={t} hideAt={T.s14.start} />
      {fromS2 && t < T.s14.start && <Logo />}
      {fromS2 && <Footer text={ep.footer} />}
    </>
  );
};

const Sound: React.FC<{ total: number; has: (p: string) => boolean }> = ({ total, has }) => {
  const { ep, T } = useOj();
  return (
    <>
      <Audio src={staticFile(ep.audio)} />
      {has(ep.music) && (
        <Audio src={staticFile(ep.music)} loop
          volume={(fr) => 0.07 * interpolate(fr, [0, OJ_FPS, f(total) - 2 * OJ_FPS, f(total)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      )}
      {cues(T, ep).filter((c) => has(`sfx/${c.file}`) && c.at < total).map((c, i) => (
        <Sequence key={i} from={f(c.at)} durationInFrames={c.duration ? Math.max(1, f(c.duration)) : undefined} layout="none">
          <Audio src={staticFile(`sfx/${c.file}`)} volume={c.volume} loop={c.loop} />
        </Sequence>
      ))}
    </>
  );
};

export const OjonetaVideo: React.FC<OjProps> = ({ episode, audioSeconds, available, testPass }) => {
  const T = makeOjTimings(audioSeconds);
  const set = new Set(available);
  const has = (p: string) => set.has(p);
  const total = testPass ? T.s4.end : T.total;
  // shared components (Logo, PackFront, EndCardBase, PNG overrides) read the logo + asset list from EpisodeCtx
  const shim = { ep: { logo: episode.logo, divisionLogo: episode.divisionLogo } as unknown as Episode, T: {} as never, has };
  return (
    <EpisodeCtx.Provider value={shim}>
      <OjContext.Provider value={{ ep: episode, T }}>
        <AbsoluteFill style={{ background: C.bg }}>
          <S1Evening />
          <S2Tapri />
          <S3S4Profile part={1} />
          <S3S4Profile part={2} />
          {!testPass && (
            <>
              <S5Call /><S6Box /><S7Price /><S8Hyperaemia /><S9ColdChain /><S10Fridge /><S11Walk /><S12Steps /><S13Bulb /><S14End />
            </>
          )}
          <Overlays />
          <Sound total={total} has={has} />
        </AbsoluteFill>
      </OjContext.Provider>
    </EpisodeCtx.Provider>
  );
};
