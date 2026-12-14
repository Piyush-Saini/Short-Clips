// WallClock + ClockTimelapse ("15 min baad…")
import React from "react";
import { C, FONT, W, easeInOut, easeOut, prog } from "../theme";

export const WallClock: React.FC<{ x: number; y: number; r: number; minutes: number }> = ({ x, y, r, minutes }) => {
  // base time 10:20 + minutes
  const total = 10 * 60 + 20 + minutes;
  const mA = ((total % 60) / 60) * 360;
  const hA = (((total / 60) % 12) / 12) * 360;
  return (
    <svg width={r * 2.4} height={r * 2.4} viewBox="-120 -120 240 240" style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, overflow: "visible" }}>
      <circle r={104} fill="#0B2545" />
      <circle r={92} fill="#FFFDF7" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * 74} y1={-Math.cos(a) * 74} x2={Math.sin(a) * 86} y2={-Math.cos(a) * 86} stroke="#0B2545" strokeWidth={i % 3 ? 4 : 8} strokeLinecap="round" />;
      })}
      <line x1={0} y1={8} x2={0} y2={-46} stroke="#0B2545" strokeWidth={10} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={10} x2={0} y2={-72} stroke={C.red} strokeWidth={6} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={8} fill="#0B2545" />
    </svg>
  );
};

/** the minute hand sweeps 15 minutes in 1.5 s, the caption fades in */
export const ClockTimelapse: React.FC<{ t: number; start: number; sweep: number; caption: number; text: string; end: number }> = ({ t, start, sweep, caption, text, end }) => {
  const zoom = easeOut(prog(t, start, start + 0.3));
  const out = prog(t, end - 0.25, end);
  const minutes = 15 * easeInOut(prog(t, sweep, sweep + 1.5));
  const cap = easeOut(prog(t, caption, caption + 0.4));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 42%, #FFF6E6 0%, #F1E2C8 70%)" }} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${0.6 + 0.4 * zoom})`, transformOrigin: "50% 42%" }}>
        {/* motion streaks */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          {minutes > 0.2 && minutes < 14.8 && Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2 + t * 6;
            return <line key={i} x1={540 + Math.cos(a) * 330} y1={800 + Math.sin(a) * 330} x2={540 + Math.cos(a) * 400} y2={800 + Math.sin(a) * 400} stroke={C.amber} strokeWidth={8} strokeLinecap="round" opacity={0.6} />;
          })}
        </svg>
        <WallClock x={540} y={800} r={270} minutes={minutes} />
      </div>
      <div style={{
        position: "absolute", left: 0, right: 0, top: 1220, textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize: 84, color: C.ink,
        opacity: cap, transform: `translateY(${(1 - cap) * 40}px)`,
      }}>{text}</div>
    </div>
  );
};
