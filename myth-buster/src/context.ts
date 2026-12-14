import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import type { Episode } from "./episodes/types";
import { FPS, type Timings } from "./timings";

export type Ctx = { ep: Episode; T: Timings; has: (path: string) => boolean };
export const EpisodeCtx = createContext<Ctx | null>(null);
export const useEpisode = () => {
  const c = useContext(EpisodeCtx);
  if (!c) throw new Error("useEpisode outside an episode");
  return c;
};
/** the global clock in seconds (scenes are not wrapped in offset Sequences, so every T value is absolute) */
export const useT = () => useCurrentFrame() / FPS;
