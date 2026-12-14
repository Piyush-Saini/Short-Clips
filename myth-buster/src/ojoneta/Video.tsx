// OJONETA Part 1 + Part 2 videos: voice-over, music, SFX cue sheets, scenes, persistent overlays (chapter label, logo, footer).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { EpisodeCtx, useT } from "../context";
import type { Episode } from "../episodes/types";
import type { OjPart1Episode, OjPart2Episode } from "../episodes/types-ojoneta";
import { OJ_FPS } from "../timings-ojoneta-common";
import { makeOj1Timings, type Oj1Timings } from "../timings-ojoneta-part1";
import { makeOj2Timings, type Oj2Timings } from "../timings-ojoneta-part2";
import { dialogue, type DItem } from "../components/Bubbles";
import { ChapterLabel, Footer, Logo } from "../components/Labels";
import { C } from "../theme";
import { OjContext } from "./Shared";
import { S1to3Office, S4S5Profile, S6Door, S7Continued } from "./ScenesPart1";
import { S1Open, S2Call, S3Doctor, S4Price, S5Hyperaemia, S6ColdChain, S7Fridge, S8Walk, S9Steps, S10Bulb, S11End } from "./ScenesPart2";

export const OJ1_SFX = ["stamp.mp3", "whoosh.mp3", "pop-small.mp3", "typewriter-soft.mp3", "ding.mp3", "sad-trombone-soft.mp3", "tick.mp3", "film-reel.mp3"] as const;
export const OJ2_SFX = [
  "stamp.mp3", "whoosh.mp3", "pop-small.mp3", "typewriter-soft.mp3", "ding.mp3", "tick.mp3", "slide-merge.mp3", "bar-grow.mp3", "alert-soft.mp3",
  "ice-chime.mp3", "fridge-close.mp3", "trophy.mp3", "lightbulb-pop.mp3",
] as const;
type Cue = { file: string; at: number; volume: number; duration?: number; loop?: boolean };

const cueBuilder = () => {
  const c: Cue[] = [];
  const add = (file: string, at: number, volume = 0.3, duration?: number, loop?: boolean) => c.push({ file, at, volume, duration, loop });
  const bubbles = (ds: DItem[]) => ds.forEach((d) => {
    add("pop-small.mp3", d.start, 0.25);
    add("typewriter-soft.mp3", d.start + 0.1, 0.12, Math.max(0.1, d.typeEnd - d.start - 0.1), true);
  });
  return { c, add, bubbles };
};

const cues1 = (T: Oj1Timings, ep: OjPart1Episode): Cue[] => {
  const { c, add, bubbles } = cueBuilder();
  add("sad-trombone-soft.mp3", T.s1.chart + 1.9, 0.25);
  add("stamp.mp3", T.s1.title, 0.35);
  add("whoosh.mp3", T.s2.flip - 0.3, 0.22);
  for (let i = 0; i < 9; i++) add("tick.mp3", T.s3.greyFrom + ((T.s3.greyTo - T.s3.greyFrom) * i) / 8, 0.12);
  add("ding.mp3", T.s3.glow, 0.3);
  add("whoosh.mp3", T.s3.card, 0.22);
  T.s3.badges.forEach((a) => add("ding.mp3", a, 0.25));
  add("whoosh.mp3", T.s4.start, 0.22);
  [...T.s4.rows, ...T.s5.rows].forEach((a) => add("tick.mp3", a + 0.35, 0.3));
  add("stamp.mp3", T.s5.stamp, 0.35);
  add("whoosh.mp3", T.s6.start, 0.22);
  add("film-reel.mp3", T.s7.start, 0.4, T.total - T.s7.start);
  bubbles([
    ...dialogue(ep.s1.lines, T.s1.lines, T.s1.end), ...dialogue(ep.s2.lines, T.s2.lines, T.s2.end), ...dialogue(ep.s3.lines, T.s3.lines, T.s3.end),
    ...dialogue(ep.s5.lines, T.s5.lines, T.s5.end), ...dialogue(ep.s6.lines, T.s6.lines, T.s6.end),
  ]);
  return c;
};

const cues2 = (T: Oj2Timings, ep: OjPart2Episode): Cue[] => {
  const { c, add, bubbles } = cueBuilder();
  add("whoosh.mp3", T.s1.recap, 0.22);
  add("ding.mp3", T.s1.collapse + 0.45, 0.3);
  add("stamp.mp3", T.s1.title, 0.35);
  for (const k of ["s2", "s4", "s8", "s9", "s11"] as const) add("whoosh.mp3", T[k].start, 0.22);
  add("slide-merge.mp3", T.s4.merge + 0.5, 0.3);
  add("bar-grow.mp3", T.s4.bars + 0.2, 0.25);
  add("stamp.mp3", T.s4.stamp, 0.35);
  add("alert-soft.mp3", T.s5.doubt, 0.3);
  add("alert-soft.mp3", T.s6.doubt, 0.3);
  T.s6.stops.forEach((a) => add("ice-chime.mp3", a, 0.22));
  add("ice-chime.mp3", T.s7.chiller, 0.3);
  add("fridge-close.mp3", T.s7.close + 0.4, 0.35);
  T.s9.steps.forEach((a) => add("tick.mp3", a + 0.35, 0.3));
  add("trophy.mp3", T.s9.trophy, 0.35);
  add("lightbulb-pop.mp3", T.s10.bulb, 0.35);
  bubbles([
    ...dialogue(ep.s2.lines, T.s2.lines, T.s2.end), ...dialogue(ep.s3.lines, T.s3.lines, T.s3.end), ...dialogue(ep.s4.lines, T.s4.lines, T.s4.end),
    ...dialogue(ep.s5.lines, T.s5.lines, T.s5.end), ...dialogue(ep.s6.lines, T.s6.lines, T.s6.end), ...dialogue(ep.s7.lines, T.s7.lines, T.s7.end),
    ...dialogue(ep.s8.lines, T.s8.lines, T.s8.end), ...dialogue(ep.s10.lines, T.s10.lines, T.s10.end),
  ]);
  return c;
};

const f = (s: number) => Math.round(s * OJ_FPS);

/** music bed: fades in, sits under the voice at `musicVolume`, lifts to ~2.5x once the voice-over ends (end card), fades out */
const Sound: React.FC<{ audio: string; music: string; musicVolume: number; voiceEnd: number; cues: Cue[]; total: number; has: (p: string) => boolean }> = ({ audio, music, musicVolume, voiceEnd, cues, total, has }) => (
  <>
    <Audio src={staticFile(audio)} />
    {has(music) && (
      <Audio src={staticFile(music)}
        volume={(fr) => musicVolume
          * interpolate(fr, [0, OJ_FPS, f(total) - 1.5 * OJ_FPS, f(total)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          * interpolate(fr, [f(voiceEnd), f(voiceEnd) + 0.8 * OJ_FPS], [1, 2.5], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
    )}
    {cues.filter((c) => has(`sfx/${c.file}`) && c.at < total).map((c, i) => (
      <Sequence key={i} from={f(c.at)} durationInFrames={c.duration ? Math.max(1, f(c.duration)) : undefined} layout="none">
        <Audio src={staticFile(`sfx/${c.file}`)} volume={c.volume} loop={c.loop} />
      </Sequence>
    ))}
  </>
);

const Overlays: React.FC<{ chapters: string[]; changes: number[]; hideAt: number; logoFrom: number; logoTo: number; footer: string }> = ({ chapters, changes, hideAt, logoFrom, logoTo, footer }) => {
  const t = useT();
  return (
    <>
      <ChapterLabel texts={chapters} changes={changes} t={t} hideAt={hideAt} />
      {t >= logoFrom && t < logoTo && <Logo />}
      {t >= logoFrom && <Footer text={footer} />}
    </>
  );
};

/** shared components (Logo, PackFront, EndCardBase, PNG overrides) read the logo + asset list from EpisodeCtx */
const Shell: React.FC<{ ep: { logo: string; divisionLogo?: string }; T: unknown; episode: unknown; has: (p: string) => boolean; children: React.ReactNode }> = ({ ep, T, episode, has, children }) => (
  <EpisodeCtx.Provider value={{ ep: { logo: ep.logo, divisionLogo: ep.divisionLogo } as unknown as Episode, T: {} as never, has }}>
    <OjContext.Provider value={{ ep: episode, T }}>
      <AbsoluteFill style={{ background: C.bg }}>{children}</AbsoluteFill>
    </OjContext.Provider>
  </EpisodeCtx.Provider>
);

export type Oj1Props = { episode: OjPart1Episode; audioSeconds: number; available: string[] };
export type Oj2Props = { episode: OjPart2Episode; audioSeconds: number; available: string[] };

export const OjonetaPart1Video: React.FC<Oj1Props> = ({ episode: ep, audioSeconds, available }) => {
  const T = makeOj1Timings(audioSeconds);
  const set = new Set(available);
  const has = (p: string) => set.has(p);
  return (
    <Shell ep={ep} T={T} episode={ep} has={has}>
      <S1to3Office />
      <S4S5Profile half={1} />
      <S4S5Profile half={2} />
      <S6Door />
      <S7Continued />
      <Overlays chapters={ep.chapters} changes={[T.s2.start]} hideAt={T.s7.start} logoFrom={T.s2.start} logoTo={1e9} footer={ep.footer} />
      <Sound audio={ep.audio} music={ep.music} musicVolume={ep.musicVolume} voiceEnd={T.audio} cues={cues1(T, ep)} total={T.total} has={has} />
    </Shell>
  );
};

export const OjonetaPart2Video: React.FC<Oj2Props> = ({ episode: ep, audioSeconds, available }) => {
  const T = makeOj2Timings(audioSeconds);
  const set = new Set(available);
  const has = (p: string) => set.has(p);
  return (
    <Shell ep={ep} T={T} episode={ep} has={has}>
      <S1Open /><S2Call /><S3Doctor /><S4Price /><S5Hyperaemia /><S6ColdChain /><S7Fridge /><S8Walk /><S9Steps /><S10Bulb /><S11End />
      <Overlays chapters={ep.chapters} changes={[T.s2.chapter, T.s8.chapter]} hideAt={T.s11.start} logoFrom={T.s2.start} logoTo={T.s11.start} footer={ep.footer} />
      <Sound audio={ep.audio} music={ep.music} musicVolume={ep.musicVolume} voiceEnd={T.audio} cues={cues2(T, ep)} total={T.total} has={has} />
    </Shell>
  );
};
