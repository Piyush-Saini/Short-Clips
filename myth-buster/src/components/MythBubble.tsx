// MythBubble (inflate / wobble / crack / pop) and MythPopRow.
import React from "react";
import { C, FONT, W, backOut, clamp, easeOut, prog, rand } from "../theme";

// crack polylines in units of r, from the impact point (0.28, -0.22)
const CRACKS: [number, number][][] = [
  [[0.28, -0.22], [0.1, -0.05], [-0.05, 0.02], [-0.3, 0.18], [-0.55, 0.3]],
  [[0.28, -0.22], [0.42, -0.45], [0.5, -0.7]],
  [[0.28, -0.22], [0.55, -0.1], [0.82, -0.18]],
  [[0.1, -0.05], [0.05, 0.3], [0.12, 0.62]],
  [[0.28, -0.22], [0.15, -0.5], [-0.1, -0.68], [-0.32, -0.62]],
  [[-0.3, 0.18], [-0.45, -0.05], [-0.7, -0.12]],
  [[0.55, -0.1], [0.62, 0.2], [0.78, 0.38]],
];

export const MythBubble: React.FC<{
  x: number; y: number; r: number; text: string; t: number;
  inflate: number; crack?: number; pop?: number; fontSize?: number; id: string; textColor?: string;
}> = ({ x, y, r, text, t, inflate, crack = 0, pop = 0, fontSize = 46, id, textColor = C.white }) => {
  if (inflate <= 0) return null;
  const s = backOut(inflate, 1.7);
  const wob = Math.sin(t * 2.4 + r);
  const sx = 1 + 0.035 * wob;
  const sy = 1 - 0.035 * wob;
  const shineA = -2.3 + 0.35 * Math.sin(t * 1.3);
  const body = pop > 0 ? clamp(1 - pop * 4) : 1;
  const popScale = 1 + 0.18 * clamp(pop * 4);
  const len = (pts: [number, number][]) => pts.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0) * r;
  return (
    <div style={{ position: "absolute", left: x - r * 1.8, top: y - r * 1.8, width: r * 3.6, height: r * 3.6, pointerEvents: "none" }}>
      <svg width={r * 3.6} height={r * 3.6} viewBox={`${-r * 1.8} ${-r * 1.8} ${r * 3.6} ${r * 3.6}`} style={{ position: "absolute", overflow: "visible" }}>
        <defs>
          <linearGradient id={`mb-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.mythA} /><stop offset="1" stopColor={C.mythB} />
          </linearGradient>
          <linearGradient id={`mbi-${id}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#4CC9F0" /><stop offset="0.5" stopColor="#F9F871" /><stop offset="1" stopColor="#F72585" />
          </linearGradient>
        </defs>
        <g transform={`scale(${s * sx * popScale} ${s * sy * popScale})`} opacity={body}>
          <circle r={r} fill={`url(#mb-${id})`} fillOpacity={0.35} />
          <circle r={r - 6} fill="none" stroke={`url(#mbi-${id})`} strokeWidth={8} strokeOpacity={0.35} />
          <circle r={r} fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={4} />
          <ellipse cx={Math.cos(shineA) * r * 0.55} cy={Math.sin(shineA) * r * 0.55} rx={r * 0.26} ry={r * 0.12} fill="#fff" opacity={0.75} transform={`rotate(${(shineA * 180) / Math.PI + 90} ${Math.cos(shineA) * r * 0.55} ${Math.sin(shineA) * r * 0.55})`} />
          <circle cx={Math.cos(shineA + 0.5) * r * 0.72} cy={Math.sin(shineA + 0.5) * r * 0.72} r={r * 0.05} fill="#fff" opacity={0.8} />
          {crack > 0 && CRACKS.map((pts, i) => {
            const L = len(pts);
            const k = clamp((crack - i * 0.08) / 0.5);
            const d = pts.map((p, j) => `${j ? "L" : "M"} ${p[0] * r} ${p[1] * r}`).join(" ");
            return k > 0 ? (
              <g key={i}>
                <path d={d} stroke="#3A0A4A" strokeOpacity={0.35} strokeWidth={6} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - k)} strokeLinecap="round" />
                <path d={d} stroke="#fff" strokeWidth={3} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - k)} strokeLinecap="round" />
              </g>
            ) : null;
          })}
        </g>
        {pop > 0 && pop < 1 && (
          <g>
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2 + rand(i + r) * 0.4;
              const dist = r * (0.9 + 0.9 * easeOut(pop));
              const dx = Math.cos(a) * dist;
              const dy = Math.sin(a) * dist + pop * pop * r * 0.6;
              return <circle key={i} cx={dx} cy={dy} r={(5 + rand(i * 3) * 7) * (r / 100) * (1 - pop * 0.6)} fill={i % 2 ? C.mythA : "#E0B3FF"} opacity={1 - pop} />;
            })}
            <g transform={`scale(${0.4 + backOut(clamp(pop * 2), 2) * 0.8})`} opacity={1 - clamp((pop - 0.5) * 2)}>
              <path d={Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; const rr = i % 2 ? r * 0.36 : r * 0.62; return `${i ? "L" : "M"} ${Math.cos(a) * rr} ${Math.sin(a) * rr}`; }).join(" ") + " Z"} fill="#FFE066" stroke="#fff" strokeWidth={5} />
              <text y={r * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={r * 0.32} fill={C.red}>POP!</text>
            </g>
          </g>
        )}
      </svg>
      {body > 0 && (
        <div style={{
          position: "absolute", left: r * 0.88, top: 0, width: r * 1.84, height: r * 3.6, display: "flex", alignItems: "center", justifyContent: "center",
          textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize, lineHeight: 1.15, color: textColor, opacity: body * clamp(inflate * 2 - 0.6),
          textShadow: "0 3px 10px rgba(40,0,60,0.8), 0 0 2px rgba(40,0,60,0.9)", transform: `scale(${s * sx} ${s * sy})`,
        }}>{text}</div>
      )}
    </div>
  );
};

export const MythPopRow: React.FC<{
  t: number; start: number; items: { x: number; y: number; r: number; text: string; popAt: number }[];
}> = ({ t, start, items }) => (
  <>
    {items.map((m, i) => {
      const inflate = prog(t, start + i * 0.15, start + i * 0.15 + 0.5);
      const pop = prog(t, m.popAt, m.popAt + 0.45);
      if (pop >= 1) return null;
      const bob = Math.sin(t * 1.6 + i * 1.7) * 12;
      return <MythBubble key={i} id={`row${i}`} x={m.x} y={m.y + bob} r={m.r} text={m.text} t={t} inflate={inflate} pop={pop} fontSize={m.r * 0.42} />;
    })}
  </>
);
