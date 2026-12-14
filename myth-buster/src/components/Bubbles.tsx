// SpeechBubble (spring pop-in + typewriter + tail at the speaker), the BubbleStack that keeps at most two on screen,
// and the cloud ThoughtBubble.
import React from "react";
import { C, FONT, SIZE, W, backOut, clamp, easeOut, prog, wrap } from "../theme";
import type { Line, Speaker } from "../episodes/types";

// ------------------------------------------------------------------ text width estimate for Poppins
const CW: Record<string, number> = { " ": 0.27, i: 0.26, l: 0.26, j: 0.27, I: 0.3, t: 0.38, f: 0.36, r: 0.4, m: 0.88, w: 0.8, M: 0.92, W: 0.98, "…": 0.75, "—": 0.95 };
export const textWidth = (s: string, size: number) => {
  let w = 0;
  for (const ch of s) {
    if (CW[ch] !== undefined) w += CW[ch];
    else if (/[A-Z]/.test(ch)) w += 0.7;
    else if (/[a-z]/.test(ch)) w += 0.58;
    else if (/[0-9]/.test(ch)) w += 0.62;
    else w += 0.32;
  }
  return w * size * 1.13;
};

// ------------------------------------------------------------------ dialogue timing
export type DItem = { line: Line; start: number; typeEnd: number; talkEnd: number; end: number };

/**
 * Turns lines + start times into items. Text types at SIZE.typeCps (15 chars/s). A line may keep typing until the
 * bubble that will push it off screen (two lines later) arrives. If even that is too short to type calmly
 * (> SIZE.maxTypeCps), the whole line pops in at once and simply stays readable, instead of racing.
 */
export const dialogue = (lines: Line[], starts: number[], end: number): DItem[] =>
  lines.map((line, i) => {
    const start = starts[i];
    const cap = i + 2 < starts.length ? starts[i + 2] - 0.6 - start : end - 0.3 - start;
    const natural = line.text.length / SIZE.typeCps;
    const fits = natural <= cap;
    const calm = line.text.length / Math.max(0.1, cap) <= SIZE.maxTypeCps;
    const dur = fits ? natural : calm ? cap : 0.35;
    return { line, start, typeEnd: start + 0.12 + dur, talkEnd: start + 0.12 + Math.min(natural, Math.max(0.6, cap)), end };
  });

export const isTalking = (items: DItem[], t: number, who: Speaker) => items.some((d) => d.line.speaker === who && t >= d.start + 0.1 && t < d.talkEnd);
/** expression of the latest started line of this speaker (from the JSON), else fallback */
export const exprOf = <E extends string>(items: DItem[], t: number, who: Speaker, fallback: E): E => {
  let e: string | undefined;
  for (const d of items) if (d.line.speaker === who && t >= d.start && d.line.expression) e = d.line.expression;
  return (e as E) ?? fallback;
};

// ------------------------------------------------------------------ SpeechBubble
const BORDER: Record<Speaker, string> = { mr: C.accent, chemist: C.amber, doctor: C.ink, receptionist: "#E56B8A", manager: C.primary };
const PAD_X = 34;
const PAD_Y = 22;

export const bubbleSize = (text: string) => {
  const lines = wrap(text);
  const w = Math.max(...lines.map((l) => textWidth(l, SIZE.bubble))) + PAD_X * 2;
  return { lines, w: Math.max(170, Math.min(SIZE.W - 100, w)), h: lines.length * SIZE.bubbleLine + PAD_Y * 2 };
};

export const SpeechBubble: React.FC<{
  speaker: Speaker; text: string; start: number; typeEnd: number; t: number;
  left: number; top: number; target: [number, number]; opacity?: number; side?: "left" | "right";
}> = ({ speaker, text, start, typeEnd, t, left, top, target, opacity = 1 }) => {
  const { lines, w, h } = bubbleSize(text);
  const pop = backOut(prog(t, start, start + 0.28), 2.2);
  const shown = Math.floor(text.length * prog(t, start + 0.1, typeEnd));
  // tail
  const bx = clamp(target[0], left + 60, left + w - 60);
  const by = top + h - 2;
  const dx = target[0] - bx;
  const dy = Math.max(10, target[1] - by);
  const d = Math.hypot(dx, dy);
  const len = Math.min(72, Math.max(20, d - 30));
  const tip: [number, number] = [bx + (dx / d) * len, by + (dy / d) * len];
  const tail = `M ${bx - 24} ${by - 6} L ${tip[0]} ${tip[1]} L ${bx + 24} ${by - 6} Z`;
  const ox = tip[0] - left;
  const oy = tip[1] - top;
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SIZE.W, height: SIZE.H, opacity, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left, top, width: w, height: h, transform: `scale(${pop})`, transformOrigin: `${ox}px ${oy}px` }}>
        <svg style={{ position: "absolute", left: -left, top: -top, width: SIZE.W, height: SIZE.H, overflow: "visible" }}>
          <g style={{ filter: `drop-shadow(0 8px 14px ${C.shadow})` }}>
            <rect x={left} y={top} width={w} height={h} rx={34} fill={C.white} stroke={BORDER[speaker]} strokeWidth={5} />
            <path d={tail} fill={C.white} stroke={BORDER[speaker]} strokeWidth={5} strokeLinejoin="round" />
            <path d={`M ${bx - 20} ${by - 9} L ${tip[0]} ${tip[1] - 6} L ${bx + 20} ${by - 9} Z`} fill={C.white} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: PAD_X, top: PAD_Y, fontFamily: FONT, fontWeight: W.bubble, fontSize: SIZE.bubble, lineHeight: `${SIZE.bubbleLine}px`, color: C.ink, whiteSpace: "nowrap" }}>
          {lines.map((ln, i) => {
            const from = used;
            used += ln.length + 1;
            const vis = ln.slice(0, clamp(shown - from, 0, ln.length));
            return (
              <div key={i} style={{ position: "relative" }}>
                <span style={{ visibility: "hidden" }}>{ln}</span>
                <span style={{ position: "absolute", left: 0, top: 0 }}>{vis}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Lays out a conversation: the newest bubble sits with its bottom edge on baseY, the previous one above it;
 * a third pushes the oldest out (max 2 on screen). Speakers on the "left" align left, "right" align right.
 */
export const BubbleStack: React.FC<{
  items: DItem[]; t: number; baseY: number;
  targets: Partial<Record<Speaker, [number, number]>>;
  sides: Partial<Record<Speaker, "left" | "right" | "center">>;
  margin?: number; gap?: number;
}> = ({ items, t, baseY, targets, sides, margin = 56, gap = 30 }) => {
  const started = items.filter((d) => t >= d.start && t < d.end);
  if (!started.length) return null;
  const n = started.length;
  const newest = started[n - 1];
  const prev = n >= 2 ? started[n - 2] : null;
  const gone = n >= 3 ? started[n - 3] : null;
  const move = easeOut(prog(t, newest.start, newest.start + 0.3));
  const hNew = bubbleSize(newest.line.text).h;
  const xFor = (d: DItem) => {
    const { w } = bubbleSize(d.line.text);
    const side = sides[d.line.speaker] ?? "left";
    return side === "left" ? margin : side === "right" ? SIZE.W - margin - w : (SIZE.W - w) / 2;
  };
  const out: React.ReactNode[] = [];
  const draw = (d: DItem, bottom: number, opacity: number) => {
    const { h } = bubbleSize(d.line.text);
    out.push(
      <SpeechBubble
        key={d.start}
        speaker={d.line.speaker} text={d.line.text} start={d.start} typeEnd={d.typeEnd} t={t}
        left={xFor(d)} top={bottom - h} target={targets[d.line.speaker] ?? [SIZE.W / 2, SIZE.H]} opacity={opacity}
      />,
    );
  };
  if (prev) {
    const hPrev = bubbleSize(prev.line.text).h;
    const prevBottomFrom = baseY;
    const prevBottomTo = baseY - hNew - gap;
    const prevBottom = prevBottomFrom + (prevBottomTo - prevBottomFrom) * move;
    if (gone && move < 0.45) draw(gone, baseY - hPrev - gap - 80 * move, 1 - clamp(move * 2.5));
    draw(prev, prevBottom, 1);
  }
  draw(newest, baseY, 1);
  return <>{out}</>;
};

// ------------------------------------------------------------------ ThoughtBubble
export const ThoughtBubble: React.FC<{
  cx: number; cy: number; w: number; h: number; from: [number, number]; expand: number; children?: React.ReactNode; t: number;
}> = ({ cx, cy, w, h, from, expand, children }) => {
  if (expand <= 0) return null;
  const e = backOut(expand, 1.4);
  // puffs around the rounded rectangle
  const puffs: [number, number, number][] = [];
  const nx = 7, ny = 5;
  for (let i = 0; i <= nx; i++) {
    const x = cx - w / 2 + (w * i) / nx;
    const r = 56 + ((i * 37) % 3) * 8;
    puffs.push([x, cy - h / 2, r], [x, cy + h / 2, r]);
  }
  for (let j = 1; j < ny; j++) {
    const y = cy - h / 2 + (h * j) / ny;
    const r = 54 + ((j * 23) % 3) * 8;
    puffs.push([cx - w / 2, y, r], [cx + w / 2, y, r]);
  }
  const ox = from[0];
  const oy = from[1];
  const trail = [0.2, 0.42, 0.66].map((k, i) => ({ x: ox + (cx - ox) * k * 0.9, y: oy + (cy + h / 2 + 50 - oy) * k, r: 14 + i * 10, a: prog(expand, i * 0.12, i * 0.12 + 0.2) }));
  const bodyA = prog(expand, 0.3, 1);
  const s = 0.2 + 0.8 * backOut(bodyA, 1.4);
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <svg width={SIZE.W} height={SIZE.H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g style={{ filter: `drop-shadow(0 10px 18px ${C.shadow})` }}>
          {trail.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r * c.a} fill={C.white} stroke={C.ink} strokeOpacity={0.25} strokeWidth={4} />)}
          <g transform={`translate(${cx} ${cy + h / 2}) scale(${s}) translate(${-cx} ${-(cy + h / 2)})`} opacity={clamp(bodyA * 3)}>
            {puffs.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + 4} fill={C.ink} fillOpacity={0.18} />)}
            {puffs.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill={C.white} />)}
            <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} fill={C.white} />
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `scale(${s})`, transformOrigin: `50% 100%`, opacity: clamp((e - 0.5) * 3) }}>
        {children}
      </div>
    </div>
  );
};
