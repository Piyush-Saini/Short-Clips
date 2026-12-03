// The two worlds, each drawn in one 1080 x 1920 space. Shown full screen, or centre-cropped into a half by
// <SetView crop="half">. The character sits behind the desk at the centre (head ~ (540, 1020)).
import React from "react";
import { COL, FONT, rand } from "../theme";
import { Hero, type HeroArms, type HeroExpression, type HeroLook } from "../characters/Hero";
import { Bunty, type BuntyExpression } from "../characters/Bunty";

export const CHAR = { x: 280, y: 754, s: 1.3 };       // bust placement
export const DESK_Y = 1430;
export const LAPTOP = { x: 750, y: 1330 };             // where the flying email lands
export const MONITOR = { x: 540, y: 470 };             // Bunty's centre monitor

/** an <svg> showing a set: full 1080 x 1920, or the centre 540-wide strip for a split-screen half, or any box */
export const SetView: React.FC<{ crop?: "full" | "half" | [number, number, number, number]; style?: React.CSSProperties; children: React.ReactNode }> = ({ crop = "full", style, children }) => {
  const vb = crop === "full" ? [0, 0, 1080, 1920] : crop === "half" ? [270, 0, 540, 1920] : crop;
  return <svg viewBox={vb.join(" ")} preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%", display: "block", ...style }}>{children}</svg>;
};

// ---------------------------------------------------------------- WallClock
export const WallClock: React.FC<{ x: number; y: number; r?: number; label: string; t: number }> = ({ x, y, r = 78, label, t }) => {
  const m = /(\d+):(\d+)/.exec(label), hh = m ? +m[1] : 9, mm = m ? +m[2] : 58;
  const ma = (mm / 60) * 360 + t * 0.4, ha = ((hh % 12) / 12) * 360 + (mm / 60) * 30;
  return <g>
    <circle cx={x} cy={y} r={r + 10} fill="#fff" stroke="#CBD5E1" strokeWidth={8} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={x - 3} y={y - r + 4} width={6} height={i % 3 ? 10 : 18} fill="#334155" transform={`rotate(${i * 30} ${x} ${y})`} />)}
    <rect x={x - 5} y={y - r * 0.5} width={10} height={r * 0.5} rx={5} fill="#1F2937" transform={`rotate(${ha} ${x} ${y})`} />
    <rect x={x - 3.5} y={y - r * 0.8} width={7} height={r * 0.8} rx={3.5} fill="#1F2937" transform={`rotate(${ma} ${x} ${y})`} />
    <rect x={x - 1.5} y={y - r * 0.85} width={3} height={r * 0.95} fill={COL.red} transform={`rotate(${(t * 60) % 360} ${x} ${y})`} />
    <circle cx={x} cy={y} r={7} fill={COL.red} />
    <rect x={x - 150} y={y + r + 22} width={300} height={62} rx={31} fill="#1F2937" />
    <text x={x} y={y + r + 64} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#fff">{label}</text>
  </g>;
};

// ---------------------------------------------------------------- the OFFICE
export const Office: React.FC<{ t: number; look: HeroLook; expression: HeroExpression; time: string; sip?: number; lean?: number; laptopGlow?: number; hero?: boolean;
  night?: boolean; clock?: boolean; inWindow?: React.ReactNode; arms?: HeroArms }> =
  ({ t, look, expression, time, sip = 0, lean = 0, laptopGlow = 0, hero = true, night = false, clock = true, inWindow, arms }) => (
  <g>
    <defs>
      <linearGradient id="ofWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COL.officeWall2} /><stop offset="1" stopColor={COL.officeWall} /></linearGradient>
      <linearGradient id="ofSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ECBFF" /><stop offset="1" stopColor="#E3F3FF" /></linearGradient>
      <linearGradient id="ofBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF1C2" stopOpacity="0.75" /><stop offset="1" stopColor="#FFF1C2" stopOpacity="0" /></linearGradient>
      <linearGradient id="ofDesk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COL.wood} /><stop offset="1" stopColor={COL.woodDark} /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#ofWall)" />
    {/* window with sky, sun and city */}
    <rect x={60} y={240} width={430} height={640} rx={14} fill="#fff" />
    <rect x={80} y={260} width={390} height={600} fill={night ? "#0B1426" : "url(#ofSky)"} />
    {night ? <g>{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={95 + rand(i) * 360} cy={280 + rand(i + 20) * 300} r={2 + rand(i + 40) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}<circle cx={380} cy={340} r={36} fill="#F8FAFC" /><circle cx={396} cy={330} r={32} fill="#0B1426" /></g>
      : <><circle cx={170} cy={360} r={56} fill={COL.sun} opacity={0.95} /><circle cx={170} cy={360} r={86} fill={COL.sun} opacity={0.25 + 0.06 * Math.sin(t * 2)} /></>}
    {[[90, 640, 70, 220], [170, 580, 60, 280], [240, 680, 80, 180], [330, 600, 70, 260], [410, 660, 60, 200]].map(([x, y, w, h], i) =>
      <g key={i}><rect x={x} y={y} width={w} height={h} fill={i % 2 ? "#9DB7D3" : "#B5CAE0"} />{Array.from({ length: 6 }, (_, j) => <rect key={j} x={x + 12 + (j % 2) * 26} y={y + 20 + Math.floor(j / 2) * 44} width={14} height={22} fill="#E8F1FB" />)}</g>)}
    {inWindow && <g><clipPath id="ofWin"><rect x={80} y={260} width={390} height={600} /></clipPath><g clipPath="url(#ofWin)">{inWindow}</g></g>}
    <rect x={80} y={260} width={390} height={90} fill="#F1F5F9" /><g stroke="#E2E8F0" strokeWidth={4}>{[0, 1, 2, 3].map((i) => <line key={i} x1={80} x2={470} y1={276 + i * 22} y2={276 + i * 22} />)}</g>
    <rect x={271} y={260} width={8} height={600} fill="#fff" /><rect x={80} y={556} width={390} height={8} fill="#fff" />
    {/* sunbeams through the window */}
    {!night && <path d={`M470 300 L1080 ${1100 + Math.sin(t * 0.7) * 20} L1080 1600 L470 860Z`} fill="url(#ofBeam)" opacity={0.55} />}
    {/* whiteboard with sticky notes */}
    <rect x={590} y={620} width={420} height={250} rx={12} fill="#fff" stroke="#CBD5E1" strokeWidth={6} />
    {["#FDE68A", "#BBF7D0", "#BFDBFE", "#FBCFE8"].map((c, i) => <rect key={i} x={616 + i * 96} y={650 + (i % 2) * 30} width={74} height={74} fill={c} transform={`rotate(${(i - 1.5) * 3} ${653 + i * 96} ${687})`} />)}
    <path d="M620 800 q60 -40 120 0 t120 0" stroke="#60A5FA" strokeWidth={6} fill="none" /><path d="M900 820 l40 -50 l20 30" stroke={COL.red} strokeWidth={6} fill="none" />
    {clock && <WallClock x={600} y={390} label={time} t={t} />}
    {/* shelf + framed MANKIND poster */}
    <rect x={40} y={960} width={220} height={150} rx={10} fill="#fff" stroke="#CBD5E1" strokeWidth={5} /><text x={150} y={1048} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#14878C">MANKIND</text>
    {hero && <g transform={`translate(${CHAR.x} ${CHAR.y}) scale(${CHAR.s})`}><Hero look={look} expression={expression} t={t} sip={sip} lean={lean} arms={arms} /></g>}
    {/* desk */}
    <rect x={0} y={DESK_Y - 20} width={1080} height={40} rx={10} fill="#F2D9B6" />
    <rect x={0} y={DESK_Y + 10} width={1080} height={490} fill="url(#ofDesk)" />
    <rect x={120} y={DESK_Y + 90} width={300} height={130} rx={12} fill="#D8B88E" /><rect x={240} y={DESK_Y + 148} width={60} height={12} rx={6} fill="#A47F55" />
    {/* plant */}
    <g transform="translate(360 1300)">
      {[-50, -20, 10, 40, 70].map((a, i) => <path key={i} d="M0 0 q-30 -60 0 -130 q30 70 0 130z" fill={i % 2 ? COL.plant : COL.plantDark} transform={`rotate(${a + Math.sin(t * 1.5 + i) * 3})`} />)}
      <path d="M-46 0 L46 0 L36 120 L-36 120Z" fill="#E07A5F" /><rect x={-52} y={-8} width={104} height={20} rx={8} fill="#C9654D" />
    </g>
    {/* laptop, seen from behind (screen faces the hero) */}
    <g transform={`translate(${LAPTOP.x} ${LAPTOP.y})`}>
      <path d="M-130 -120 L130 -120 L120 96 L-120 96Z" fill="#CBD5E1" /><path d="M-130 -120 L130 -120 L120 96 L-120 96Z" fill="#fff" opacity={0.25} />
      <circle cx={0} cy={-14} r={26} fill="#E2E8F0" /><text x={0} y={-3} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#14878C">M</text>
      <rect x={-150} y={96} width={300} height={18} rx={9} fill="#94A3B8" />
      {laptopGlow > 0 && <rect x={-136} y={-126} width={272} height={228} rx={14} fill="none" stroke={COL.cyan} strokeWidth={8} opacity={laptopGlow} />}
    </g>
  </g>
);

// ---------------------------------------------------------------- the HACKER DEN
const codeLines = (seed: number) => Array.from({ length: 40 }, (_, i) => ({ w: 0.25 + rand(seed * 100 + i) * 0.7, indent: Math.floor(rand(seed * 300 + i) * 3), hi: rand(seed * 700 + i) > 0.82 }));
const MONS: [number, number][] = [[350, 1], [540, 2], [730, 3]];

export const Monitors: React.FC<{ t: number; blocked?: number }> = ({ t, blocked = 0 }) => <g>
  {MONS.map(([x, seed], k) => {
    const lines = codeLines(seed), w = 176, h = 132, y = MONITOR.y, flash = blocked > 0 && Math.floor(blocked * 8) % 2 === 0;
    return <g key={k} transform={`translate(${x} ${y}) rotate(${(k - 1) * 4})`}>
      <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={10} fill="#05080F" stroke="#1E293B" strokeWidth={4} />
      <clipPath id={`scr${k}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} /></clipPath>
      <g clipPath={`url(#scr${k})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={blocked > 0 ? (flash ? "#B91C1C" : "#450A0A") : "#06101C"} />
        {blocked > 0 ? <g>
          <text x={0} y={8} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#fff">BLOCKED</text>
          <path d="M-20 -46 h40 v14 h-40z M-14 -46 v-10 a14 14 0 0 1 28 0 v10" fill="none" stroke="#fff" strokeWidth={4} />
          <text x={0} y={46} textAnchor="middle" fontFamily="monospace" fontSize={16} fill="#FECACA">ACCESS DENIED</text></g>
          : lines.map((l, i) => { const yy = -h / 2 + 10 + ((i * 11 - t * 60 * (1 + k * 0.3)) % (40 * 11) + 40 * 11) % (40 * 11);
            return yy < h / 2 ? <rect key={i} x={-w / 2 + 10 + l.indent * 14} y={yy} width={(w - 30) * l.w} height={5} rx={2} fill={l.hi ? COL.cyan : COL.neon} opacity={l.hi ? 0.9 : 0.75} /> : null; })}
      </g>
      <rect x={-12} y={h / 2 + 10} width={24} height={40} fill="#1E293B" />
    </g>;
  })}
</g>;

export const Den: React.FC<{ t: number; expression: BuntyExpression; blocked?: number; headphonesOn?: boolean; bunty?: boolean }> = ({ t, expression, blocked = 0, headphonesOn = true, bunty = true }) => (
  <g>
    <defs>
      <radialGradient id="denGlow" cx="0.5" cy="0.28" r="0.5"><stop offset="0" stopColor={blocked > 0 ? "#7F1D1D" : "#14532D"} stopOpacity="0.85" /><stop offset="1" stopColor={COL.navy} stopOpacity="0" /></radialGradient>
      <linearGradient id="denWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A31" /><stop offset="1" stopColor={COL.navy} /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#denWall)" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={0} x2={1080} y1={140 + i * 90} y2={140 + i * 90} stroke="#16223D" strokeWidth={2} />)}
    <rect width={1080} height={1920} fill="url(#denGlow)" />
    {/* posters and a neon sign */}
    <rect x={70} y={230} width={170} height={230} rx={8} fill="#1E293B" stroke="#334155" strokeWidth={4} /><circle cx={155} cy={320} r={44} fill="none" stroke={COL.cyan} strokeWidth={6} /><path d="M135 320 l14 14 l28 -30" stroke={COL.cyan} strokeWidth={6} fill="none" />
    <text x={540} y={230} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="none" stroke={COL.neon} strokeWidth={2} opacity={0.6 + 0.3 * Math.sin(t * 6)} letterSpacing={6}>{"<BUNTY/>"}</text>
    <Monitors t={t} blocked={blocked} />
    {/* pizza box on the shelf, empty cans */}
    <rect x={820} y={820} width={210} height={30} rx={6} fill="#8B5E34" /><rect x={830} y={790} width={190} height={32} rx={4} fill="#D6A35C" />
    {bunty && <g transform={`translate(${CHAR.x} ${CHAR.y}) scale(${CHAR.s})`}><Bunty expression={expression} t={t} headphonesOn={headphonesOn} /></g>}
    {/* desk with an LED strip */}
    <rect x={0} y={DESK_Y - 16} width={1080} height={36} fill="#1E293B" />
    <rect x={0} y={DESK_Y + 18} width={1080} height={8} fill={blocked > 0 ? COL.red : COL.neon} opacity={0.85} />
    <rect x={0} y={DESK_Y + 26} width={1080} height={480} fill="#0F172A" />
    <rect x={0} y={DESK_Y + 26} width={1080} height={60} fill={blocked > 0 ? COL.red : COL.neon} opacity={0.08} />
    {/* RGB keyboard, energy cans, crumbs */}
    <g transform={`translate(540 ${DESK_Y - 24})`}><rect x={-170} y={-18} width={340} height={36} rx={8} fill="#111827" stroke={COL.neon} strokeWidth={2} />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-160 + (i % 11) * 29} y={-12 + Math.floor(i / 11) * 14} width={24} height={10} rx={2} fill={["#22D3EE", "#39FF88", "#A78BFA"][(i + Math.floor(t * 8)) % 3]} opacity={0.6} />)}</g>
    {[[810, 0], [870, 1], [925, 2]].map(([x, i]) => <g key={i} transform={`translate(${x} ${DESK_Y - 40}) rotate(${i === 2 ? 70 : 0})`}><rect x={-20} y={-36} width={40} height={72} rx={8} fill={i === 1 ? "#A3E635" : "#38BDF8"} /><rect x={-20} y={-14} width={40} height={20} fill="#0F172A" opacity={0.4} /></g>)}
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={180 + rand(i) * 260} cy={DESK_Y - 8 + rand(i + 40) * 14} r={4 + rand(i + 80) * 4} fill="#F59E0B" />)}
  </g>
);
