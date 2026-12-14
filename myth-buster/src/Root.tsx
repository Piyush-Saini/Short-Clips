// Compositions. Each Myth Buster video = one episode JSON + one voice-over. Its length is measured from the audio
// (getAudioDurationInSeconds) and every timing in src/timings.ts is scaled to it.
import React from "react";
import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { Video, type VideoProps } from "./Video";
import { FPS, makeTimings } from "./timings";
import { checkAssets, optionalAssets } from "./assets";
import type { Episode } from "./episodes/types";
import manufacturerMyth from "./episodes/manufacturer-myth.json";

const metadata: CalculateMetadataFunction<VideoProps> = async ({ props }) => {
  const audioSeconds = await getAudioDurationInSeconds(staticFile(props.episode.audio));
  const available = await checkAssets(optionalAssets(props.episode));
  const T = makeTimings(audioSeconds);
  const seconds = props.testPass ? T.s4.end : T.total;
  return { durationInFrames: Math.ceil(seconds * FPS), props: { ...props, audioSeconds, available } };
};

const EPISODES: Episode[] = [manufacturerMyth as Episode];

export const Root: React.FC = () => (
  <>
    {EPISODES.map((ep) => (
      <React.Fragment key={ep.id}>
        <Composition
          id={ep.compositionId} component={Video} width={1080} height={1920} fps={FPS} durationInFrames={FPS * 86}
          defaultProps={{ episode: ep, audioSeconds: 84, available: [] }} calculateMetadata={metadata}
        />
        {/* test pass: characters + Scenes 1–4 only */}
        <Composition
          id={`${ep.compositionId}Test`} component={Video} width={1080} height={1920} fps={FPS} durationInFrames={FPS * 28}
          defaultProps={{ episode: ep, audioSeconds: 84, available: [], testPass: true }} calculateMetadata={metadata}
        />
      </React.Fragment>
    ))}
  </>
);
