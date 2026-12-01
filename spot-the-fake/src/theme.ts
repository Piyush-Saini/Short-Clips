import { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import type { Episode } from "./episodes/types";
import { FPS, scaleTimings } from "./timings";

export const { fontFamily: POPPINS } = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
export const FONT = `${POPPINS}, "DejaVu Sans", sans-serif`;

export const COL = {
  // office
  officeWall: "#FFF6EA", officeWall2: "#EAF3FF", sky: "#BFE3FF", sun: "#FFE7A3", wood: "#E7C9A0", woodDark: "#C9A57A", plant: "#3FA66B", plantDark: "#2E7D50",
  // hacker den
  navy: "#0B1426", navy2: "#131F38", neon: "#39FF88", neonDim: "#1E8F50",
  // accents
  red: "#EF4444", green: "#22C55E", orange: "#F59E0B", cyan: "#22D3EE",
  ink: "#16202E", grey: "#6B7280", line: "#E5E7EB", white: "#FFFFFF",
};

// ---------------------------------------------------------------- time helpers (seconds)
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-6, b - a));
export const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x: number) => clamp(x) ** 3;
/** a spring from 0 to 1 with a soft overshoot; s = seconds since it started */
export const spring = (s: number, k = 10, damp = 6) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(k * s));
/** a deterministic pseudo-random in [0, 1) from an integer seed */
export const rand = (seed: number) => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
/** characters of `text` shown by a typewriter running from a to b (seconds) */
export const typed = (text: string, t: number, a: number, b: number) => text.slice(0, Math.round(text.length * prog(t, a, b)));

// ---------------------------------------------------------------- episode context
export type Ctx = { ep: Episode; T: ReturnType<typeof scaleTimings> };
export const EpisodeCtx = createContext<Ctx | null>(null);
export const useEpisode = () => { const c = useContext(EpisodeCtx); if (!c) throw new Error("no episode"); return c; };
/** absolute episode time in seconds (scenes are not wrapped in offset Sequences, so this is the global clock) */
export const useT = () => useCurrentFrame() / FPS;
