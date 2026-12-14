// Colours, fonts, sizes and small animation helpers shared by every component.
import { loadFont } from "@remotion/google-fonts/Poppins";
import { loadFont as loadHand } from "@remotion/google-fonts/Caveat";
import brand from "./brand.json";

const { fontFamily: POPPINS } = loadFont("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
const { fontFamily: CAVEAT } = loadHand("normal", { weights: ["700"], subsets: ["latin"] });

export const FONT = `${POPPINS}, "DejaVu Sans", sans-serif`;
export const HAND = `${CAVEAT}, cursive`;
export const W = { heading: 700, bubble: 600, body: 500 } as const;

// Placeholder palette from the brief. When public/brand/logo.png exists, tools/sample_logo_colors.py writes its two
// dominant colours to src/brand.json and they replace navy (primary) and teal (accent). Clue Red + the myth gradient stay.
const PLACEHOLDER = { primary: "#0B2545", accent: "#13A89E" };
const b = brand as { hasLogo: boolean; primary?: string; accent?: string };
const primary = b.hasLogo && b.primary ? b.primary : PLACEHOLDER.primary;
const accent = b.hasLogo && b.accent ? b.accent : PLACEHOLDER.accent;

export const C = {
  primary, // headings, strips, box, Mankind side
  accent, // ticks, highlights, Mankind side
  ink: "#0B2545", // body text (navy)
  white: "#FFFFFF",
  teal: "#13A89E",
  red: "#D62828", // clue string, NO stamp, objection accents
  amber: "#F4A261", // magnifier rim, step icon, showcase glow
  bg: "#F5F7FA",
  mythA: "#F72585",
  mythB: "#7209B7",
  grey: "#6B7280",
  line: "#DCE3EC",
  manila: "#E9C98B",
  cork: "#C89B6A",
  shadow: "rgba(11,37,69,0.22)",
};

export const SIZE = {
  W: 1080,
  H: 1920,
  safeTop: 140,
  safeBottom: 180,
  heading: 72,
  headingBig: 96,
  body: 44,
  bubble: 44,
  bubbleLine: 60, // line height of bubble text
  bubbleMaxChars: 32,
  footer: 30,
  footerStrip: 52,
  typeCps: 15, // typewriter speed (chars per second)
  maxTypeCps: 22, // faster than this, a line pops in whole instead of typing
};

// ---------------------------------------------------------------- helpers (all in seconds)
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-6, b - a));
export const easeInOut = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIn = (x: number) => clamp(x) ** 3;
/** 0→1 with a soft overshoot; s = seconds since start */
export const springy = (s: number, k = 11, damp = 6.5) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(k * s));
/** 0→1 overshoot easing on a 0..1 progress */
export const backOut = (x: number, o = 1.8) => { x = clamp(x); const c = o + 1; return 1 + c * Math.pow(x - 1, 3) + o * Math.pow(x - 1, 2); };
export const rand = (seed: number) => { const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
export const mix = (a: string, b2: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b2)];
  return "#" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t))).toString(16).padStart(2, "0")).join("");
};

/** greedy word wrap at ~maxChars per line */
export const wrap = (text: string, maxChars = SIZE.bubbleMaxChars) => {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.split(" ")) {
    if (cur && (cur + " " + word).length > maxChars) { lines.push(cur); cur = word; } else cur = cur ? cur + " " + word : word;
  }
  if (cur) lines.push(cur);
  return lines;
};
