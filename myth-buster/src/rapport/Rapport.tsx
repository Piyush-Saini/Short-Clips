// "Rapport Builds Recognition" — one scene system, two languages (lang prop switches text + audio).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig, interpolate, type CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { wipe } from "@remotion/transitions/wipe";
import { slide } from "@remotion/transitions/slide";
import { iris } from "@remotion/transitions/iris";
import { fade } from "@remotion/transitions/fade";
import { clockWipe } from "@remotion/transitions/clock-wipe";
import type { TransitionPresentation } from "@remotion/transitions";
import { ClockCtx, useG, Grain, Footer, ramp, type Segment, W, H } from "./kit";
import { S1, S3, S4 } from "./scenes-a";
import { S2, S5, S6, S7, EndFrame } from "./scenes-b";
import { TIMINGS, END_HOLD, type Lang, type SceneKey } from "../timings-rapport";
import episode from "../episodes/rapport-recognition.json";

export const FPS = 30;
export type RapportProps = { lang: Lang; segments?: Segment[]; audioSeconds?: number; available?: Record<string, boolean> };

type Edge = { pres: TransitionPresentation<any>; dur: number; at: number };
/** render a @remotion/transitions presentation directly from the global clock */
const Pres: React.FC<{ pres: TransitionPresentation<any>; p: number; dir: "entering" | "exiting"; children: React.ReactNode }> = ({ pres, p, dir, children }) => {
  const C = pres.component as React.FC<any>;
  return <C presentationProgress={p} presentationDirection={dir} passedProps={pres.props} presentationDurationInFrames={15} onElementImage={() => undefined} onUnmount={() => undefined} bothEnteringAndExiting={false}>{children}</C>;
};

const ORDER: SceneKey[] = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"];

export const RapportRecognition: React.FC<RapportProps> = ({ lang, segments, audioSeconds, available = {} }) => {
  const T = TIMINGS[lang];
  const X = (episode as any)[lang];
  const sc = T.scenes;
  const voEnd = audioSeconds ?? T.voEnd;
  const endStart = T.beats.s7.end;
  // transitions between scenes, centred on each VO cue (S3 does its own whip, S7 → end frame is a fade)
  const edges: Record<string, Edge> = {
    s1s2: { pres: wipe({ direction: "from-right" }), dur: 0.5, at: sc.s2 },
    s2s3: { pres: slide({ direction: "from-right" }), dur: 0.35, at: sc.s3 },
    s3s4: { pres: iris({ width: W, height: H }), dur: 0.5, at: sc.s4 },
    s4s5: { pres: wipe({ direction: "from-left" }), dur: 0.5, at: sc.s5 },
    s5s6: { pres: fade(), dur: 0.6, at: sc.s6 },
    s6s7: { pres: clockWipe({ width: W, height: H }), dur: 0.6, at: sc.s7 },
    s7end: { pres: fade(), dur: 0.5, at: endStart },
  };
  return (
    <ClockCtx.Provider value={{ segments }}>
      <Picture lang={lang} edges={edges} X={X} />
      <Sound lang={lang} segments={segments} voEnd={voEnd} available={available} />
    </ClockCtx.Provider>
  );
};

const Picture: React.FC<{ lang: Lang; edges: Record<string, Edge>; X: any }> = ({ lang, edges, X }) => {
  const t = useG();
  const T = TIMINGS[lang]; const sc = T.scenes;
  const comps: Record<string, React.FC<any>> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, end: EndFrame };
  const keysAll = [...ORDER, "end"];
  const starts: Record<string, number> = { ...sc, end: T.beats.s7.end };
  const layers: React.ReactNode[] = [];
  keysAll.forEach((k, i) => {
    const next = keysAll[i + 1];
    const inE = i > 0 ? edges[keysAll[i - 1] + k] : undefined;
    const outE = next ? edges[k + next] : undefined;
    const from = inE ? inE.at - inE.dur / 2 : starts[k];
    const to = outE ? outE.at + outE.dur / 2 : next ? starts[next] : 1e9;
    if (t < from || t >= to) return;
    const C = comps[k];
    let node: React.ReactNode = <C t={t} T={T} X={X} lang={lang} />;
    if (inE && t < inE.at + inE.dur / 2) node = <Pres pres={inE.pres} p={ramp(t, inE.at - inE.dur / 2, inE.at + inE.dur / 2)} dir="entering">{node}</Pres>;
    if (outE && t >= outE.at - outE.dur / 2) node = <Pres pres={outE.pres} p={ramp(t, outE.at - outE.dur / 2, outE.at + outE.dur / 2)} dir="exiting">{node}</Pres>;
    layers.push(<AbsoluteFill key={k}>{node}</AbsoluteFill>);
  });
  return (
    <AbsoluteFill style={{ background: "#0d1016" }}>
      {layers}
      <Grain t={t} o={0.35} />
      <Footer />
    </AbsoluteFill>
  );
};

// ── sound ────────────────────────────────────────────────────────────
export type Cue = { file: string; at: number; vol: number; dur?: number; fadeIn?: number; fadeOut?: number };
export const sfxCues = (lang: Lang): Cue[] => {
  const T = TIMINGS[lang], s = T.scenes, b = T.beats;
  const sfx = (f: string) => `sfx/rapport/${f}.wav`;
  const cues: Cue[] = [
    // S1
    { file: sfx("fireworks-distant"), at: 0, vol: 0.12, dur: 2.4, fadeOut: 0.6 },
    { file: sfx("birds-morning"), at: 1.1, vol: 0.1, dur: s.s2 - 1.1 + 0.4, fadeIn: 0.6, fadeOut: 0.5 },
    { file: sfx("whoosh-soft"), at: b.s1.tear, vol: 0.2 },
    { file: sfx("whoosh"), at: 1.95, vol: 0.18 },
    { file: sfx("traffic-light"), at: 2.2, vol: 0.08, dur: s.s2 - 2.2 + 0.3, fadeIn: 0.4, fadeOut: 0.4 },
    { file: sfx("footsteps"), at: 2.65, vol: 0.18, dur: 2.4 },
    // S2
    { file: sfx("ac-hum"), at: s.s2, vol: 0.1, dur: s.s3 - s.s2, fadeIn: 0.3, fadeOut: 0.4 },
    { file: sfx("drill-distant"), at: s.s2 + 2.0, vol: 0.08 },
    { file: sfx("pen-scribble"), at: s.s2 + 0.6, vol: 0.18 },
    { file: sfx("pen-scribble"), at: b.s2.leave + 0.3, vol: 0.18 },
    { file: sfx("stamp-thud"), at: b.s2.stamp, vol: 0.3 },
    { file: sfx("glass-swipe"), at: b.s2.cards, vol: 0.22 },
    { file: sfx("glass-swipe"), at: b.s2.cards + 0.45, vol: 0.2 },
    { file: sfx("clock-tick"), at: b.s2.clockFast - 3.2, vol: 0.16, dur: 3.2 },
    { file: sfx("clock-tick-speedup"), at: b.s2.clockFast, vol: 0.18 },
    { file: sfx("door-close"), at: b.s2.leave, vol: 0.25 },
    // S3
    { file: sfx("whoosh"), at: b.s3.whip, vol: 0.3 },
    { file: sfx("traffic-swell"), at: b.s3.whip + 0.1, vol: 0.12 },
    { file: sfx("traffic-light"), at: s.s3, vol: 0.07, dur: s.s4 - s.s3, fadeOut: 0.5 },
    { file: sfx("footsteps"), at: b.s3.whip + 0.9, vol: 0.14, dur: 2.0 },
    // S4
    { file: sfx("door-chime"), at: s.s4 - 0.1, vol: 0.22 },
    { file: sfx("room-warm"), at: s.s4, vol: 0.1, dur: s.s5 - s.s4 + 0.4, fadeIn: 0.4, fadeOut: 0.4 },
    { file: sfx("confetti-pop"), at: b.s4.confetti, vol: 0.3 },
    { file: sfx("laugh-friendly"), at: b.s4.b[1][0] + 0.1, vol: 0.18 },
    { file: sfx("sparkle-chime"), at: b.s4.polaroids + 0.1, vol: 0.25 },
    { file: sfx("chair-roll"), at: b.s4.chair + 0.1, vol: 0.2 },
    // S5
    { file: sfx("whoosh-soft"), at: b.s5.slide, vol: 0.22 },
    // S6
    { file: sfx("pad-ambient"), at: s.s6, vol: 0.1, dur: s.s7 - s.s6 + 0.5, fadeIn: 1, fadeOut: 0.8 },
    ...b.s6.l.map((at) => ({ file: sfx("ding-soft"), at, vol: 0.2 })),
    // S7 + end frame
    { file: sfx("sparkle-chime"), at: b.s7.check, vol: 0.2 },
    { file: sfx("logo-chime"), at: b.s7.end + 0.15, vol: 0.28 },
  ];
  // background sound under the two clinic visits (S2 MR 1, S4 MR 2) kept at 10 % so the dialogue stays clean
  return cues.map((c) => ((c.at >= s.s2 - 0.2 && c.at < s.s3) || (c.at >= s.s4 - 0.2 && c.at < s.s5) ? { ...c, vol: c.vol * VISIT_SFX } : c));
};
export const VISIT_SFX = 0.1;
export const MUSIC = "music/rapport-bg.mp3";
export const MUSIC_VOL = 0.1;

const Sound: React.FC<{ lang: Lang; segments?: Segment[]; voEnd: number; available: Record<string, boolean> }> = ({ lang, segments, voEnd, available }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const X = (episode as any)[lang];
  const segs: Segment[] = segments ?? [[0, durationInFrames / fps]];
  const cues = sfxCues(lang).filter((c) => available[c.file] !== false);
  let acc = 0;
  const out: React.ReactNode[] = [];
  segs.forEach(([a, b], si) => {
    const offset = acc; acc += b - a;
    const seqFrom = Math.round(offset * fps), segLen = Math.round((b - a) * fps);
    // voice-over
    out.push(<Sequence key={`vo${si}`} from={seqFrom} durationInFrames={segLen}><Audio src={staticFile(X.audio)} startFrom={Math.round(a * fps)} /></Sequence>);
    // music (fade in 1 s, out 2 s, on the film clock)
    const total = durationInFrames / fps;
    out.push(
      <Sequence key={`mu${si}`} from={seqFrom} durationInFrames={segLen}>
        <Audio src={staticFile(MUSIC)} startFrom={Math.round(a * fps)} volume={(f) => {
          const g = a + f / fps; const filmEnd = segments ? 1e9 : total;
          return MUSIC_VOL * Math.min(interpolate(g, [0, 1], [0, 1], { extrapolateRight: "clamp" }), interpolate(g, [filmEnd - 2, filmEnd], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
        }} />
      </Sequence>,
    );
    cues.forEach((c, ci) => {
      const len = c.dur ?? 3;
      const s0 = Math.max(c.at, a), s1 = Math.min(c.at + len, b);
      if (s1 <= s0) return;
      out.push(
        <Sequence key={`c${si}-${ci}`} from={Math.round((offset + s0 - a) * fps)} durationInFrames={Math.max(1, Math.round((s1 - s0) * fps))}>
          <Audio src={staticFile(c.file)} startFrom={Math.round((s0 - c.at) * fps)} volume={(f) => {
            const g = s0 + f / fps - c.at;
            const fi = c.fadeIn ? Math.min(1, g / c.fadeIn) : 1, fo = c.fadeOut && c.dur ? Math.min(1, Math.max(0, (c.dur - g) / c.fadeOut)) : 1;
            return c.vol * fi * fo;
          }} />
        </Sequence>,
      );
    });
  });
  return <>{out}</>;
};

export const rapportMetadata: CalculateMetadataFunction<RapportProps> = async ({ props }) => {
  const X = (episode as any)[props.lang];
  const audioSeconds = await getAudioDurationInSeconds(staticFile(X.audio));
  const files = Array.from(new Set(sfxCues(props.lang).map((c) => c.file)));
  const available: Record<string, boolean> = {};
  await Promise.all(files.map(async (f) => { try { const r = await fetch(staticFile(f), { method: "HEAD" }); available[f] = r.ok; } catch { available[f] = false; } }));
  const len = props.segments ? props.segments.reduce((s, [a, b]) => s + b - a, 0) : audioSeconds + END_HOLD;
  return { durationInFrames: Math.ceil(len * FPS), props: { ...props, audioSeconds, available } };
};
