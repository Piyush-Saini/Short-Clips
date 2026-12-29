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
import ojPart1Json from "./episodes/ojoneta-part1.json";
import ojPart2Json from "./episodes/ojoneta-part2.json";
import type { OjPart1Episode, OjPart2Episode } from "./episodes/types-ojoneta";
import { OjonetaPart1Video, OjonetaPart2Video, OJ1_SFX, OJ2_SFX, type Oj1Props, type Oj2Props } from "./ojoneta/Video";
import { OJ_FPS } from "./timings-ojoneta-common";
import { makeOj1Timings } from "./timings-ojoneta-part1";
import { makeOj2Timings } from "./timings-ojoneta-part2";
import { ojOptionalAssets } from "./assets";
import { RootsRegional, FPS as RG_FPS, type Anchors } from "./regional/RootsRegional";
import { Cast as RapportCast } from "./rapport/Cast";
import { RapportRecognition, rapportMetadata, FPS as RR_FPS, type RapportProps } from "./rapport/Rapport";
import anchorsTa from "./regional/lang/anchors-ta.json";
import anchorsTe from "./regional/lang/anchors-te.json";
import anchorsMl from "./regional/lang/anchors-ml.json";
import anchorsKn from "./regional/lang/anchors-kn.json";
import anchorsBn from "./regional/lang/anchors-bn.json";

const REGIONAL: Anchors[] = [anchorsTa, anchorsTe, anchorsMl, anchorsKn, anchorsBn] as Anchors[];
const LANG_NAME: Record<string, string> = { ta: "Tamil", te: "Telugu", ml: "Malayalam", kn: "Kannada", bn: "Bengali" };

// OJONETA parts: length = measured voice-over + 4 s hold
const oj1Metadata: CalculateMetadataFunction<Oj1Props> = async ({ props }) => {
  const audioSeconds = await getAudioDurationInSeconds(staticFile(props.episode.audio));
  const available = await checkAssets(ojOptionalAssets(props.episode, OJ1_SFX));
  return { durationInFrames: Math.ceil(makeOj1Timings(audioSeconds).total * OJ_FPS), props: { ...props, audioSeconds, available } };
};
const oj2Metadata: CalculateMetadataFunction<Oj2Props> = async ({ props }) => {
  const audioSeconds = await getAudioDurationInSeconds(staticFile(props.episode.audio));
  const available = await checkAssets(ojOptionalAssets(props.episode, OJ2_SFX));
  return { durationInFrames: Math.ceil(makeOj2Timings(audioSeconds).total * OJ_FPS), props: { ...props, audioSeconds, available } };
};
const ojPart1 = ojPart1Json as OjPart1Episode;
const ojPart2 = ojPart2Json as OjPart2Episode;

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
    <Composition id="RapportCast" component={RapportCast} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="RapportRecognitionHI" component={RapportRecognition} calculateMetadata={rapportMetadata} defaultProps={{ lang: "hi" } as RapportProps} durationInFrames={300} fps={RR_FPS} width={1080} height={1920} />
    <Composition id="RapportRecognitionEN" component={RapportRecognition} calculateMetadata={rapportMetadata} defaultProps={{ lang: "en" } as RapportProps} durationInFrames={300} fps={RR_FPS} width={1080} height={1920} />
    <Composition id="RapportStyleTest" component={RapportRecognition} calculateMetadata={rapportMetadata} defaultProps={{ lang: "hi", segments: [[0, 4.75], [19.5, 21.4], [22.6, 27.2]] } as RapportProps} durationInFrames={300} fps={RR_FPS} width={1080} height={1920} />
    {/* Roots Mankind "Same Training" (Moxiforce-CV): regional-language versions */}
    {REGIONAL.map((a) => (
      <Composition key={a.lang} id={`RootsSameTraining${LANG_NAME[a.lang]}`} component={RootsRegional} width={1080} height={1920} fps={RG_FPS}
        durationInFrames={Math.round(a.length * RG_FPS)} defaultProps={{ anchors: a }} />
    ))}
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
    {/* OJONETA in two parts (own story structure, same kit) */}
    <Composition
      id={ojPart1.compositionId} component={OjonetaPart1Video} width={1080} height={1920} fps={OJ_FPS} durationInFrames={OJ_FPS * 68}
      defaultProps={{ episode: ojPart1, audioSeconds: 64, available: [] }} calculateMetadata={oj1Metadata}
    />
    <Composition
      id={ojPart2.compositionId} component={OjonetaPart2Video} width={1080} height={1920} fps={OJ_FPS} durationInFrames={OJ_FPS * 126}
      defaultProps={{ episode: ojPart2, audioSeconds: 122, available: [] }} calculateMetadata={oj2Metadata}
    />
  </>
);
