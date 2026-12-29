// S2 MR 1's visit, S5 contrast, S6 lesson, S7 payoff, Roots Mankind end frame.
import React from "react";
import { AbsoluteFill, Img, staticFile, interpolate } from "remotion";
import { ramp, FONT } from "./kit";
import type { SceneProps } from "./scenes-a";

const Placeholder: React.FC<{ label: string; bg: string }> = ({ label, bg }) => (
  <AbsoluteFill style={{ background: bg, alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 80, color: "#fff" }}>{label}</AbsoluteFill>
);
export const S2: React.FC<SceneProps> = () => <Placeholder label="S2" bg="#51697f" />;
export const S5: React.FC<SceneProps> = () => <Placeholder label="S5" bg="#7a6a5a" />;
export const S6: React.FC<SceneProps> = () => <Placeholder label="S6" bg="#d9a25a" />;
export const S7: React.FC<SceneProps> = () => <Placeholder label="S7" bg="#d98a3a" />;

// ── Roots Mankind end frame: same treatment as the earlier Roots Mankind videos ──
const pop = (h: number, a: number, dur = 0.28) => {
  const k = ramp(h, a, a + dur, (x) => x);
  if (k <= 0) return 0;
  return k < 0.55 ? interpolate(k, [0, 0.55], [0.6, 1.08]) : interpolate(k, [0.55, 1], [1.08, 1]);
};
export const EndFrame: React.FC<SceneProps> = ({ t, T }) => {
  const a = T.beats.s7.end;
  const dots = Array.from({ length: 9 }, (_, i) => {
    const r = (k: number) => (Math.sin((5 + i * 7.3 + k) * 91.7) + 1) / 2;
    return { x: r(1) * 1080, y: 120 + r(2) * 1680, rad: 34 + r(3) * 70, vx: (r(4) - 0.5) * 14, vy: (r(5) - 0.5) * 14 };
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #1b8c8e 0%, #0e6d71 55%, #0a5a5e 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {dots.map((d, i) => <circle key={i} cx={d.x + d.vx * (t - a)} cy={d.y + d.vy * (t - a)} r={d.rad} fill="rgba(255,255,255,0.06)" />)}
      </svg>
      {t > a + 0.08 && (<>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: ramp(t, a + 0.18, a + 0.33, (x) => x), transform: `scale(${pop(t, a + 0.18, 0.35)})` }}>
          <div style={{ background: "#ffffff", borderRadius: 40, padding: "46px 56px", boxShadow: "0 18px 50px rgba(0,0,0,0.28)" }}>
            <Img src={staticFile("regional/roots-mankind-logo.png")} style={{ width: 760, display: "block" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 46, lineHeight: 1.4, color: "rgba(255,255,255,0.92)", opacity: ramp(t, a + 1.18, a + 1.58, (x) => x) }}>
          Rooted in Science.<br />Dedicated to Dentistry.
        </div>
      </>)}
    </AbsoluteFill>
  );
};
