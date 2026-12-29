// Environments for "Rapport Builds Recognition", each split into depth layers for parallax.
import React from "react";
import { random } from "remotion";
import { noise2D } from "@remotion/noise";
import { mix, clamp01, lin, FONT } from "./kit";

const lerpC = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",")})`;
};

// ── S1: city skyline, night → sunrise ────────────────────────────────
/** sky gradient; k 0 = midnight, 1 = sunrise */
export const Sky: React.FC<{ k: number; h?: number; y?: number }> = ({ k, h = 2600, y = -700 }) => (
  <svg width={1080} height={h} style={{ position: "absolute", left: 0, top: y }}>
    <defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={lerpC("#070b22", "#3b6fb0", k)} />
        <stop offset="0.45" stopColor={lerpC("#121a44", "#8fb1d6", k)} />
        <stop offset="0.68" stopColor={lerpC("#2a2458", "#f7b27a", k)} />
        <stop offset="0.8" stopColor={lerpC("#3d2b5e", "#ffd49a", k)} />
        <stop offset="1" stopColor={lerpC("#46305c", "#ffe8c4", k)} />
      </linearGradient>
      <radialGradient id="sung"><stop offset="0" stopColor="#fff6dc" /><stop offset="0.3" stopColor="#ffe1a0" /><stop offset="1" stopColor="#ffb870" stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1080} height={h} fill="url(#skyg)" />
    {/* stars fade out at dawn */}
    {Array.from({ length: 70 }, (_, i) => (
      <circle key={i} cx={random("st" + i) * 1080} cy={random("sy" + i) * h * 0.55} r={0.8 + random("sr" + i) * 1.8} fill="#fff" opacity={(1 - k) * (0.4 + 0.6 * random("so" + i))} />
    ))}
    <circle cx={700} cy={mix(h * 0.86, h * 0.7, k)} r={260} fill="url(#sung)" opacity={k} />
    <circle cx={700} cy={mix(h * 0.86, h * 0.7, k)} r={70} fill="#fff4d6" opacity={k} />
  </svg>
);
type Bld = { x: number; w: number; h: number; roof: number };
const row = (seed: string, n: number, minH: number, maxH: number): Bld[] => {
  let x = -120; const out: Bld[] = [];
  for (let i = 0; i < n && x < 1300; i++) { const w = 90 + random(seed + "w" + i) * 150; out.push({ x, w, h: minH + random(seed + "h" + i) * (maxH - minH), roof: Math.floor(random(seed + "r" + i) * 3) }); x += w + random(seed + "g" + i) * 20; }
  return out;
};
const ROWS = [row("far", 14, 380, 820), row("mid", 12, 300, 640), row("near", 10, 200, 460)];
/** one skyline row (0 far … 2 near); base = ground line y */
export const Skyline: React.FC<{ i: 0 | 1 | 2; k: number; base: number; t: number }> = ({ i, k, base, t }) => {
  const night = ["#151a3a", "#0f1430", "#0a0d22"][i], day = ["#a7a5b8", "#7d7690", "#5b4d63"][i];
  const fill = lerpC(night, day, k);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {ROWS[i].map((b, j) => {
        const top = base - b.h;
        const cols = Math.max(2, Math.floor(b.w / 26)), rows = Math.floor(b.h / 34);
        return (
          <g key={j}>
            <rect x={b.x} y={top} width={b.w} height={b.h + 400} fill={fill} />
            <rect x={b.x + b.w - 14} y={top} width={14} height={b.h + 400} fill={lerpC("#ffffff", "#ffd7a0", k)} opacity={0.04 + k * 0.16} />
            {b.roof === 1 && <rect x={b.x + b.w * 0.3} y={top - 40} width={b.w * 0.25} height={40} fill={fill} />}
            {b.roof === 2 && <line x1={b.x + b.w * 0.6} y1={top} x2={b.x + b.w * 0.6} y2={top - 90} stroke={fill} strokeWidth={5} />}
            {b.roof === 2 && <circle cx={b.x + b.w * 0.6} cy={top - 92} r={5} fill="#ff5b5b" opacity={(1 - k) * (0.5 + 0.5 * Math.sin(t * 5 + j))} />}
            {Array.from({ length: rows * cols }, (_, q) => {
              const cx = q % cols, cy = Math.floor(q / cols), on = random(`win${i}${j}${q}`);
              if (on < 0.45) return null;
              const lit = (1 - k) * (on > 0.8 ? 1 : 0.6) + k * 0.15;
              return <rect key={q} x={b.x + 10 + cx * ((b.w - 20) / cols)} y={top + 18 + cy * 34} width={(b.w - 20) / cols - 8} height={18} fill={on > 0.9 ? "#ffd27a" : "#f5c46a"} opacity={lit * (0.5 + 0.5 * on)} />;
            })}
          </g>
        );
      })}
    </svg>
  );
};
/** fireworks bursts with trails and glow */
export const Fireworks: React.FC<{ t: number; o: number }> = ({ t, o }) => {
  const bursts = [
    { x: 300, y: 380, a: -0.4, c: "#ffd36b" }, { x: 760, y: 300, a: 0.05, c: "#ff7aa8" }, { x: 540, y: 520, a: 0.35, c: "#7de3ff" },
    { x: 860, y: 600, a: 0.7, c: "#ffd36b" }, { x: 200, y: 640, a: 0.95, c: "#b28bff" }, { x: 620, y: 260, a: 1.2, c: "#ffffff" },
  ];
  if (o <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "screen" }}>
      <defs><filter id="fwg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter></defs>
      {bursts.map((b, i) => {
        const dt = t - b.a; if (dt < -0.5 || dt > 1.8) return null;
        if (dt < 0) { // rising shell
          const k = (dt + 0.5) / 0.5; return <line key={i} x1={b.x} y1={b.y + 500 * (1 - k)} x2={b.x} y2={b.y + 500 * (1 - k) + 50} stroke={b.c} strokeWidth={3} opacity={0.8} strokeLinecap="round" />;
        }
        const R = 230 * (1 - Math.exp(-3.2 * dt)), fade = 1 - lin(dt, 0.6, 1.8), drop = dt * dt * 60;
        const n = 34;
        const rays = Array.from({ length: n }, (_, j) => {
          const ang = (j / n) * Math.PI * 2 + i, rr = R * (0.85 + 0.15 * random(`fw${i}${j}`));
          const x2 = b.x + Math.cos(ang) * rr, y2 = b.y + Math.sin(ang) * rr + drop;
          const x1 = b.x + Math.cos(ang) * rr * 0.72, y1 = b.y + Math.sin(ang) * rr * 0.72 + drop * 0.8;
          return { x1, y1, x2, y2, tw: 0.6 + 0.4 * Math.sin(t * 30 + j) };
        });
        return (
          <g key={i} opacity={fade}>
            <g filter="url(#fwg)">{rays.map((r, j) => <circle key={j} cx={r.x2} cy={r.y2} r={7} fill={b.c} />)}</g>
            {rays.map((r, j) => <line key={j} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={b.c} strokeWidth={3} strokeLinecap="round" opacity={0.9 * r.tw} />)}
            {rays.map((r, j) => <circle key={"c" + j} cx={r.x2} cy={r.y2} r={3} fill="#fff" opacity={r.tw} />)}
            <circle cx={b.x} cy={b.y + drop * 0.3} r={60 * (1 - lin(dt, 0, 0.4))} fill={b.c} opacity={0.4 * (1 - lin(dt, 0, 0.4))} filter="url(#fwg)" />
          </g>
        );
      })}
    </svg>
  );
};

// ── tear-off calendar ────────────────────────────────────────────────
export const Calendar: React.FC<{ t: number; tear: number; x: number; y: number; s: number; o: number }> = ({ t, tear, x, y, s, o }) => {
  const k = clamp01((t - tear) / 0.55); // tear progress
  const page = (month: string, day: string, dow: string, top: string) => (
    <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "linear-gradient(180deg,#ffffff,#f1ede6)", boxShadow: "0 30px 60px rgba(0,0,0,0.35)", overflow: "hidden", fontFamily: FONT }}>
      <div style={{ height: 150, background: top, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 58, fontWeight: 800, letterSpacing: 8 }}>{month}</div>
      <div style={{ textAlign: "center", fontSize: 250, fontWeight: 800, color: "#1d2433", lineHeight: 1.05, marginTop: 10 }}>{day}</div>
      <div style={{ textAlign: "center", fontSize: 44, fontWeight: 600, color: "#8a8f99", letterSpacing: 6 }}>{dow}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 520, height: 600, transform: `scale(${s})`, opacity: o, perspective: 1600 }}>
      {page("JAN", "1", "NEW YEAR", "linear-gradient(90deg,#e0a23a,#f2c25c)")}
      {k < 1 && (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "20% 0%", transform: `rotateX(${-k * 75}deg) rotateZ(${k * -24}deg) translate(${k * -120}px, ${k * 520}px)`, opacity: 1 - lin(k, 0.6, 1) }}>
          {page("DEC", "31", "", "linear-gradient(90deg,#3c4b78,#56679a)")}
        </div>
      )}
      {[90, 190, 330, 430].map((rx) => <div key={rx} style={{ position: "absolute", left: rx, top: -22, width: 18, height: 52, borderRadius: 9, background: "linear-gradient(90deg,#8b9099,#e4e7ec,#7d828b)", boxShadow: "0 3px 6px rgba(0,0,0,0.3)" }} />)}
    </div>
  );
};

// ── street (wide, for the swoop and the whip-pan) ────────────────────
/** street facades; cool→warm mood k, horizontal world offset handled by the camera */
export const StreetFar: React.FC<{ k: number }> = ({ k }) => (
  <svg width={7200} height={1920} style={{ position: "absolute", left: -1260, top: 0 }}>
    {Array.from({ length: 44 }, (_, i) => {
      const x = i * 170, h = 380 + random("sf" + i) * 420;
      return <g key={i}><rect x={x} y={1080 - h} width={160} height={h + 200} fill={lerpC("#9aa8b8", "#d9b99a", k)} opacity={0.75} />
        {Array.from({ length: 8 }, (_, q) => <rect key={q} x={x + 18 + (q % 3) * 46} y={1100 - h + Math.floor(q / 3) * 70} width={30} height={40} fill="#ffffff" opacity={0.25} />)}</g>;
    })}
  </svg>
);
export const Road: React.FC<{ k: number; t: number }> = ({ k }) => (
  <svg width={7200} height={1920} style={{ position: "absolute", left: -1260, top: 0 }}>
    <defs><linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lerpC("#6d7684", "#8a7a6c", k)} /><stop offset="1" stopColor={lerpC("#3e4550", "#55483e", k)} /></linearGradient></defs>
    <rect x={0} y={1520} width={7200} height={400} fill="url(#road)" />
    <rect x={0} y={1470} width={7200} height={56} fill={lerpC("#b9c0c9", "#e2cdb4", k)} />
    <rect x={0} y={1520} width={7200} height={10} fill="rgba(0,0,0,0.25)" />
    {Array.from({ length: 48 }, (_, i) => <rect key={i} x={i * 160} y={1700} width={90} height={14} rx={7} fill="#f3f0e6" opacity={0.75} />)}
  </svg>
);
export const StreetProps: React.FC<{ k: number; t: number }> = ({ k, t }) => (
  <svg width={7200} height={1920} style={{ position: "absolute", left: -1260, top: 0, overflow: "visible" }}>
    {Array.from({ length: 18 }, (_, i) => {
      const x = 120 + i * 420, sway = noise2D("tree" + i, t * 0.4, 0) * 6;
      return (
        <g key={i}>
          <rect x={x - 9} y={1180} width={18} height={300} fill="#5b4636" />
          <g transform={`rotate(${sway} ${x} 1180)`}>
            {[[-60, -40, 110], [50, -60, 100], [0, -130, 120], [-20, -10, 90], [60, 10, 80]].map(([dx, dy, r], j) => (
              <circle key={j} cx={x + dx} cy={1180 + dy} r={r} fill={j % 2 ? lerpC("#4f7a5a", "#6f9a48", k) : lerpC("#3f6a4c", "#5d8a3c", k)} />
            ))}
            <circle cx={x - 30} cy={1060} r={50} fill="#ffffff" opacity={0.08} />
          </g>
          {i % 2 === 0 && (<g><rect x={x + 200} y={1080} width={10} height={400} fill="#3a3f47" /><path d={`M${x + 205},1080 q40,-10 60,10`} stroke="#3a3f47" strokeWidth={8} fill="none" /><ellipse cx={x + 268} cy={1096} rx={18} ry={8} fill={lerpC("#dfe8f0", "#ffe3a8", k)} /></g>)}
        </g>
      );
    })}
  </svg>
);

// ── clinic fronts ────────────────────────────────────────────────────
/** façade drawn around (cx, ground); warm = MR 2's clinic */
export const ClinicFront: React.FC<{ warm: boolean; cx: number; ground: number; t: number; doorOpen?: number; w?: number; mirror?: boolean }> = ({ warm, cx, ground, t, doorOpen = 0, w = 900, mirror }) => {
  const left = cx - w / 2;
  const wall = warm ? "#f1dcc0" : "#c7d0da", wallShade = warm ? "#dcbf9c" : "#a9b5c2", trim = warm ? "#9b5f3a" : "#5d6b7b";
  const name = warm ? "Smile Studio Dental" : "City Dental Care";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={`wall${warm}`} x1="0" x2="1"><stop offset="0" stopColor={wall} /><stop offset="1" stopColor={wallShade} /></linearGradient>
        <linearGradient id={`glass${warm}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={warm ? "#ffe2a8" : "#cfe0ee"} /><stop offset="1" stopColor={warm ? "#f0a85a" : "#8fa6bb"} /></linearGradient>
      </defs>
      <g transform={mirror ? `translate(${2 * cx} 0) scale(-1 1)` : undefined}>
      <rect x={left} y={ground - 1300} width={w} height={1300} fill={`url(#wall${warm})`} />
      {/* upper windows */}
      {[0, 1, 2].map((i) => <g key={i}><rect x={left + 90 + i * 270} y={ground - 1180} width={180} height={220} rx={warm ? 90 : 6} fill={`url(#glass${warm})`} opacity={0.85} /><rect x={left + 90 + i * 270} y={ground - 1180} width={180} height={220} rx={warm ? 90 : 6} fill="none" stroke={trim} strokeWidth={10} /></g>)}
      {/* awning (warm) or flat canopy (cool) */}
      {warm ? (
        <g>{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${left + 40 + i * 82},${ground - 860} l82,0 l0,90 q-41,30 -82,0 Z`} fill={i % 2 ? "#e9e2d4" : "#c8693f"} />)}
          <rect x={left + 40} y={ground - 872} width={820} height={16} fill="#8d4c2c" /></g>
      ) : (<rect x={left + 60} y={ground - 860} width={w - 120} height={40} fill="#7f8c9b" />)}
      {/* sign */}
      <rect x={left + 150} y={ground - 1010} width={w - 300} height={100} rx={warm ? 50 : 8} fill={warm ? "#7a4428" : "#4b5869"} />
      {/* tooth icon on sign */}
      <path transform={`translate(${left + 190} ${ground - 985}) scale(1.1)`} d="M10,0 C2,0 0,10 2,20 C4,30 6,44 10,44 C14,44 14,30 18,30 C22,30 22,44 26,44 C30,44 32,30 34,20 C36,10 34,0 26,0 C22,0 20,3 18,3 C16,3 14,0 10,0 Z" fill={warm ? "#ffe6b8" : "#e6edf4"} />
      {/* shop window */}
      <rect x={left + 90} y={ground - 740} width={300} height={430} rx={8} fill={`url(#glass${warm})`} />
      <rect x={left + 90} y={ground - 740} width={300} height={430} rx={8} fill="none" stroke={trim} strokeWidth={12} />
      {warm && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={left + 130 + i * 46} cy={ground - 700} r={7} fill="#fff3c4" opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />)}
      <path d={`M${left + 110},${ground - 700} L${left + 220},${ground - 700} L${left + 140},${ground - 330} L${left + 110},${ground - 330} Z`} fill="#ffffff" opacity={0.18} />
      {/* door */}
      <rect x={cx + 40} y={ground - 760} width={260} height={760} fill={warm ? "#5c3322" : "#59677a"} />
      <g transform={`translate(${cx + 50} 0)`}>
        <g style={{ transformOrigin: `0px ${ground - 380}px`, transformBox: "view-box" as any }} transform={`translate(0 0) scale(${1 - doorOpen * 0.75} 1)`}>
          <rect x={0} y={ground - 750} width={240} height={750} fill={warm ? "#a0643b" : "#8796a8"} />
          <rect x={30} y={ground - 700} width={180} height={420} rx={warm ? 90 : 4} fill={`url(#glass${warm})`} opacity={0.9} />
          <rect x={196} y={ground - 380} width={14} height={90} rx={7} fill={warm ? "#e8c27a" : "#d8dee5"} />
        </g>
      </g>
      {/* step + planters */}
      <rect x={cx + 20} y={ground - 8} width={300} height={20} fill={warm ? "#cfb08a" : "#9aa5b1"} />
      {warm ? ([cx - 40, cx + 360].map((px, i) => (
        <g key={i}><path d={`M${px - 50},${ground - 120} L${px + 50},${ground - 120} L${px + 38},${ground} L${px - 38},${ground} Z`} fill="#b5693e" />
          {[-30, 0, 30, -15, 15].map((dx, j) => <ellipse key={j} cx={px + dx} cy={ground - 160 - (j % 3) * 30} rx={34} ry={56} fill={j % 2 ? "#4f8a42" : "#3d7234"} transform={`rotate(${dx + noise2D("pl" + i + j, t * 0.5, 0) * 5} ${px} ${ground - 120})`} />)}</g>
      ))) : (<rect x={cx - 100} y={ground - 90} width={110} height={90} fill="#8a96a3" />)}
      {/* warm interior glow spilling out */}
      {warm && <ellipse cx={cx + 170} cy={ground} rx={260} ry={40} fill="#ffd38a" opacity={0.35 + doorOpen * 0.3} />}
      </g>
      <text x={cx + (mirror ? -40 : 40)} y={ground - 945} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={50} fill={warm ? "#ffe6b8" : "#e6edf4"}>{name}</text>
    </svg>
  );
};

// ── Cabin 2 (warm, MR 2's dentist) ───────────────────────────────────
export const Cabin2Back: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1400} height={2100} style={{ position: "absolute", left: -160, top: -90 }}>
    <defs>
      <linearGradient id="c2wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6e6cf" /><stop offset="1" stopColor="#e4c7a2" /></linearGradient>
      <linearGradient id="c2win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b8" /><stop offset="0.6" stopColor="#ffd08a" /><stop offset="1" stopColor="#f6b66a" /></linearGradient>
      <linearGradient id="c2floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99a6c" /><stop offset="1" stopColor="#9c6e48" /></linearGradient>
    </defs>
    <rect width={1400} height={2100} fill="url(#c2wall)" />
    {/* window with blurred garden */}
    <rect x={120} y={260} width={560} height={760} rx={16} fill="url(#c2win)" />
    <g style={{ filter: "blur(10px)" }}>
      {[[200, 820, 120], [330, 760, 150], [480, 830, 130], [620, 780, 120], [260, 600, 90], [560, 620, 100]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y + noise2D("leaf" + i, t * 0.3, 0) * 6} r={r} fill={i % 2 ? "#9fbf6a" : "#7fa857"} opacity={0.75} />)}
    </g>
    <rect x={120} y={260} width={560} height={760} rx={16} fill="none" stroke="#fdf6ea" strokeWidth={26} />
    <line x1={400} y1={260} x2={400} y2={1020} stroke="#fdf6ea" strokeWidth={16} />
    <line x1={120} y1={640} x2={680} y2={640} stroke="#fdf6ea" strokeWidth={16} />
    {/* sheer curtain */}
    <path d="M90,230 C110,500 80,800 110,1060 L190,1060 C170,800 200,500 180,230 Z" fill="#fff7ea" opacity={0.75} />
    {/* framed certificates + shelf with plants */}
    <rect x={820} y={330} width={200} height={150} rx={6} fill="#8b5a37" /><rect x={834} y={344} width={172} height={122} fill="#fffaf0" />
    <rect x={860} y={372} width={120} height={10} rx={5} fill="#c9a77a" /><rect x={880} y={400} width={80} height={8} rx={4} fill="#dcc3a0" />
    <rect x={1060} y={360} width={170} height={130} rx={6} fill="#8b5a37" /><rect x={1072} y={372} width={146} height={106} fill="#fffaf0" />
    <rect x={800} y={640} width={480} height={22} rx={4} fill="#9b6a43" />
    {[[860, "#5f9a4c"], [1010, "#4e8a40"], [1180, "#6aa456"]].map(([x, c], i) => (
      <g key={i}><path d={`M${(x as number) - 34},640 L${(x as number) + 34},640 L${(x as number) + 26},575 L${(x as number) - 26},575 Z`} fill="#c97b4a" transform="translate(0 0)" />
        {[-24, -8, 8, 24].map((dx, j) => <ellipse key={j} cx={(x as number) + dx} cy={540 - (j % 2) * 26} rx={16} ry={40} fill={c as string} transform={`rotate(${dx * 1.4 + noise2D("sp" + i + j, t * 0.4, 1) * 4} ${x} 575)`} />)}</g>
    ))}
    <rect x={930} y={585} width={50} height={55} rx={6} fill="#f4efe6" /><path d="M940,600 c5,-14 25,-14 30,0 c2,14 -4,26 -8,34 c-3,-6 -4,-10 -7,-10 c-3,0 -4,4 -7,10 c-4,-8 -10,-20 -8,-34 Z" fill="#fffdf8" stroke="#d9cfc0" strokeWidth={2} />
    {/* floor */}
    <rect x={0} y={1500} width={1400} height={600} fill="url(#c2floor)" />
    {Array.from({ length: 10 }, (_, i) => <line key={i} x1={i * 160} y1={1500} x2={i * 160 - 200} y2={2100} stroke="#8a5f3c" strokeWidth={3} opacity={0.4} />)}
    <rect x={0} y={1490} width={1400} height={16} fill="#b88a5f" />
    {/* big monstera in the corner */}
    <g transform="translate(1250 1500)">
      <path d="M-60,0 L60,0 L48,-120 L-48,-120 Z" fill="#e8dccb" />
      {[[-80, -380, -30], [40, -440, 10], [-20, -520, -5], [90, -330, 35], [-110, -260, -50]].map(([dx, dy, r], i) => (
        <g key={i} transform={`rotate(${r + noise2D("mon" + i, t * 0.35, 2) * 3} 0 -120)`}>
          <line x1={0} y1={-120} x2={dx} y2={dy + 60} stroke="#3e6b33" strokeWidth={6} />
          <ellipse cx={dx} cy={dy} rx={70} ry={95} fill={i % 2 ? "#4f8a42" : "#3f7a36"} />
          <path d={`M${dx},${dy - 90} L${dx},${dy + 90}`} stroke="#2f5e28" strokeWidth={4} />
        </g>
      ))}
    </g>
  </svg>
);
/** dental chair + lamp (midground) */
export const Cabin2Mid: React.FC<{ t: number }> = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="chair2" x1="0" x2="1"><stop offset="0" stopColor="#f3e9da" /><stop offset="1" stopColor="#d9c4a6" /></linearGradient></defs>
    <g transform="translate(560 1180)">
      <line x1={120} y1={-520} x2={120} y2={-120} stroke="#cfc6b8" strokeWidth={14} />
      <path d="M120,-520 L-40,-560" stroke="#cfc6b8" strokeWidth={12} />
      <ellipse cx={-70} cy={-560} rx={70} ry={34} fill="#efe7da" /><ellipse cx={-70} cy={-552} rx={46} ry={14} fill="#fff6d9" />
      <path d="M-40,-160 C-30,-260 40,-330 100,-330 L140,-330 C150,-250 120,-170 60,-140 Z" fill="url(#chair2)" />
      <path d="M-120,-90 L180,-130 C200,-110 200,-80 180,-70 L-110,-40 Z" fill="url(#chair2)" />
      <rect x={20} y={-60} width={40} height={240} fill="#bfb4a4" />
      <ellipse cx={40} cy={190} rx={150} ry={26} fill="#bfb4a4" />
    </g>
  </svg>
);
/** desk in front of the dentist (foreground, sharp) */
export const Cabin2Desk: React.FC<{ t: number }> = () => (
  <svg width={1400} height={1920} style={{ position: "absolute", left: -160, top: 0 }}>
    <defs>
      <linearGradient id="desk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c48a58" /><stop offset="1" stopColor="#8f5c34" /></linearGradient>
      <linearGradient id="deskSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9a0" stopOpacity={0.35} /><stop offset="1" stopColor="#ffd9a0" stopOpacity={0} /></linearGradient>
      <linearGradient id="desk2top" x1="0" x2="1"><stop offset="0" stopColor="#e0aa72" /><stop offset="1" stopColor="#c08250" /></linearGradient>
    </defs>
    <path d="M60,1330 L900,1330 L940,1380 L40,1380 Z" fill="url(#desk2top)" />
    <rect x={40} y={1378} width={900} height={600} fill="url(#desk2)" />
    <rect x={40} y={1378} width={900} height={14} fill="#6e4426" opacity={0.6} />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M40,${1420 + i * 58} C300,${1410 + i * 58 + (i % 2 ? 14 : -10)} 600,${1430 + i * 58 + (i % 3 ? -12 : 10)} 940,${1418 + i * 58}`} stroke="#7a4a28" strokeWidth={2.5} fill="none" opacity={0.35} />)}
    <rect x={120} y={1440} width={330} height={150} rx={10} fill="none" stroke="#7a4a28" strokeWidth={4} opacity={0.55} />
    <rect x={530} y={1440} width={330} height={150} rx={10} fill="none" stroke="#7a4a28" strokeWidth={4} opacity={0.55} />
    <rect x={250} y={1505} width={70} height={14} rx={7} fill="#e7c48e" /><rect x={660} y={1505} width={70} height={14} rx={7} fill="#e7c48e" />
    <path d="M60,1332 L900,1332" stroke="#fff3dc" strokeWidth={4} opacity={0.6} />
    <rect x={40} y={1378} width={900} height={120} fill="url(#deskSheen)" />
    {/* tooth model */}
    <g transform="translate(250 1330)">
      <ellipse cx={0} cy={0} rx={70} ry={14} fill="rgba(0,0,0,0.18)" />
      <path d="M-50,-10 C-60,-60 -40,-110 0,-110 C40,-110 60,-60 50,-10 Z" fill="#f2b8b0" />
      {[-36, -18, 0, 18, 36].map((dx) => <rect key={dx} x={dx - 8} y={-104} width={16} height={22} rx={6} fill="#fffdf6" />)}
    </g>
    {/* mug + plant + pen cup */}
    <g transform="translate(760 1335)"><rect x={-28} y={-62} width={56} height={62} rx={8} fill="#f4efe6" /><path d="M28,-48 q24,0 24,18 q0,18 -24,18" stroke="#f4efe6" strokeWidth={8} fill="none" />
      <path d="M-10,-74 q6,-12 0,-24 M8,-74 q6,-12 0,-24" stroke="#ffffff" strokeWidth={3} opacity={0.5} fill="none" /></g>
    <g transform="translate(600 1335)"><path d="M-30,0 L30,0 L24,-56 L-24,-56 Z" fill="#c97b4a" />{[-18, 0, 18].map((dx, j) => <ellipse key={j} cx={dx} cy={-86 - (j % 2) * 18} rx={13} ry={30} fill="#4f8a42" transform={`rotate(${dx} 0 -56)`} />)}</g>
    <g transform="translate(440 1335)"><path d="M-70,0 L70,0 L60,-10 L-60,-10 Z" fill="#2d3340" /><path d="M-60,-10 L60,-10 L54,-96 L-54,-96 Z" fill="#3a4252" /><path d="M-50,-16 L50,-16 L45,-88 L-45,-88 Z" fill="#f6d9a6" opacity={0.6} /></g>
  </svg>
);
/** foreground out-of-focus leaves */
export const Cabin2Front: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {[[1020, 1700, -30], [1100, 1560, -60], [960, 1840, 10], [-40, 1820, 40]].map(([x, y, r], i) => (
      <ellipse key={i} cx={x} cy={y} rx={110} ry={210} fill={i % 2 ? "#3d6e31" : "#4c8240"} transform={`rotate(${r + noise2D("fg" + i, t * 0.5, 3) * 3} ${x} ${y})`} opacity={0.95} />
    ))}
  </svg>
);
export { lerpC };

// ── Cabin 1 (cool, MR 1's dentist) ───────────────────────────────────
export const Cabin1Back: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1400} height={2100} style={{ position: "absolute", left: -160, top: -90 }}>
    <defs>
      <linearGradient id="c1wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c3ccd6" /><stop offset="1" stopColor="#a4b0bd" /></linearGradient>
      <linearGradient id="c1floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e98a4" /><stop offset="1" stopColor="#6c7581" /></linearGradient>
      <linearGradient id="c1xr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eaf4ff" /><stop offset="1" stopColor="#cfe1f2" /></linearGradient>
    </defs>
    <rect width={1400} height={2100} fill="url(#c1wall)" />
    {/* ceiling panel light */}
    <rect x={420} y={60} width={560} height={40} rx={6} fill="#eef5fb" opacity={0.9} />
    <rect x={420} y={100} width={560} height={260} fill="url(#c1xr)" opacity={0.12} />
    {/* window with closed blinds */}
    <rect x={860} y={280} width={420} height={560} rx={6} fill="#dfe8f0" />
    {Array.from({ length: 16 }, (_, i) => <rect key={i} x={866} y={290 + i * 34} width={408} height={24} rx={3} fill="#b9c5d1" />)}
    <rect x={860} y={280} width={420} height={560} rx={6} fill="none" stroke="#8d99a6" strokeWidth={14} />
    {/* X-ray viewer with a dental panoramic film */}
    <rect x={180} y={440} width={460} height={300} rx={12} fill="#5e6b79" />
    <rect x={200} y={460} width={420} height={260} rx={6} fill="url(#c1xr)" />
    <rect x={220} y={490} width={380} height={200} rx={70} fill="#1d2633" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={248 + i * 28} y={530} width={20} height={56} rx={8} fill="#dfe6ee" opacity={0.85} />)}
    {Array.from({ length: 12 }, (_, i) => <rect key={"b" + i} x={248 + i * 28} y={600} width={20} height={52} rx={8} fill="#cfd8e2" opacity={0.75} />)}
    <path d="M240,520 Q410,470 580,520" stroke="#8796a8" strokeWidth={4} fill="none" opacity={0.5} />
    {/* certificate */}
    <rect x={690} y={360} width={120} height={150} rx={4} fill="#6f7c8a" /><rect x={700} y={370} width={100} height={130} fill="#eef2f6" />
    {/* floor + skirting */}
    <rect x={0} y={1500} width={1400} height={600} fill="url(#c1floor)" />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={1540 + i * 70} x2={1400} y2={1540 + i * 70} stroke="#5f6874" strokeWidth={2} opacity={0.35} />)}
    <rect x={0} y={1490} width={1400} height={14} fill="#7d8894" />
    {/* cold light pool */}
    <ellipse cx={700} cy={1520} rx={520} ry={60} fill="#e8f1fa" opacity={0.18 + 0.03 * Math.sin(t * 9)} />
  </svg>
);
export const WallClock: React.FC<{ x: number; y: number; r: number; minutes: number; glow?: number }> = ({ x, y, r, minutes, glow = 0 }) => {
  const hA = (minutes / 720) * 360, mA = (minutes / 60) * 360;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {glow > 0 && <circle cx={x} cy={y} r={r + 24} fill="#dfefff" opacity={0.5 * glow} style={{ filter: "blur(14px)" }} />}
      <circle cx={x} cy={y + 6} r={r} fill="rgba(0,0,0,0.18)" />
      <circle cx={x} cy={y} r={r} fill="#f7f9fb" stroke="#4f5a66" strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={x + Math.sin(a) * r * 0.78} y1={y - Math.cos(a) * r * 0.78} x2={x + Math.sin(a) * r * 0.9} y2={y - Math.cos(a) * r * 0.9} stroke="#4f5a66" strokeWidth={i % 3 ? 3 : 6} />; })}
      <line x1={x} y1={y} x2={x + Math.sin((hA * Math.PI) / 180) * r * 0.5} y2={y - Math.cos((hA * Math.PI) / 180) * r * 0.5} stroke="#2b333c" strokeWidth={9} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + Math.sin((mA * Math.PI) / 180) * r * 0.75} y2={y - Math.cos((mA * Math.PI) / 180) * r * 0.75} stroke="#2b333c" strokeWidth={6} strokeLinecap="round" />
      <circle cx={x} cy={y} r={7} fill="#c0392b" />
    </svg>
  );
};
export const Cabin1Mid: React.FC<{ t: number }> = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id="chair1" x1="0" x2="1"><stop offset="0" stopColor="#c9d4df" /><stop offset="1" stopColor="#8fa0b2" /></linearGradient></defs>
    <g transform="translate(860 1200)">
      <line x1={-150} y1={-560} x2={-150} y2={-140} stroke="#9aa6b3" strokeWidth={14} />
      <path d="M-150,-560 L20,-600" stroke="#9aa6b3" strokeWidth={12} />
      <ellipse cx={50} cy={-600} rx={66} ry={30} fill="#dfe6ee" />
      <path d="M40,-160 C30,-260 -40,-330 -100,-330 L-140,-330 C-150,-250 -120,-170 -60,-140 Z" fill="url(#chair1)" />
      <path d="M120,-90 L-180,-130 C-200,-110 -200,-80 -180,-70 L110,-40 Z" fill="url(#chair1)" />
      <rect x={-60} y={-60} width={40} height={240} fill="#7f8c9a" />
      <ellipse cx={-40} cy={190} rx={150} ry={26} fill="#7f8c9a" />
    </g>
  </svg>
);
export const Cabin1Desk: React.FC<{ t: number }> = () => (
  <svg width={1400} height={1920} style={{ position: "absolute", left: -160, top: 0 }}>
    <defs>
      <linearGradient id="desk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8794a3" /><stop offset="1" stopColor="#5d6875" /></linearGradient>
      <linearGradient id="desk1top" x1="0" x2="1"><stop offset="0" stopColor="#b5c0cc" /><stop offset="1" stopColor="#97a4b2" /></linearGradient>
    </defs>
    <path d="M160,1330 L840,1330 L880,1380 L120,1380 Z" fill="url(#desk1top)" />
    <rect x={120} y={1378} width={760} height={600} fill="url(#desk1)" />
    <rect x={120} y={1378} width={760} height={12} fill="#4a5461" opacity={0.6} />
    <rect x={180} y={1440} width={300} height={140} rx={8} fill="none" stroke="#4d5764" strokeWidth={4} opacity={0.6} />
    <rect x={520} y={1440} width={300} height={140} rx={8} fill="none" stroke="#4d5764" strokeWidth={4} opacity={0.6} />
    {/* paper piles */}
    {[[700, 0], [745, 1], [800, 2]].map(([x, i]) => (
      <g key={i} transform={`translate(${x} 1332)`}>
        {Array.from({ length: 7 + i }, (_, j) => <rect key={j} x={-70 + ((j * 7) % 9) - 4} y={-12 - j * 11} width={140} height={11} rx={2} fill={j % 3 === 0 ? "#f3f5f7" : j % 3 === 1 ? "#e3e8ee" : "#d6dde5"} stroke="#b9c3cd" strokeWidth={1} />)}
      </g>
    ))}
    <rect x={640} y={1230} width={60} height={100} rx={6} fill="#d6dde5" transform="rotate(8 670 1280)" />
    {/* monitor */}
    <g transform="translate(300 1330)"><rect x={-14} y={-60} width={28} height={60} fill="#3a414b" /><rect x={-120} y={-250} width={240} height={190} rx={10} fill="#2a3038" /><rect x={-108} y={-238} width={216} height={166} rx={4} fill="#5d7c99" opacity={0.85} /></g>
    {/* pen cup + notepad */}
    <g transform="translate(470 1335)"><rect x={-24} y={-60} width={48} height={60} rx={6} fill="#56606c" /><line x1={-8} y1={-60} x2={-14} y2={-100} stroke="#1f5f8b" strokeWidth={6} /><line x1={6} y1={-60} x2={12} y2={-96} stroke="#2b333c" strokeWidth={6} /></g>
    <path d="M520,1330 L760,1330 L740,1310 L540,1310 Z" fill="#f4f6f8" />
  </svg>
);
export const Cabin1Front: React.FC<{ t: number }> = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <rect x={-60} y={1560} width={260} height={420} rx={12} fill="#4b5562" />
    <rect x={-60} y={1540} width={260} height={30} rx={6} fill="#e9edf1" />
    <rect x={-50} y={1500} width={240} height={40} rx={6} fill="#d5dce4" />
  </svg>
);
