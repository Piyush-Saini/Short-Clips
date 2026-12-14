// Scene plumbing shared by OJONETA Part 1 and Part 2: context (episode + timings), Frame, small helpers.
import React, { createContext, useContext } from "react";
import { useT } from "../context";
import type { DItem } from "../components/Bubbles";
import type { Pack } from "../episodes/types";
import { easeOut, prog } from "../theme";

export const OjContext = createContext<{ ep: unknown; T: unknown } | null>(null);
export const useOjCtx = <E, T>() => {
  const c = useContext(OjContext);
  if (!c) throw new Error("used outside an OJONETA video");
  return c as { ep: E; T: T };
};

/** a scene: fades in at span.start, stays rendered until span.end + 0.3 (the next scene fades in over it) */
export const Frame: React.FC<{ span: { start: number; end: number }; children: React.ReactNode; fade?: number }> = ({ span, children, fade = 0.25 }) => {
  const t = useT();
  const { start, end } = span;
  if (t < start || t >= end + 0.3) return null;
  const a = start === 0 ? 1 : easeOut(prog(t, start, start + fade));
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: a }}>{children}</div>;
};

/** give individual bubbles an earlier exit (e.g. to make room for a graphic) */
export const ends = (items: DItem[], e: (number | undefined)[]) => items.map((d, i) => (e[i] !== undefined ? { ...d, end: e[i]! } : d));
export const packOf = (p: { name: string; image: string; band: string; badges: string[] }): Pack => ({ name: p.name, image: p.image, band: p.band, claims: p.badges });
