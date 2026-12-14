// TitleCard, NameTag, StepLabel, Footer, Logo, Vignette, Magnifier
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode } from "../context";
import { C, FONT, SIZE, W, backOut, clamp, easeInOut, easeOut, prog } from "../theme";
import { textWidth } from "./Bubbles";

// ------------------------------------------------------------------ TitleCard
export const TitleCard: React.FC<{ series: string; title: string; start: number; t: number; y?: number; seriesSize?: number }> = ({ series, title, start, t, y = 1180, seriesSize = 132 }) => {
  if (t < start) return null;
  const s = t - start;
  const stamp = prog(s, 0, 0.22);
  const scale = 2.4 - 1.4 * easeOut(stamp);
  const shake = s > 0.22 && s < 0.6 ? Math.sin(s * 90) * 14 * (1 - prog(s, 0.22, 0.6)) : 0;
  const sub = easeOut(prog(s, 0.45, 0.95));
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: SIZE.W, textAlign: "center", transform: `translateX(${shake}px)` }}>
      <div style={{ display: "inline-block", transform: `scale(${scale}) rotate(-5deg)`, opacity: clamp(stamp * 4) }}>
        <div style={{
          fontFamily: FONT, fontWeight: 800, fontSize: seriesSize, letterSpacing: 4, whiteSpace: "nowrap", color: C.white, background: C.red, padding: "6px 40px 0",
          border: `8px solid ${C.white}`, borderRadius: 22, boxShadow: `0 0 0 8px ${C.red}, 0 18px 40px rgba(0,0,0,0.45)`, lineHeight: 1.15,
        }}>{series}</div>
      </div>
      <div style={{
        marginTop: 46, fontFamily: FONT, fontWeight: W.heading, fontSize: 76, color: C.white, opacity: sub,
        transform: `translateY(${(1 - sub) * 70}px)`, textShadow: "0 6px 18px rgba(0,0,0,0.6)", whiteSpace: "pre-line", lineHeight: 1.2,
      }}>{title}</div>
    </div>
  );
};

// ------------------------------------------------------------------ NameTag
export const NameTag: React.FC<{ text: string; x: number; y: number; start: number; t: number; end?: number }> = ({ text, x, y, start, t, end = 1e9 }) => {
  const a = easeOut(prog(t, start, start + 0.35));
  const out = prog(t, end - 0.2, end);
  if (a <= 0 || out >= 1) return null;
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%, 0) translateX(${(1 - a) * -120}px)`, opacity: a * (1 - out),
      background: C.primary, color: C.white, fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, padding: "10px 34px", borderRadius: 999,
      boxShadow: `0 8px 18px ${C.shadow}`, whiteSpace: "nowrap", border: `4px solid ${C.white}`,
    }}>{text}</div>
  );
};

// ------------------------------------------------------------------ Magnifier icon / prop
export const Magnifier: React.FC<{ size: number; rot?: number; glass?: boolean; style?: React.CSSProperties }> = ({ size, rot = 0, glass = true, style }) => (
  <svg width={size} height={size} viewBox="-60 -60 120 120" style={{ overflow: "visible", ...style }}>
    <g transform={`rotate(${rot})`}>
      <rect x={-7} y={30} width={14} height={50} rx={6} fill="#5B3A1E" transform="rotate(-40)" />
      <circle cx={0} cy={0} r={38} fill={glass ? "rgba(190,225,255,0.35)" : "none"} stroke={C.amber} strokeWidth={11} />
      {glass && <path d="M -22 -14 A 26 26 0 0 1 -6 -26" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.85} />}
    </g>
  </svg>
);

// ------------------------------------------------------------------ StepLabel (morphs between steps)
export const StepLabel: React.FC<{ steps: string[]; changes: number[]; t: number; hideAt: number; texts?: string[] }> = ({ steps, changes, t, hideAt, texts }) => {
  if (t < changes[0] || t >= hideAt + 0.3) return null;
  let i = 0;
  for (let k = 0; k < changes.length; k++) if (t >= changes[k]) i = k;
  const text = (n: number) => (texts ? texts[n] : `STEP ${n + 1} · ${steps[n]}`);
  const size = 40;
  const wOf = (n: number) => textWidth(text(n), size) + 130;
  const m = easeInOut(prog(t, changes[i], changes[i] + 0.4));
  const prevW = i > 0 ? wOf(i - 1) : wOf(0);
  const width = i > 0 ? prevW + (wOf(i) - prevW) * m : wOf(0);
  const enter = easeOut(prog(t, changes[0], changes[0] + 0.4));
  const leave = prog(t, hideAt, hideAt + 0.3);
  const pulse = i > 0 ? 1 + 0.08 * Math.sin(Math.PI * prog(t, changes[i], changes[i] + 0.4)) : 1;
  return (
    <div style={{
      position: "absolute", left: 40, top: SIZE.safeTop + 12, height: 78, width, borderRadius: 40, background: C.white,
      boxShadow: `0 8px 20px ${C.shadow}`, overflow: "hidden", opacity: enter * (1 - leave),
      transform: `translateX(${(1 - enter) * -80}px) scale(${pulse})`, transformOrigin: "left center", border: `3px solid ${C.amber}`,
    }}>
      <div style={{ position: "absolute", left: 14, top: 9 }}><Magnifier size={56} rot={0} /></div>
      {[i - 1, i].filter((n) => n >= 0).map((n) => (
        <div key={n} style={{
          position: "absolute", left: 84, top: 0, lineHeight: "72px", whiteSpace: "nowrap", fontFamily: FONT, fontWeight: W.heading,
          fontSize: size, color: C.ink, opacity: n === i ? (i === 0 ? 1 : m) : 1 - m,
        }}>{text(n)}</div>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ Footer + Logo
export const Footer: React.FC<{ text: string }> = ({ text }) => (
  <div style={{
    position: "absolute", left: 0, top: SIZE.H - SIZE.safeBottom - SIZE.footerStrip, width: SIZE.W, height: SIZE.footerStrip,
    background: "rgba(11,37,69,0.88)", color: "rgba(255,255,255,0.75)", fontFamily: FONT, fontWeight: W.body, fontSize: SIZE.footer,
    lineHeight: `${SIZE.footerStrip}px`, textAlign: "center", letterSpacing: 1,
  }}>{text}</div>
);

export const Logo: React.FC<{ opacity?: number }> = ({ opacity = 1 }) => {
  const { ep, has } = useEpisode();
  if (!has(ep.logo)) return null;
  return (
    <div style={{ position: "absolute", right: 36, top: SIZE.safeTop + 10, width: 136, padding: "8px 8px 4px", borderRadius: 14, background: "rgba(255,255,255,0.85)", opacity: 0.85 * opacity }}>
      <Img src={staticFile(ep.logo)} style={{ width: 120, display: "block" }} />
    </div>
  );
};

// ------------------------------------------------------------------ Vignette + spotlight
export const Vignette: React.FC<{ amount: number; spot?: [number, number]; spotR?: number }> = ({ amount, spot, spotR = 520 }) => {
  if (amount <= 0) return null;
  const [x, y] = spot ?? [SIZE.W / 2, SIZE.H / 2];
  return (
    <div style={{
      position: "absolute", inset: 0, opacity: amount, pointerEvents: "none",
      background: `radial-gradient(circle ${spotR}px at ${x}px ${y}px, rgba(8,14,30,0) 0%, rgba(8,14,30,0.25) 55%, rgba(5,9,20,0.82) 100%)`,
    }} />
  );
};

/** a quick white wipe/flash used as a scene transition accent */
export const Flash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const a = 1 - Math.abs(t - at) / 0.12;
  if (a <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: a * 0.5 }} />;
};

export const Pop: React.FC<{ t: number; start: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, start, children, style }) => {
  const s = backOut(prog(t, start, start + 0.35), 2);
  if (t < start) return null;
  return <div style={{ ...style, transform: `${style?.transform ?? ""} scale(${s})` }}>{children}</div>;
};

/** StepLabel with free text: "PART 1 · SAHI DOCTOR KAUN?" */
export const ChapterLabel: React.FC<{ texts: string[]; changes: number[]; t: number; hideAt: number }> = ({ texts, changes, t, hideAt }) => (
  <StepLabel steps={texts} texts={texts} changes={changes} t={t} hideAt={hideAt} />
);
