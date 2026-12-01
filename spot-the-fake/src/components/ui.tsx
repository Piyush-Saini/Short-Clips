// Reusable building blocks for every episode. They take the time `t` (seconds) as a prop rather than reading
// the frame themselves, so a scene can be frozen (FreezeFrame) or played backwards (VHSRewind) just by
// handing it a different clock.
import React from "react";
import { AbsoluteFill } from "remotion";
import { COL, FONT, clamp, ease, easeOut, lerp, prog, spring, typed } from "../theme";
import type { Email, EmailField } from "../episodes/types";

// ---------------------------------------------------------------- SpeechBubble
export const SpeechBubble: React.FC<{
  text: string; t: number; from: number; to: number; x: number; y: number; w: number;
  variant: "office" | "den"; tail?: "down" | "up" | "left" | "right"; tailAt?: number; size?: number; out?: number; full?: boolean;
}> = ({ text, t, from, to, x, y, w, variant, tail = "down", tailAt = 0.5, size = 42, out, full }) => {
  if (t < from - 0.05 || (out !== undefined && t > out + 0.3)) return null;
  const k = spring(t - from + 0.05, 13, 7) * (out !== undefined ? 1 - ease(prog(t, out, out + 0.3)) : 1);
  const den = variant === "den", shown = full ? text : typed(text, t, from + 0.05, to);
  const bg = den ? "#0B1426" : "#FFFFFF", bd = den ? COL.neon : "#CBD5E1", fg = den ? COL.neon : COL.ink;
  const tailStyle: React.CSSProperties = { position: "absolute", width: 0, height: 0 };
  const tl = tail === "down" ? { ...tailStyle, left: `${tailAt * 100}%`, bottom: -30, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderTop: `32px solid ${bd}`, transform: "translateX(-50%)" }
    : tail === "up" ? { ...tailStyle, left: `${tailAt * 100}%`, top: -30, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: `32px solid ${bd}`, transform: "translateX(-50%)" }
    : tail === "left" ? { ...tailStyle, top: `${tailAt * 100}%`, left: -30, borderTop: "18px solid transparent", borderBottom: "18px solid transparent", borderRight: `32px solid ${bd}`, transform: "translateY(-50%)" }
    : { ...tailStyle, top: `${tailAt * 100}%`, right: -30, borderTop: "18px solid transparent", borderBottom: "18px solid transparent", borderLeft: `32px solid ${bd}`, transform: "translateY(-50%)" };
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${k})`, transformOrigin: tail === "down" ? `${tailAt * 100}% 110%` : tail === "up" ? `${tailAt * 100}% -10%` : "50% 50%", zIndex: 20 }}>
    <div style={{ position: "relative", background: bg, border: `5px solid ${bd}`, borderRadius: 34, padding: "22px 28px", boxShadow: den ? `0 0 28px ${COL.neon}55` : "0 10px 30px rgba(15,23,42,0.18)",
      fontFamily: den ? `"DejaVu Sans Mono", monospace` : FONT, fontWeight: den ? 700 : 600, fontSize: size, lineHeight: 1.25, color: fg, minHeight: size * 1.25 }}>
      {/* the full text sets the size; the typed part is drawn over it, so the bubble never jumps as it types */}
      <span style={{ visibility: "hidden" }}>{text}</span>
      <span style={{ position: "absolute", left: 28, top: 22, right: 28 }}>{shown}{!full && shown.length < text.length && <span style={{ opacity: 0.6 }}>▍</span>}</span>
      <div style={tl} />
    </div>
  </div>;
};

// ---------------------------------------------------------------- SplitScreen
export const SplitScreen: React.FC<{ left: React.ReactNode; right: React.ReactNode; t: number; dividerTop?: number }> = ({ left, right, t, dividerTop = 0 }) => (
  <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: 1920, overflow: "hidden" }}>{left}</div>
    <div style={{ position: "absolute", left: 540, top: 0, width: 540, height: 1920, overflow: "hidden" }}>{right}</div>
    <div style={{ position: "absolute", left: 537, top: dividerTop, width: 6, height: 1920 - dividerTop, background: `linear-gradient(${COL.cyan}, #fff, ${COL.neon})`,
      boxShadow: `0 0 ${22 + 8 * Math.sin(t * 4)}px ${COL.cyan}, 0 0 6px #fff` }} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- envelope icon
export const Envelope: React.FC<{ size: number; color?: string; flap?: string }> = ({ size, color = "#fff", flap = COL.cyan }) => (
  <svg width={size} height={size * 0.7} viewBox="0 0 100 70" style={{ display: "block" }}>
    <rect x={2} y={2} width={96} height={66} rx={8} fill={color} stroke={flap} strokeWidth={4} />
    <path d="M4 6 L50 40 L96 6" fill="none" stroke={flap} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

// ---------------------------------------------------------------- FlyingEmail (arc across the divider)
export const FlyingEmail: React.FC<{ t: number; from: number; to: number; a: [number, number]; b: [number, number] }> = ({ t, from, to, a, b }) => {
  if (t < from || t > to + 0.2) return null;
  const p = ease(prog(t, from, to)), c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 520];
  const pt = (q: number) => [lerp(lerp(a[0], c[0], q), lerp(c[0], b[0], q), q), lerp(lerp(a[1], c[1], q), lerp(c[1], b[1], q), q)];
  const [x, y] = pt(p), [x2, y2] = pt(Math.min(1, p + 0.02)), ang = Math.atan2(y2 - y, x2 - x) * 57.3, s = lerp(0.6, 1.3, Math.sin(p * Math.PI)) * (t > to ? 1 - prog(t, to, to + 0.2) : 1);
  return <>
    {Array.from({ length: 8 }, (_, i) => { const q = Math.max(0, p - i * 0.025), [tx, ty] = pt(q); return <div key={i} style={{ position: "absolute", left: tx - 8, top: ty - 8, width: 16, height: 16, borderRadius: 8, background: i % 2 ? COL.cyan : COL.neon, opacity: (1 - i / 8) * 0.7, zIndex: 30 }} />; })}
    <div style={{ position: "absolute", left: x - 70, top: y - 49, transform: `rotate(${ang * 0.3}deg) scale(${s})`, filter: `drop-shadow(0 0 18px ${COL.neon})`, zIndex: 31 }}><Envelope size={140} /></div>
  </>;
};

// ---------------------------------------------------------------- InboxPing
export const InboxPing: React.FC<{ t: number; at: number; badge: string; sender: string; subject: string; x: number; y: number; w: number }> = ({ t, at, badge, sender, subject, x, y, w }) => {
  if (t < at) return null; const k = spring(t - at, 11, 7);
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateX(${(1 - k) * 560}px)`, background: "#fff", borderRadius: 26, boxShadow: "0 14px 34px rgba(15,23,42,0.25)",
    display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", fontFamily: FONT, zIndex: 25 }}>
    <div style={{ width: 76, height: 76, borderRadius: 38, background: COL.ink, color: "#fff", fontWeight: 800, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{badge}</div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontWeight: 700, fontSize: 40, color: COL.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{sender}</div>
      <div style={{ fontWeight: 500, fontSize: 40, color: COL.grey, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{subject}</div>
    </div>
  </div>;
};

// ---------------------------------------------------------------- Cursor
export const CursorIcon: React.FC<{ press?: number }> = ({ press = 0 }) => (
  <svg width={64} height={84} viewBox="0 0 32 42" style={{ display: "block", transform: `scale(${1 - press * 0.12})`, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))" }}>
    <path d="M2 2 L2 32 L10 25 L16 39 L22 36 L16 23 L27 23 Z" fill="#fff" stroke="#111827" strokeWidth={2.4} strokeLinejoin="round" />
  </svg>
);
/** a pointer at (x, y) inside its container; clicks = times (seconds) of clicks, each with a ripple */
export const Cursor: React.FC<{ x: number; y: number; t: number; clicks?: number[]; ripple?: string }> = ({ x, y, t, clicks = [], ripple = COL.cyan }) => {
  const last = clicks.filter((c) => t >= c).pop(), since = last === undefined ? 9 : t - last, press = since < 0.18 ? Math.sin((since / 0.18) * Math.PI) : 0;
  return <div style={{ position: "absolute", left: x, top: y, zIndex: 60, pointerEvents: "none" }}>
    {since < 0.6 && [0, 1].map((i) => { const q = prog(since, i * 0.1, 0.5 + i * 0.1); return <div key={i} style={{ position: "absolute", left: -60 * q, top: -60 * q, width: 120 * q, height: 120 * q, borderRadius: "50%", border: `6px solid ${ripple}`, opacity: 1 - q }} />; })}
    <CursorIcon press={press} />
  </div>;
};
/** eased point along a polyline of [x, y] points at progress p */
export const along = (pts: [number, number][], p: number): [number, number] => {
  const q = ease(p) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i;
  return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
};

// ---------------------------------------------------------------- ClueCircle (wraps the target text)
export type MarkState = { n: number; p: number; label?: string; labelSide?: "above" | "below"; labelAlign?: "left" | "right" | "center"; magnify?: string };
export const ClueCircle: React.FC<{ m: MarkState; children: React.ReactNode; block?: boolean }> = ({ m, children, block }) => {
  const draw = ease(prog(m.p, 0, 0.35)), lab = spring(Math.max(0, m.p - 0.3) * 1.2, 11, 7), r = 100;
  const labelPos: React.CSSProperties = m.labelSide === "below" ? { top: "100%", marginTop: 34 } : { bottom: "100%", marginBottom: 34 };
  const align: React.CSSProperties = m.labelAlign === "right" ? { right: -10 } : m.labelAlign === "center" ? { left: "50%", transform: `translateX(-50%) scale(${lab})` } : { left: -10 };
  return <span style={{ position: "relative", display: block ? "block" : "inline-block", zIndex: 5 }}>
    {children}
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: -22, top: -16, width: "calc(100% + 44px)", height: "calc(100% + 32px)", overflow: "visible", pointerEvents: "none" }}>
      <ellipse cx={50} cy={50} rx={49} ry={46} fill="none" stroke={COL.red} strokeWidth={4} vectorEffect="non-scaling-stroke" strokeDasharray={`${r * 3.2} ${r * 3.2}`} strokeDashoffset={(1 - draw) * r * 3.2} pathLength={r * 3.2}
        style={{ strokeWidth: 7 }} transform="rotate(-8 50 50)" />
    </svg>
    {m.p > 0.1 && <span style={{ position: "absolute", left: -46, top: -42, width: 56, height: 56, borderRadius: 28, background: COL.red, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 34,
      display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${spring(m.p - 0.1, 14, 7)})`, boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }}>{m.n}</span>}
    {m.label && m.p > 0.3 && <span style={{ position: "absolute", ...labelPos, ...align, transform: align.transform ?? `scale(${lab})`, transformOrigin: "left center", whiteSpace: "nowrap", background: COL.red, color: "#fff",
      fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: "10px 26px", borderRadius: 40, boxShadow: "0 8px 20px rgba(239,68,68,0.4)", zIndex: 40 }}>{m.label}</span>}
    {m.magnify && m.p > 0.25 && <Magnifier word={m.magnify} k={spring(m.p - 0.25, 10, 6.5)} />}
  </span>;
};

// ---------------------------------------------------------------- Magnifier (rn ≠ m)
export const Magnifier: React.FC<{ word: string; k: number }> = ({ word, k }) => {
  const i = word.indexOf("rn"), parts = i >= 0 ? [word.slice(0, i), "rn", word.slice(i + 2)] : [word, "", ""];
  return <span style={{ position: "absolute", left: 0, top: "100%", marginTop: 30, transform: `scale(${k})`, transformOrigin: "20% 0", zIndex: 45 }}>
    <span style={{ position: "relative", display: "block", width: 540, height: 320, borderRadius: 160, whiteSpace: "nowrap", background: "#F8FAFC", border: "12px solid #334155", boxShadow: "0 18px 40px rgba(0,0,0,0.35), inset 0 0 30px rgba(34,211,238,0.25)",
      fontFamily: FONT, fontWeight: 700, textAlign: "center", overflow: "hidden" }}>
      <span style={{ display: "block", marginTop: 50, fontSize: 96, color: COL.ink, letterSpacing: 2 }}>{parts[0]}<span style={{ color: COL.red, textDecoration: "underline" }}>{parts[1]}</span>{parts[2]}</span>
      <span style={{ display: "block", fontSize: 48, color: COL.red, fontWeight: 800 }}>rn ≠ m</span>
    </span>
    <span style={{ position: "absolute", right: 18, bottom: -86, width: 34, height: 120, borderRadius: 16, background: "#334155", transform: "rotate(-40deg)" }} />
  </span>;
};

// ---------------------------------------------------------------- HoverReveal (tooltip showing the real link)
export const HoverReveal: React.FC<{ link: string; k: number }> = ({ link, k }) => k <= 0 ? null : (
  <span style={{ position: "absolute", left: "50%", bottom: "100%", marginBottom: 26, transform: `translateX(-50%) scale(${k})`, transformOrigin: "50% 100%", zIndex: 50, whiteSpace: "nowrap",
    background: "#111827", color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 40, padding: "16px 26px", borderRadius: 18, border: `4px solid ${COL.red}`, boxShadow: "0 12px 30px rgba(0,0,0,0.35)", display: "flex", alignItems: "center", gap: 14 }}>
    <svg width={40} height={40} viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" fill="none" stroke={COL.cyan} strokeWidth={2.4} strokeLinecap="round" /></svg>
    <span style={{ color: COL.orange }}>{link}</span>
    <span style={{ position: "absolute", left: "50%", top: "100%", transform: "translateX(-50%)", borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: `18px solid ${COL.red}` }} />
  </span>
);

// ---------------------------------------------------------------- EmailCard
export type CardMarks = Partial<Record<EmailField, { match: string[]; m: MarkState }>>;
const markText = (text: string, spec?: { match: string[]; m: MarkState }) => {
  if (!spec) return text;
  if (!spec.match.length) return <ClueCircle m={spec.m}>{text}</ClueCircle>;
  const out: React.ReactNode[] = []; let rest = text, first = true, k = 0;
  while (rest.length) {
    let best = -1, word = "";
    for (const w of spec.match) { const i = rest.indexOf(w); if (i >= 0 && (best < 0 || i < best)) { best = i; word = w; } }
    if (best < 0) { out.push(rest); break; }
    out.push(rest.slice(0, best));
    out.push(<ClueCircle key={k++} m={first ? spec.m : { ...spec.m, label: undefined, magnify: undefined }}>{word}</ClueCircle>);
    first = false; rest = rest.slice(best + word.length);
  }
  return out;
};
export const EmailCard: React.FC<{
  email: Email; width: number; scale?: number; marks?: CardMarks; toolbar?: boolean;
  buttonSlot?: React.ReactNode; forwardSlot?: React.ReactNode; hover?: number; style?: React.CSSProperties; badgeColor?: string;
}> = ({ email: e, width, scale = 1, marks = {}, toolbar, buttonSlot, forwardSlot, hover = 0, style, badgeColor = COL.ink }) => {
  const fs = (n: number) => Math.round(n * scale), name = e.from.replace(/\s*<.*$/, ""), addr = (/<(.*)>/.exec(e.from) ?? ["", e.from])[1];
  const fromText = `${name} <${addr}>`;
  return <div style={{ width, background: "#fff", borderRadius: fs(30), boxShadow: "0 24px 60px rgba(15,23,42,0.28)", fontFamily: FONT, color: COL.ink, position: "relative", ...style }}>
    {toolbar && <div style={{ display: "flex", gap: fs(16), padding: `${fs(18)}px ${fs(28)}px`, borderBottom: `2px solid ${COL.line}`, background: "#F8FAFC", borderRadius: `${fs(30)}px ${fs(30)}px 0 0` }}>
      {["Reply", "Forward", "Delete"].map((b) => <span key={b} style={{ position: "relative", fontSize: fs(40), fontWeight: 600, padding: `${fs(6)}px ${fs(22)}px`, borderRadius: fs(14), background: "#fff", border: `2px solid ${COL.line}` }}>
        {b}{b === "Forward" && forwardSlot}</span>)}
    </div>}
    <div style={{ padding: `${fs(30)}px ${fs(34)}px ${fs(36)}px` }}>
      <div style={{ display: "flex", alignItems: "center", gap: fs(18), marginBottom: fs(16) }}>
        <div style={{ width: fs(72), height: fs(72), borderRadius: fs(36), background: badgeColor, color: "#fff", fontWeight: 800, fontSize: fs(42), display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{e.badge}</div>
        <div style={{ fontSize: fs(40), fontWeight: 600, color: COL.grey }}>Inbox · 9:58 AM</div>
      </div>
      <div style={{ fontSize: fs(40), lineHeight: 1.3, marginBottom: fs(14), wordBreak: "break-word" }}>
        <span style={{ color: COL.grey, fontWeight: 600 }}>From: </span><span style={{ fontWeight: 600 }}>{markText(fromText, marks.from)}</span>
      </div>
      <div style={{ fontSize: fs(46), fontWeight: 800, lineHeight: 1.25, marginBottom: fs(24), paddingBottom: fs(20), borderBottom: `2px solid ${COL.line}` }}>{markText(e.subject, marks.subject)}</div>
      <div style={{ fontSize: fs(42), fontWeight: 600, marginBottom: fs(14) }}>{markText(e.greeting, marks.greeting)}</div>
      <div style={{ fontSize: fs(42), lineHeight: 1.38, fontWeight: 400, marginBottom: fs(26) }}>{markText(e.body, marks.body)}</div>
      {e.button && <div style={{ marginBottom: fs(26) }}>
        <span style={{ position: "relative", display: "inline-block" }}>
          {marks.button ? <ClueCircle m={marks.button.m}><Btn text={e.button} fs={fs} hover={hover} /></ClueCircle> : <Btn text={e.button} fs={fs} hover={hover} />}
          {e.hiddenLink && <HoverReveal link={e.hiddenLink} k={hover} />}
          {buttonSlot}
        </span>
      </div>}
      <div style={{ fontSize: fs(42), fontWeight: 600 }}>{e.signoff}</div>
    </div>
  </div>;
};
const Btn: React.FC<{ text: string; fs: (n: number) => number; hover: number }> = ({ text, fs, hover }) =>
  <span style={{ display: "inline-block", background: hover > 0 ? "#1D4ED8" : "#2563EB", color: "#fff", fontWeight: 800, fontSize: fs(44), padding: `${fs(20)}px ${fs(56)}px`, borderRadius: fs(18), boxShadow: "0 8px 18px rgba(37,99,235,0.35)" }}>{text}</span>;

// ---------------------------------------------------------------- Countdown
export const Countdown: React.FC<{ t: number; from: number; to: number; text: string; y: number }> = ({ t, from, to, text, y }) => {
  if (t < from) return null; const p = prog(t, from, to), n = Math.max(1, 5 - Math.floor(p * 5)), sub = (p * 5) % 1, k = spring(t - from, 10, 6);
  const R = 150, C2 = 2 * Math.PI * R;
  return <div style={{ position: "absolute", left: 0, top: y, width: 1080, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${k})`, zIndex: 70 }}>
    <div style={{ position: "relative", width: 360, height: 360 }}>
      <svg width={360} height={360} style={{ position: "absolute" }}><circle cx={180} cy={180} r={R} fill="rgba(11,20,38,0.85)" stroke="#334155" strokeWidth={22} />
        <circle cx={180} cy={180} r={R} fill="none" stroke={n <= 2 ? COL.red : COL.orange} strokeWidth={22} strokeLinecap="round" strokeDasharray={C2} strokeDashoffset={C2 * p} transform="rotate(-90 180 180)" /></svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 190, color: "#fff", transform: `scale(${1 + 0.25 * (1 - easeOut(sub * 3))})` }}>{n}</div>
    </div>
    <div style={{ marginTop: 40, width: 940, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.25, color: "#fff", background: "rgba(11,20,38,0.88)", padding: "26px 34px", borderRadius: 34, border: `4px solid ${COL.orange}` }}>{text}</div>
  </div>;
};

// ---------------------------------------------------------------- FreezeFrame
export const FreezeFrame: React.FC<{ t: number; at: number; slam: number; children: React.ReactNode }> = ({ t, at, slam, children }) => {
  const g = ease(prog(t, at, at + 0.35)), s = t - slam, k = s < 0 ? 0 : s < 0.14 ? lerp(3, 1, (s / 0.14) ** 2) : 1 + 0.05 * Math.exp(-(s - 0.14) * 10) * Math.sin((s - 0.14) * 40);
  const shake = s > 0.14 && s < 0.6 ? Math.sin(s * 80) * 18 * Math.exp(-(s - 0.14) * 8) : 0;
  return <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
    <AbsoluteFill style={{ filter: `grayscale(${g}) brightness(${1 - 0.35 * g})` }}>{children}</AbsoluteFill>
    {s > 0 && <div style={{ position: "absolute", left: 0, top: 560, width: 1080, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 250, color: COL.red, letterSpacing: 8, transform: `scale(${k}) rotate(-6deg)`,
      opacity: clamp(s / 0.06), textShadow: "0 10px 0 #7F1D1D, 0 0 40px rgba(239,68,68,0.6)", WebkitTextStroke: "6px #fff", zIndex: 65 }}>RUKO!</div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- VHSRewind overlay (the content underneath is played backwards by the scene)
export const VHSOverlay: React.FC<{ t: number; on: number }> = ({ t, on }) => on <= 0 ? null : <>
  <AbsoluteFill style={{ opacity: on, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0 3px, transparent 3px 7px)", zIndex: 80 }} />
  <div style={{ position: "absolute", left: 0, top: ((t * 900) % 2100) - 200, width: 1080, height: 90, background: "rgba(255,255,255,0.18)", filter: "blur(6px)", opacity: on, zIndex: 81 }} />
  <div style={{ position: "absolute", left: 60, top: 150, display: "flex", alignItems: "center", gap: 18, fontFamily: `"DejaVu Sans Mono", monospace`, fontWeight: 700, fontSize: 64, color: "#fff", opacity: on * (Math.floor(t * 4) % 2 ? 1 : 0.75), textShadow: "3px 0 #ff2a6d, -3px 0 #05d9e8", zIndex: 82 }}>
    <svg width={90} height={60} viewBox="0 0 30 20"><path d="M14 0 L0 10 L14 20Z M30 0 L16 10 L30 20Z" fill="#fff" /></svg>REWIND</div>
  <div style={{ position: "absolute", right: 60, bottom: 220, fontFamily: `"DejaVu Sans Mono", monospace`, fontSize: 48, color: "#fff", opacity: on * 0.85, zIndex: 82 }}>PLAY ◀◀ 00:0{Math.max(0, 9 - Math.floor(t * 6) % 10)}</div>
</>;

// ---------------------------------------------------------------- PiP (circular picture-in-picture)
export const PiP: React.FC<{ x: number; y: number; d: number; k?: number; border?: string; children: React.ReactNode }> = ({ x, y, d, k = 1, border = COL.neon, children }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: x, top: y, width: d, height: d, borderRadius: d / 2, overflow: "hidden", border: `8px solid ${border}`, boxShadow: `0 0 30px ${border}88, 0 12px 30px rgba(0,0,0,0.4)`, transform: `scale(${k})`, zIndex: 55, background: COL.navy }}>{children}</div>
);

// ---------------------------------------------------------------- compose box + toast (the report)
export const ComposeBox: React.FC<{ k: number; to: string; subject: string; sendSlot?: React.ReactNode; sent?: number }> = ({ k, to, subject, sendSlot, sent = 0 }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: 60, top: 980, width: 960, transform: `translateY(${(1 - k) * 900 - sent * 1200}px) scale(${1 - sent * 0.3})`, background: "#fff", borderRadius: 30, boxShadow: "0 -10px 60px rgba(15,23,42,0.35)", fontFamily: FONT, zIndex: 58, overflow: "visible" }}>
    <div style={{ background: COL.ink, color: "#fff", fontWeight: 700, fontSize: 42, padding: "20px 32px", borderRadius: "30px 30px 0 0" }}>Forward message</div>
    <div style={{ padding: "24px 32px", fontSize: 42, borderBottom: `2px solid ${COL.line}`, display: "flex", gap: 16 }}><span style={{ color: COL.grey, fontWeight: 600 }}>To:</span><span style={{ fontWeight: 700, color: "#1D4ED8" }}>{to}<span style={{ opacity: 0.6 }}>|</span></span></div>
    <div style={{ padding: "24px 32px", fontSize: 40, borderBottom: `2px solid ${COL.line}`, color: COL.grey, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Fwd: {subject}</div>
    <div style={{ padding: "24px 32px 30px", display: "flex", justifyContent: "flex-end" }}>
      <span style={{ position: "relative", background: COL.green, color: "#fff", fontWeight: 800, fontSize: 44, padding: "16px 52px", borderRadius: 18 }}>Send{sendSlot}</span></div>
  </div>
);
export const Toast: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => {
  if (t < at) return null; const k = spring(t - at, 11, 7);
  return <div style={{ position: "absolute", left: 140, top: 300, width: 800, transform: `translateY(${(1 - k) * -300}px)`, background: COL.green, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 56, padding: "30px 40px", borderRadius: 30,
    display: "flex", alignItems: "center", justifyContent: "center", gap: 22, boxShadow: "0 16px 40px rgba(34,197,94,0.45)", zIndex: 75 }}>
    <svg width={64} height={64} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill="#fff" /><path d="M6.5 12.5 l3.5 3.5 l7.5 -8" fill="none" stroke={COL.green} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" /></svg>{text}</div>;
};

// ---------------------------------------------------------------- Watermark
export const Watermark: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 0, bottom: 18, width: 1080, textAlign: "center", zIndex: 100 }}>
    <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 28, letterSpacing: 1.5, color: "rgba(255,255,255,0.92)", background: "rgba(11,20,38,0.55)", padding: "8px 22px", borderRadius: 20 }}>{text}</span>
  </div>
);

// ---------------------------------------------------------------- big centred caption strip
export const Caption: React.FC<{ text: string; k: number; y: number; size?: number; bg?: string; color?: string; w?: number }> = ({ text, k, y, size = 56, bg = "rgba(11,20,38,0.88)", color = "#fff", w = 960 }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: (1080 - w) / 2, top: y, width: w, textAlign: "center", opacity: clamp(k * 2), transform: `translateY(${(1 - Math.min(1, k)) * 40}px)`, zIndex: 70 }}>
    <span style={{ display: "inline-block", fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.25, color, background: bg, padding: "22px 34px", borderRadius: 32 }}>{text}</span>
  </div>
);
