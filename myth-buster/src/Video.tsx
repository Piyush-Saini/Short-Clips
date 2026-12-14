// The full video: voice-over, music, SFX, the scenes, and the persistent overlays (step label, logo, footer).
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { EpisodeCtx, useEpisode, useT } from "./context";
import type { Episode } from "./episodes/types";
import { FPS, makeTimings } from "./timings";
import { C } from "./theme";
import { cueSheet } from "./sfx";
import { Footer, Logo, StepLabel } from "./components/Labels";
import { CabinScene, ChemistScene, ClosingScene, EndCardScene, HookScene, PrescriptionScene, ProofScene, ReceptionScene, StreetScene, WaitingScene } from "./scenes/Scenes";

export type VideoProps = { episode: Episode; audioSeconds: number; available: string[]; testPass?: boolean };

const f = (s: number) => Math.round(s * FPS);

const Overlays: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const fromS2 = t >= T.s2.start;
  return (
    <>
      <StepLabel steps={ep.steps} changes={[T.s2.step, T.s4.step, T.s6.step, T.s7.step, T.s9.step]} t={t} hideAt={T.s11.start} />
      {fromS2 && t < T.s12.start && <Logo />}
      {fromS2 && <Footer text={ep.footer} />}
    </>
  );
};

const Sound: React.FC<{ total: number }> = ({ total }) => {
  const { ep, T, has } = useEpisode();
  return (
    <>
      <Audio src={staticFile(ep.audio)} />
      {has(ep.music) && (
        <Audio
          src={staticFile(ep.music)} loop
          volume={(fr) => 0.08 * interpolate(fr, [0, FPS, f(total) - 2 * FPS, f(total)], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      )}
      {cueSheet(T, ep).filter((c) => has(`sfx/${c.file}`) && c.at < total).map((c, i) => (
        <Sequence key={i} from={f(c.at)} durationInFrames={c.duration ? Math.max(1, f(c.duration)) : undefined} layout="none">
          <Audio src={staticFile(`sfx/${c.file}`)} volume={c.volume} loop={c.loop} />
        </Sequence>
      ))}
    </>
  );
};

export const Video: React.FC<VideoProps> = ({ episode, audioSeconds, available, testPass }) => {
  const T = makeTimings(audioSeconds);
  const set = new Set(available);
  const total = testPass ? T.s4.end : T.total;
  return (
    <EpisodeCtx.Provider value={{ ep: episode, T, has: (p) => set.has(p) }}>
      <AbsoluteFill style={{ background: C.bg }}>
        <HookScene />
        <StreetScene />
        <ChemistScene />
        <WaitingScene />
        {!testPass && (
          <>
            <ReceptionScene />
            <CabinScene part="pitch" />
            <CabinScene part="objection" />
            <CabinScene part="turn" />
            <ProofScene />
            <PrescriptionScene />
            <ClosingScene />
            <EndCardScene />
          </>
        )}
        <Overlays />
        <Sound total={total} />
      </AbsoluteFill>
    </EpisodeCtx.Provider>
  );
};
