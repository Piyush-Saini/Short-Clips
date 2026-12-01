// One composition per episode, "SpotTheFake-<id>". Its length is measured from the episode's audio file.
import React from "react";
import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { Episode, type EpisodeProps } from "./Episode";
import { EPISODES } from "./episodes";
import { FPS } from "./timings";

export const Root: React.FC = () => <>
  {EPISODES.map((ep) => (
    <Composition
      key={ep.id} id={`SpotTheFake-${ep.id}`} component={Episode} width={1080} height={1920} fps={FPS} durationInFrames={FPS * 55}
      defaultProps={{ episode: ep, audioSeconds: 55 }}
      calculateMetadata={async ({ props }: { props: EpisodeProps }) => {
        const audioSeconds = await getAudioDurationInSeconds(staticFile(props.episode.audio));
        return { durationInFrames: Math.ceil(audioSeconds * FPS), props: { ...props, audioSeconds } };
      }}
    />
  ))}
</>;
