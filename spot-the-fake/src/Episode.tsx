// One "Spot the Fake" episode: the scenes on the episode clock, the voice-over, the effects, the watermark.
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import type { Episode as EpisodeData } from "./episodes/types";
import { FPS, scaleTimings } from "./timings";
import { EpisodeCtx, ease, prog } from "./theme";
import { cueSheet, SFX_FILES } from "./sfx";
import { Watermark } from "./components/ui";
import { ColdOpenAndAttack, Temptation, Freeze, Nightmare, Rewind, Clues, Report, Chai, EndCard } from "./scenes/Scenes";

export type EpisodeProps = { episode: EpisodeData; audioSeconds: number };

/** SVG filters used by the glitch and the VHS rewind */
const Filters = () => <svg width={0} height={0} style={{ position: "absolute" }}>
  <filter id="rgbsplit"><feOffset in="SourceGraphic" dx={-8} dy={0} result="r" /><feOffset in="SourceGraphic" dx={8} dy={0} result="b" />
    <feColorMatrix in="r" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="R" />
    <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="GB" /><feBlend in="R" in2="GB" mode="screen" /></filter>
  <filter id="glitch"><feTurbulence type="fractalNoise" baseFrequency="0.002 0.08" numOctaves={1} seed={3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={60} xChannelSelector="R" yChannelSelector="G" /></filter>
</svg>;

export const Episode: React.FC<EpisodeProps> = ({ episode, audioSeconds }) => {
  const T = scaleTimings(audioSeconds), t = useCurrentFrame() / FPS;
  // which scene is on screen; neighbours cross-fade over a few frames where it reads better than a cut
  const scenes: [number, number, React.FC<{ t: number }>][] = [
    [0, T.temptation, ColdOpenAndAttack], [T.temptation, T.freeze, Temptation], [T.freeze, T.nightmare, Freeze], [T.nightmare, T.rewind, Nightmare],
    [T.rewind, T.clues, Rewind], [T.clues, T.report, Clues], [T.report, T.sip, Report], [T.sip, T.endCard, Chai], [T.endCard, 1e9, EndCard],
  ];
  const fadeIn = (a: number) => ease(prog(t, a, a + 0.25));
  return <EpisodeCtx.Provider value={{ ep: episode, T }}>
    <AbsoluteFill style={{ background: "#000" }}>
      <Filters />
      {scenes.map(([a, b, S], i) => {
        if (t < a || t >= b + (i < scenes.length - 1 ? 0.25 : 0)) return null;
        const fade = i === 0 || [2, 3, 4].includes(i) ? 1 : fadeIn(a);   // freeze, nightmare and rewind cut hard on purpose
        const leaving = t >= b; if (leaving) return null;
        return <AbsoluteFill key={i} style={{ opacity: fade }}><S t={t} /></AbsoluteFill>;
      })}
      <Watermark text={episode.watermark} />
      <Audio src={staticFile(episode.audio)} />
      {cueSheet(episode, T).map((c, i) => <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={FPS * 3} layout="none"><Audio src={staticFile(`sfx/${SFX_FILES[c.name]}`)} volume={c.volume} /></Sequence>)}
    </AbsoluteFill>
  </EpisodeCtx.Provider>;
};
