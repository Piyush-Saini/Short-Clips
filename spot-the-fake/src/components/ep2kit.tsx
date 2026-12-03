// New building blocks for Episode 2 ("Bunty Gate ke Bahar"). SVG pieces draw in the 1080 x 1920 space of a
// <SetView>; HTML pieces (AppPanel, LeakCounter, BlockedScreen) are absolutely positioned on the frame.
// Outside tools are deliberately generic: plain grey rounded squares with plain labels, no real app or logo.
import React from "react";
import { Img, getStaticFiles, staticFile } from "remotion";
import { COL, FONT, clamp, ease, easeOut, lerp, prog, rand, spring, typed } from "../theme";
import { Bunty, type BuntyExpression } from "../characters/Bunty";

// ---------------------------------------------------------------- geometry of the building
export const WINDOWS = [{ x: 160, y: 760 }, { x: 460, y: 760 }, { x: 760, y: 760 }];   // top-left corners, 160 x 190
export const WIN = { w: 160, h: 190 };
export const winCentre = (i: number): [number, number] => [WINDOWS[i].x + WIN.w / 2, WINDOWS[i].y + WIN.h / 2];
export const OFFICE_WIN = { x: 470, y: 560, w: 140, h: 110 };   // Neha's lit upper-floor window (the pull-back starts here)
export const GATE = { x: 400, y: 1130, w: 280, h: 360, shield: [540, 1250] as [number, number] };
export const HEDGE_Y = 1440;
/** Bunty behind the hedge: bust scale 0.9, head centre lands at (x, ~HEDGE_Y - 228) */
export const buntyAt = (x: number) => ({ tx: x - 180, ty: HEDGE_Y + 40 - 468, s: 0.9 });

const splitLabel = (s: string) => { const w = s.split(" "); if (w.length < 2) return [s]; const h = Math.ceil(w.length / 2); return [w.slice(0, h).join(" "), w.slice(h).join(" ")]; };

// ---------------------------------------------------------------- shield icon
export const ShieldIcon: React.FC<{ x: number; y: number; s: number; color?: string; check?: boolean }> = ({ x, y, s, color = COL.cyan, check = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -50 L42 -34 L42 0 Q42 38 0 56 Q-42 38 -42 0 L-42 -34Z" fill={color} />
    <path d="M0 -38 L31 -26 L31 0 Q31 28 0 42 Q-31 28 -31 0 L-31 -26Z" fill={COL.navy} opacity={0.85} />
    {check && <path d="M-15 0 L-3 12 L17 -12" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);

// ---------------------------------------------------------------- BrickSeal (bricks fly in, stack, dust puff)
export const BrickSeal: React.FC<{ x: number; y: number; w: number; h: number; p: number }> = ({ x, y, w, h, p }) => {
  if (p <= 0) return null; const rows = 5, cols = 2, n = rows * cols, bh = h / rows;
  return <g>
    {Array.from({ length: n }, (_, i) => {
      const r = rows - 1 - Math.floor(i / cols), c = i % cols, off = r % 2 ? 0.5 : 0, q = easeOut(prog(p, (i / n) * 0.8, (i / n) * 0.8 + 0.2));
      if (q <= 0) return null; const bw = w / cols, tx = x + (c + off) * bw - (off ? bw / 2 : 0), ty = y + r * bh;
      const fx = lerp((rand(i) - 0.5) * 900 + x, tx, q), fy = lerp(y - 600 - rand(i + 9) * 300, ty, q);
      return <g key={i} transform={`translate(${fx} ${fy}) rotate(${(1 - q) * (rand(i + 3) - 0.5) * 180} ${bw / 2} ${bh / 2})`}>
        <rect x={1} y={1} width={bw - 2} height={bh - 2} rx={4} fill={i % 3 ? "#B4532A" : "#9A4422"} stroke="#6B2E17" strokeWidth={2} />
        <ShieldIcon x={bw / 2} y={bh / 2} s={0.22} color={COL.cyan} check={false} />
      </g>;
    })}
    {p > 0.95 && Array.from({ length: 12 }, (_, i) => { const d = (p - 0.95) / 0.05, a = (i / 12) * Math.PI * 2;
      return <circle key={i} cx={x + w / 2 + Math.cos(a) * (60 + 60 * d)} cy={y + h + Math.sin(a) * 30 * d - 10} r={18 + 16 * d} fill="#CBD5E1" opacity={0.6 * (1 - d)} />; })}
  </g>;
};

// ---------------------------------------------------------------- BuildingExterior
export type WindowState = { sealed: number; blind?: number };
export const BuildingExterior: React.FC<{ t: number; labels: string[]; windows: WindowState[]; name: string; denied?: number; officeWindow?: React.ReactNode; dome?: number; children?: React.ReactNode }> =
  ({ t, labels, windows, name, denied = 0, officeWindow, dome = 0, children }) => {
  const flash = denied > 0 && denied < 1.2 && Math.floor(denied * 8) % 2 === 0, gateCol = denied > 0 && denied < 1.4 ? COL.red : COL.cyan;
  return <g>
    <defs>
      <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050A16" /><stop offset="1" stopColor={COL.navy} /></linearGradient>
      <radialGradient id="spill" cx="0.5" cy="0" r="1"><stop offset="0" stopColor="#FFE7A3" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE7A3" stopOpacity="0" /></radialGradient>
      <radialGradient id="gateGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor={gateCol} stopOpacity="0.8" /><stop offset="1" stopColor={gateCol} stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky2)" />
    {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 99) * 380} r={1.5 + rand(i + 7) * 2.5} fill="#fff" opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.5 + i))} />)}
    <circle cx={880} cy={170} r={70} fill="#F1F5F9" /><circle cx={905} cy={150} r={62} fill="#050A16" />
    {/* the building */}
    <rect x={100} y={430} width={880} height={1060} fill="#1E2A44" /><rect x={100} y={430} width={880} height={30} fill="#2B3A5C" />
    <rect x={300} y={340} width={480} height={90} rx={12} fill="#0F172A" stroke={COL.cyan} strokeWidth={4} />
    <text x={540} y={402} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} letterSpacing={8} fill={COL.cyan} opacity={0.85 + 0.15 * Math.sin(t * 3)}>{name}</text>
    {/* upper floor: lit office windows; the centre one is Neha's */}
    {[150, 310, OFFICE_WIN.x, 640, 800].map((x, i) => x === OFFICE_WIN.x
      ? <g key={i}><rect x={x - 6} y={OFFICE_WIN.y - 6} width={OFFICE_WIN.w + 12} height={OFFICE_WIN.h + 12} rx={8} fill="#334155" />
          <svg x={x} y={OFFICE_WIN.y} width={OFFICE_WIN.w} height={OFFICE_WIN.h} viewBox="300 700 480 377" preserveAspectRatio="xMidYMid slice">{officeWindow ?? <rect x={0} y={0} width={1080} height={1920} fill="#FFE7A3" />}</svg></g>
      : <g key={i}><rect x={x} y={OFFICE_WIN.y} width={130} height={OFFICE_WIN.h} rx={6} fill={i % 2 ? "#FDE68A" : "#FCD34D"} opacity={0.85} /><rect x={x} y={OFFICE_WIN.y + 50} width={130} height={6} fill="#334155" /></g>)}
    {/* the three side windows: open (light spilling) or sealed with bricks */}
    {WINDOWS.map((w, i) => { const st = windows[i] ?? { sealed: 0 }, [cx] = winCentre(i), lab = splitLabel(labels[i] ?? "");
      return <g key={i}>
        {st.sealed < 1 && <path d={`M${w.x} ${w.y + WIN.h} L${w.x + WIN.w} ${w.y + WIN.h} L${w.x + WIN.w + 90} ${w.y + WIN.h + 420} L${w.x - 90} ${w.y + WIN.h + 420}Z`} fill="url(#spill)" opacity={1 - st.sealed} />}
        <rect x={w.x - 10} y={w.y - 10} width={WIN.w + 20} height={WIN.h + 20} rx={10} fill="#475569" />
        <rect x={w.x} y={w.y} width={WIN.w} height={WIN.h} fill="#FDE9A8" />
        <rect x={cx - 46} y={w.y + 48} width={92} height={92} rx={24} fill="#9CA3AF" stroke="#6B7280" strokeWidth={4} />
        <BrickSeal x={w.x} y={w.y} w={WIN.w} h={WIN.h} p={st.sealed} />
        {lab.map((l, k) => <text key={k} x={cx} y={w.y + WIN.h + 62 + k * 46} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill="#E2E8F0">{l}</text>)}
      </g>; })}
    {/* the main gate with its shield */}
    <rect width={1080} height={1920} fill="url(#gateGlow)" opacity={0} />
    <circle cx={GATE.shield[0]} cy={GATE.shield[1]} r={190} fill="url(#gateGlow)" opacity={flash ? 1 : 0.55 + 0.15 * Math.sin(t * 3)} />
    <path d={`M${GATE.x} ${GATE.y + GATE.h} L${GATE.x} ${GATE.y + 110} Q${GATE.x} ${GATE.y} ${GATE.x + GATE.w / 2} ${GATE.y} Q${GATE.x + GATE.w} ${GATE.y} ${GATE.x + GATE.w} ${GATE.y + 110} L${GATE.x + GATE.w} ${GATE.y + GATE.h}Z`} fill="#0F172A" stroke={gateCol} strokeWidth={8} />
    {Array.from({ length: 7 }, (_, i) => <rect key={i} x={GATE.x + 24 + i * 36} y={GATE.y + 60} width={10} height={GATE.h - 60} fill="#334155" />)}
    <ShieldIcon x={GATE.shield[0]} y={GATE.shield[1]} s={1.6} color={gateCol} check={!(denied > 0 && denied < 1.4)} />
    {denied > 0 && denied < 1.4 && <path d={`M${GATE.shield[0] - 22} ${GATE.shield[1] - 22} l44 44 m0 -44 l-44 44`} stroke={COL.red} strokeWidth={12} strokeLinecap="round" />}
    {children}
    {/* hedge and ground */}
    <rect x={0} y={HEDGE_Y + 70} width={1080} height={1920} fill="#0A1120" />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={i * 98} cy={HEDGE_Y + 40} r={72} fill={i % 2 ? "#14532D" : "#166534"} />)}
    <rect x={0} y={HEDGE_Y + 40} width={1080} height={110} fill="#14532D" />
    {/* street lamp */}
    <rect x={40} y={1180} width={14} height={420} fill="#334155" /><circle cx={47} cy={1176} r={26} fill="#FDE68A" opacity={0.9} />
    {dome > 0 && <ShieldDome p={dome} t={t} />}
  </g>;
};

// ---------------------------------------------------------------- ShieldDome
export const ShieldDome: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  const k = easeOut(p), rx = 560 * k, ry = 1180 * k, cy = 1520;
  return <g>
    <clipPath id="domeClip"><ellipse cx={540} cy={cy} rx={Math.max(1, rx)} ry={Math.max(1, ry)} /></clipPath>
    <ellipse cx={540} cy={cy} rx={Math.max(1, rx)} ry={Math.max(1, ry)} fill={COL.cyan} opacity={0.12 + 0.04 * Math.sin(t * 3)} />
    <g clipPath="url(#domeClip)" opacity={0.35}>{Array.from({ length: 16 }, (_, r) => Array.from({ length: 12 }, (_, c) => {
      const x = c * 100 + (r % 2) * 50, y = 300 + r * 86; return <path key={`${r}-${c}`} d={`M${x} ${y - 50} l43 25 v50 l-43 25 l-43 -25 v-50z`} fill="none" stroke={COL.cyan} strokeWidth={3} />; }))}</g>
    <ellipse cx={540} cy={cy} rx={Math.max(1, rx)} ry={Math.max(1, ry)} fill="none" stroke={COL.cyan} strokeWidth={10} opacity={0.9} style={{ filter: `drop-shadow(0 0 20px ${COL.cyan})` }} />
  </g>;
};

// ---------------------------------------------------------------- FlyingFolder
export const FolderIcon: React.FC<{ x: number; y: number; s: number; label?: string }> = ({ x, y, s, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60 -40 h40 l12 12 h68 v68 h-120z" fill="#FBBF24" stroke="#B45309" strokeWidth={4} />
    <rect x={-60} y={-18} width={120} height={58} fill="#FCD34D" />
    {label && <g><rect x={-130} y={52} width={260} height={56} rx={16} fill="#fff" /><text x={0} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={COL.ink}>{label}</text></g>}
  </g>
);
export const FlyingFolder: React.FC<{ from: [number, number]; to: [number, number]; p: number; label: string; t: number }> = ({ from, to, p, label, t }) => {
  if (p <= 0 || p >= 1) return null; const q = ease(p), c = [(from[0] + to[0]) / 2 - 120, Math.min(from[1], to[1]) - 260];
  const x = lerp(lerp(from[0], c[0], q), lerp(c[0], to[0], q), q), y = lerp(lerp(from[1], c[1], q), lerp(c[1], to[1], q), q) + Math.sin(t * 6) * 8;
  return <g opacity={1 - prog(p, 0.85, 1)}>
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={x - 30 + rand(i) * 60} cy={y + 50 + i * 12} r={4} fill="#FDE68A" opacity={(1 - i / 6) * 0.8} />)}
    <FolderIcon x={x} y={y} s={lerp(1.1, 0.35, prog(p, 0.75, 1))} label={p < 0.75 ? label : undefined} />
  </g>;
};

// ---------------------------------------------------------------- FishingNet (held by Bunty: pole from his hands to the hoop)
export const FishingNet: React.FC<{ hand: [number, number]; hoop: [number, number]; n: number; tilt?: number }> = ({ hand, hoop, n, tilt = 0 }) => {
  const [hx, hy] = hoop;
  return <g>
    <line x1={hand[0]} y1={hand[1]} x2={hx + 70} y2={hy} stroke="#A16207" strokeWidth={12} strokeLinecap="round" />
    <g transform={`rotate(${tilt} ${hx} ${hy})`}>
      <path d={`M${hx - 80} ${hy} Q${hx - 60} ${hy + 160 + n * 6} ${hx} ${hy + 180 + n * 8} Q${hx + 60} ${hy + 160 + n * 6} ${hx + 80} ${hy}Z`} fill="rgba(226,232,240,0.12)" stroke="#E2E8F0" strokeWidth={3} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${hx - 80 + i * 32} ${hy} Q${hx - 40 + i * 16} ${hy + 120} ${hx} ${hy + 178 + n * 8}`} stroke="#E2E8F0" strokeWidth={2} fill="none" opacity={0.7} />)}
      {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${hx - 76 + i * 8} ${hy + 40 + i * 36} Q${hx} ${hy + 60 + i * 40} ${hx + 76 - i * 8} ${hy + 40 + i * 36}`} stroke="#E2E8F0" strokeWidth={2} fill="none" opacity={0.7} />)}
      {Array.from({ length: n }, (_, i) => <FolderIcon key={i} x={hx - 30 + (i % 2) * 50} y={hy + 60 + Math.floor(i / 2) * 40} s={0.45} />)}
      <ellipse cx={hx} cy={hy} rx={82} ry={22} fill="none" stroke="#CA8A04" strokeWidth={8} />
    </g>
  </g>;
};

/** Bunty outside, behind the hedge, with an optional net. Hands are at (tx + 0.9*hx, ty + 0.9*hy) in bust units. */
export const OutsideBunty: React.FC<{ x: number; t: number; expression: BuntyExpression; net?: { hoop: [number, number]; n: number; tilt?: number } }> = ({ x, t, expression, net }) => {
  const b = buntyAt(x);
  return <g>
    <g transform={`translate(${b.tx} ${b.ty}) scale(${b.s})`}><Bunty expression={expression} t={t} /></g>
    {net && <FishingNet hand={[b.tx + 160 * b.s, b.ty + 430 * b.s]} hoop={net.hoop} n={net.n} tilt={net.tilt} />}
  </g>;
};

// ---------------------------------------------------------------- WindowBlind (rolls down over a rectangle)
export const WindowBlind: React.FC<{ x: number; y: number; w: number; h: number; p: number }> = ({ x, y, w, h, p }) => {
  if (p <= 0) return null; const hh = h * easeOut(p);
  return <g>
    <rect x={x - 12} y={y - 22} width={w + 24} height={30} rx={10} fill="#CBD5E1" />
    <rect x={x} y={y} width={w} height={hh} fill="#E2E8F0" />
    {Array.from({ length: Math.floor(hh / 30) }, (_, i) => <line key={i} x1={x} x2={x + w} y1={y + i * 30 + 28} y2={y + i * 30 + 28} stroke="#94A3B8" strokeWidth={3} />)}
    <rect x={x - 6} y={y + hh - 14} width={w + 12} height={18} rx={8} fill="#94A3B8" />
    <line x1={x + w - 40} y1={y + hh} x2={x + w - 40} y2={y + hh + 70} stroke="#94A3B8" strokeWidth={4} /><circle cx={x + w - 40} cy={y + hh + 78} r={10} fill="#64748B" />
  </g>;
};

// ---------------------------------------------------------------- BuildingCutaway (desks joined by glowing tunnels)
export const DESKS: [number, number][] = [[260, 760], [820, 760], [260, 1240], [820, 1240]];
export const TUNNELS: [number, number][][] = [
  [[260, 820], [260, 880], [820, 880], [820, 820]],
  [[260, 820], [180, 820], [180, 1300], [260, 1300]],
  [[820, 820], [900, 820], [900, 1300], [820, 1300]],
  [[260, 1300], [260, 1370], [820, 1370], [820, 1300]],
];
const along = (pts: [number, number][], q: number): [number, number] => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0);
  let d = clamp(q) * tot; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const f = d / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } d -= seg[i]; }
  return pts[pts.length - 1];
};
const Worker: React.FC<{ x: number; y: number; shirt: string; skin: string; hair: string; fem?: boolean }> = ({ x, y, shirt, skin, hair, fem }) => (
  <g>
    <rect x={x - 46} y={y - 20} width={92} height={80} rx={28} fill={shirt} />
    {fem && <path d={`M${x - 36} ${y - 74} q36 -50 72 0 v40 h-72z`} fill={hair} />}
    <circle cx={x} cy={y - 62} r={34} fill={skin} />
    <path d={`M${x - 34} ${y - 70} q34 -40 68 0 q-34 -16 -68 0z`} fill={hair} />
  </g>
);
export const BuildingCutaway: React.FC<{ t: number; pulse?: boolean; who: { name: string; shirt: string; skin: string; hair: string; fem?: boolean }[] }> = ({ t, pulse = true, who }) => (
  <g>
    <rect width={1080} height={1920} fill={COL.navy} />
    <rect x={80} y={430} width={920} height={1060} rx={20} fill="#EAF3FF" stroke="#94A3B8" strokeWidth={10} />
    <rect x={80} y={980} width={920} height={16} fill="#94A3B8" />
    <rect x={300} y={360} width={480} height={80} rx={12} fill="#0F172A" stroke={COL.cyan} strokeWidth={4} />
    <text x={540} y={416} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={52} letterSpacing={8} fill={COL.cyan}>MANKIND</text>
    {TUNNELS.map((p, i) => <g key={i}>
      <polyline points={p.map((q) => q.join(",")).join(" ")} fill="none" stroke={COL.cyan} strokeWidth={26} strokeLinejoin="round" opacity={0.18} />
      <polyline points={p.map((q) => q.join(",")).join(" ")} fill="none" stroke={COL.cyan} strokeWidth={8} strokeLinejoin="round" opacity={0.75} style={{ filter: `drop-shadow(0 0 10px ${COL.cyan})` }} />
      {pulse && [0, 1, 2].map((k) => { const [x, y] = along(p, ((t * 0.45 + k / 3 + i * 0.17) % 1)); return <circle key={k} cx={x} cy={y} r={11} fill="#fff" style={{ filter: `drop-shadow(0 0 12px ${COL.cyan})` }} />; })}
    </g>)}
    {DESKS.map(([x, y], i) => <g key={i}>
      {who[i] && <Worker x={x} y={y - 30} {...who[i]} />}
      <rect x={x - 120} y={y} width={240} height={26} rx={8} fill="#C9A57A" /><rect x={x - 100} y={y + 26} width={14} height={70} fill="#A47F55" /><rect x={x + 86} y={y + 26} width={14} height={70} fill="#A47F55" />
      <rect x={x + 30} y={y - 92} width={92} height={66} rx={8} fill="#1F2937" /><rect x={x + 38} y={y - 84} width={76} height={50} fill={COL.cyan} opacity={0.5} />
      {who[i] && <text x={x} y={y + 150} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill={COL.ink}>{who[i].name}</text>}
    </g>)}
  </g>
);
export const FileTransfer: React.FC<{ path: [number, number][]; p: number }> = ({ path, p }) => {
  if (p <= 0 || p >= 1) return null; const [x, y] = along(path, ease(p));
  return <g>
    {Array.from({ length: 10 }, (_, i) => { const [tx, ty] = along(path, Math.max(0, ease(p) - i * 0.02)); return <circle key={i} cx={tx} cy={ty} r={14 - i} fill={i % 2 ? "#fff" : COL.cyan} opacity={(1 - i / 10) * 0.8} />; })}
    <g transform={`translate(${x - 28} ${y - 36})`}><path d="M0 0 h40 l16 16 v56 h-56z" fill="#fff" stroke={COL.ink} strokeWidth={4} /><rect x={8} y={36} width={40} height={8} fill={COL.green} /><rect x={8} y={50} width={30} height={8} fill={COL.green} /></g>
  </g>;
};

// ---------------------------------------------------------------- AppPanel (generic MS Teams / Microsoft Copilot window)
/** uses /public/assets/teams.png or copilot.png as the title icon if those approved files exist */
const assetIcon = (name: string) => getStaticFiles().find((f) => f.name === `assets/${name}`);
export const AppPanel: React.FC<{ title: string; icon: "teams" | "copilot"; x: number; y: number; w: number; h: number; k: number; children: React.ReactNode }> = ({ title, icon, x, y, w, h, k, children }) => {
  if (k <= 0) return null; const file = assetIcon(`${icon}.png`);
  return <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: "#fff", borderRadius: 30, boxShadow: "0 24px 60px rgba(15,23,42,0.35)", overflow: "hidden",
    transform: `translateY(${(1 - k) * 260}px) scale(${lerp(0.92, 1, k)})`, opacity: clamp(k * 2), fontFamily: FONT, zIndex: 40, display: "flex", flexDirection: "column" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 28px", background: icon === "teams" ? "#E8EAF6" : "#E0F2FE", borderBottom: `2px solid ${COL.line}` }}>
      {file ? <Img src={staticFile(file.name)} style={{ width: 64, height: 64, borderRadius: 14 }} />
        : <div style={{ width: 64, height: 64, borderRadius: 16, background: icon === "teams" ? "#4F5BD5" : COL.cyan, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={38} height={38} viewBox="0 0 24 24">{icon === "teams" ? <path d="M4 5h16v10H9l-5 4z" fill="#fff" /> : <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" fill="#fff" />}</svg></div>}
      <span style={{ fontSize: 46, fontWeight: 800, color: COL.ink }}>{title}</span>
      <span style={{ marginLeft: "auto", display: "flex", gap: 10 }}>{["#CBD5E1", "#CBD5E1", "#CBD5E1"].map((c, i) => <span key={i} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}</span>
    </div>
    <div style={{ flex: 1, position: "relative", padding: "24px 28px" }}>{children}</div>
  </div>;
};
export const ChatMsg: React.FC<{ text: React.ReactNode; me?: boolean; k?: number }> = ({ text, me, k = 1 }) => k <= 0 ? null : (
  <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", marginBottom: 18, transform: `scale(${spring(k, 12, 7)})`, transformOrigin: me ? "100% 50%" : "0 50%" }}>
    <div style={{ maxWidth: "82%", background: me ? "#DBEAFE" : "#F1F5F9", borderRadius: 24, padding: "14px 24px", fontSize: 42, fontWeight: 500, color: COL.ink, lineHeight: 1.3 }}>{text}</div>
  </div>
);
export const FileChip: React.FC<{ name: string; sent?: boolean }> = ({ name, sent }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 14, background: "#fff", border: `3px solid ${COL.green}`, borderRadius: 18, padding: "10px 18px", fontSize: 40, fontWeight: 700 }}>
    <svg width={40} height={48} viewBox="0 0 20 24"><path d="M1 1h12l6 6v16H1z" fill="#fff" stroke={COL.ink} strokeWidth={1.5} /><rect x={4} y={12} width={12} height={3} fill={COL.green} /><rect x={4} y={17} width={9} height={3} fill={COL.green} /></svg>
    {name}{sent && <svg width={36} height={36} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={COL.green} /><path d="M6.5 12.5 l3.5 3.5 l7.5 -8" fill="none" stroke="#fff" strokeWidth={2.8} strokeLinecap="round" /></svg>}
  </span>
);

// ---------------------------------------------------------------- BlockedScreen (a laptop screen: shield + "This site is blocked", no site named)
export const BlockedScreen: React.FC<{ k: number; text: string; t: number; loading: boolean; cursorClick?: number }> = ({ k, text, t, loading }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: 120, top: 250, width: 840, transform: `scale(${spring(k, 10, 6.5)})`, transformOrigin: "50% 100%", zIndex: 40 }}>
    <div style={{ background: "#1F2937", borderRadius: "34px 34px 10px 10px", padding: 22, boxShadow: "0 24px 60px rgba(15,23,42,0.35)" }}>
      <div style={{ height: 470, background: loading ? "#F8FAFC" : "#0B1426", borderRadius: 12, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
        {loading ? <><div style={{ width: 520, height: 40, borderRadius: 20, background: "#E2E8F0" }} /><div style={{ width: 380, height: 40, borderRadius: 20, background: "#E2E8F0", marginTop: 24 }} />
          <div style={{ marginTop: 40, width: 70, height: 70, borderRadius: 35, border: "10px solid #CBD5E1", borderTopColor: COL.cyan, transform: `rotate(${t * 720}deg)` }} /></>
          : <><svg width={200} height={240} viewBox="-50 -55 100 115" style={{ filter: `drop-shadow(0 0 24px ${COL.cyan})` }}><path d="M0 -50 L42 -34 L42 0 Q42 38 0 56 Q-42 38 -42 0 L-42 -34Z" fill={COL.cyan} />
              <path d="M0 -38 L31 -26 L31 0 Q31 28 0 42 Q-31 28 -31 0 L-31 -26Z" fill={COL.navy} /><path d="M-14 -14 l28 28 m0 -28 l-28 28" stroke={COL.red} strokeWidth={8} strokeLinecap="round" /></svg>
            <div style={{ marginTop: 30, fontSize: 58, fontWeight: 800, color: "#fff" }}>{text}</div></>}
      </div>
    </div>
    <div style={{ height: 36, margin: "0 -40px", background: "#94A3B8", borderRadius: "0 0 30px 30px" }} />
  </div>
);

// ---------------------------------------------------------------- LeakCounter
export const LeakCounter: React.FC<{ label: string; value: number; k: number; bump: number }> = ({ label, value, k, bump }) => k <= 0 ? null : (
  <div style={{ position: "absolute", right: 36, top: 200, zIndex: 60, transform: `scale(${spring(k, 11, 7) * (1 + 0.15 * Math.max(0, 1 - bump * 4))})`, transformOrigin: "100% 0",
    background: COL.red, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 46, padding: "16px 30px", borderRadius: 30, boxShadow: "0 10px 30px rgba(239,68,68,0.5)", display: "flex", gap: 14, alignItems: "center" }}>
    <svg width={44} height={36} viewBox="0 0 50 40"><path d="M2 8 h16 l4 4 h26 v26 h-46z" fill="#FDE68A" /></svg>{label}: <span style={{ fontVariantNumeric: "tabular-nums" }}>{value}</span>
  </div>
);

// ---------------------------------------------------------------- AccessDenied banner
export const AccessDenied: React.FC<{ s: number; text: string }> = ({ s, text }) => s <= 0 || s > 1.8 ? null : (
  <div style={{ position: "absolute", left: 90, top: 1620, width: 900, textAlign: "center", zIndex: 60, transform: `scale(${spring(s, 14, 7)}) rotate(-3deg)`, opacity: 1 - prog(s, 1.4, 1.8) }}>
    <span style={{ display: "inline-block", background: COL.red, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 84, letterSpacing: 4, padding: "18px 46px", borderRadius: 24, border: "6px solid #fff", boxShadow: "0 0 50px rgba(239,68,68,0.8)" }}>{text}</span>
  </div>
);

export { typed };
