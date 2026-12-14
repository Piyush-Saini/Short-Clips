// A shared flat-vector character rig. Local coordinates: the HEAD CENTRE is (0, 0); shoulders at y≈105,
// waist at y≈330, feet at y≈700. Arms are two-bone IK chains driven by hand targets, so a pose is just
// "where are the hands". Characters (Rahul, Suresh, Doctor …) configure this rig.
import React from "react";
import { rand } from "../theme";

export type Vec = [number, number];

export type Look = {
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: "neat" | "side" | "saltpepper" | "bun" | "short" | "wavy" | "temples";
  shirt: string;
  shirtShade: string;
  sleeves: "full" | "half";
  trousers: string;
  shoes: string;
  build?: number; // 1 = slim, 1.15 = broader
  roundFace?: boolean;
};

export type Face = {
  brows: "neutral" | "up" | "skeptic" | "frown" | "soft";
  eyes: "open" | "happy" | "wide" | "narrow";
  mouth: "neutral" | "smile" | "grin" | "o" | "smirk" | "flat";
};

export type Arms = {
  L: Vec; // screen-left hand target
  R: Vec; // screen-right hand target
  front?: "L" | "R"; // which arm is drawn last (crossed arms)
  fingerR?: boolean; // raised index finger on the right hand
  fingersR?: number; // counting: this many raised fingers on the right hand
  palmsTogether?: boolean; // namaste
};

export type RigProps = {
  t: number;
  seed: number;
  look: Look;
  face: Face;
  arms: Arms;
  talking?: boolean;
  lookX?: number; // -1..1 where the eyes and face turn
  legs?: "stand" | "walk" | "sit" | "none";
  walkPhase?: number; // radians
  view?: "front" | "back";
  lean?: number; // whole upper body rotation in degrees (about the waist)
  headTilt?: number; // degrees
  headDY?: number;
  // layers drawn by the character on top of the rig
  torsoOverlay?: React.ReactNode; // over the shirt (coat, lanyard, bag strap)
  headOverlay?: React.ReactNode; // over the face (glasses, moustache)
  hairOverlay?: React.ReactNode; // over the hair (reading glasses on the head, pen)
  behind?: React.ReactNode; // behind the whole body (bag)
  inHandL?: React.ReactNode; // drawn at the left hand position
  inHandR?: React.ReactNode;
  sleeveColor?: string; // override (white coat)
  sleeveShade?: string;
};

const SH_L: Vec = [-80, 108];
const SH_R: Vec = [80, 108];
const L1 = 112;
const L2 = 104;

/** two-bone IK: elbow position for a shoulder S reaching hand H, bent outward (side = -1 left, +1 right) */
export const ik = (S: Vec, H: Vec, side: -1 | 1): Vec => {
  const dx = H[0] - S[0];
  const dy = H[1] - S[1];
  let d = Math.hypot(dx, dy);
  d = Math.max(Math.abs(L1 - L2) + 1, Math.min(L1 + L2 - 0.5, d));
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  const px = S[0] + a * ux;
  const py = S[1] + a * uy;
  const e1: Vec = [px - h * uy, py + h * ux];
  const e2: Vec = [px + h * uy, py - h * ux];
  // outward first, then downward
  const score = (e: Vec) => e[0] * side * 1.0 + e[1] * 0.35;
  return score(e1) > score(e2) ? e1 : e2;
};

/** where a hand actually ends up (targets out of reach are pulled in) */
export const reach = (S: Vec, H: Vec): Vec => {
  const dx = H[0] - S[0];
  const dy = H[1] - S[1];
  const d = Math.hypot(dx, dy);
  const m = L1 + L2 - 0.5;
  return d <= m ? H : [S[0] + (dx / d) * m, S[1] + (dy / d) * m];
};

/** one natural blink per 7-second slot, at an irregular moment inside it (on average every ~7 s, never metronomic) */
export const blinkAmount = (t: number, seed: number) => {
  const SLOT = 7;
  const tt = t + rand(seed + 7) * SLOT;
  const n = Math.floor(tt / SLOT);
  const at = n * SLOT + 0.5 + rand(seed * 31 + n * 7.13) * (SLOT - 1.2);
  const ph = tt - at;
  return ph >= 0 && ph < 0.16 ? 1 - Math.abs(ph - 0.08) / 0.08 : 0;
};

const Arm: React.FC<{ S: Vec; H: Vec; side: -1 | 1; sleeve: string; shade: string; skin: string; half: boolean; finger?: boolean; fingers?: number; palm?: boolean }> = ({ S, H, side, sleeve, shade, skin, half, finger, fingers, palm }) => {
  const Hh = reach(S, H);
  const E = ik(S, Hh, side);
  const w = 36;
  return (
    <g>
      <line x1={S[0]} y1={S[1]} x2={E[0]} y2={E[1]} stroke={sleeve} strokeWidth={w + 4} strokeLinecap="round" />
      {half ? (
        <>
          <line x1={E[0]} y1={E[1]} x2={Hh[0]} y2={Hh[1]} stroke={skin} strokeWidth={w - 8} strokeLinecap="round" />
          <line x1={S[0]} y1={S[1]} x2={(S[0] + E[0] * 2) / 3} y2={(S[1] + E[1] * 2) / 3} stroke={sleeve} strokeWidth={w + 6} strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1={E[0]} y1={E[1]} x2={Hh[0]} y2={Hh[1]} stroke={sleeve} strokeWidth={w} strokeLinecap="round" />
          <line x1={E[0]} y1={E[1]} x2={Hh[0]} y2={Hh[1]} stroke={shade} strokeWidth={4} strokeLinecap="round" opacity={0.35} transform={`translate(${side * 9},0)`} />
        </>
      )}
      {palm ? (
        <ellipse cx={Hh[0] - side * 2} cy={Hh[1] - 8} rx={13} ry={24} fill={skin} />
      ) : (
        <circle cx={Hh[0]} cy={Hh[1]} r={18} fill={skin} />
      )}
      {finger && <rect x={Hh[0] - 6} y={Hh[1] - 46} width={12} height={36} rx={6} fill={skin} />}
      {!!fingers && Array.from({ length: fingers }, (_, i) => {
        const a = fingers === 1 ? 0 : -24 + (48 * i) / (fingers - 1);
        return <rect key={i} x={Hh[0] - 5} y={Hh[1] - 44} width={10} height={32} rx={5} fill={skin} transform={`rotate(${a} ${Hh[0]} ${Hh[1] - 8})`} />;
      })}
    </g>
  );
};

const Hair: React.FC<{ look: Look; back?: boolean }> = ({ look, back }) => {
  const c = look.hair;
  if (back) {
    return (
      <g>
        <path d="M -60 -6 C -66 -60 -30 -84 0 -84 C 32 -84 66 -60 60 -6 C 58 22 40 40 0 44 C -40 40 -58 22 -60 -6 Z" fill={c} />
        {look.hairStyle === "neat" && <path d="M -40 -50 Q 0 -62 40 -50" stroke="#000" strokeOpacity={0.2} strokeWidth={4} fill="none" />}
      </g>
    );
  }
  switch (look.hairStyle) {
    case "neat":
      return (
        <g>
          <path d="M -60 -8 C -66 -58 -34 -86 4 -84 C 40 -84 66 -60 60 -10 C 52 -30 46 -44 30 -50 C 10 -40 -24 -40 -44 -46 C -52 -34 -56 -22 -60 -8 Z" fill={c} />
          <path d="M -38 -62 Q 0 -78 38 -60" stroke="#fff" strokeOpacity={0.12} strokeWidth={6} fill="none" />
        </g>
      );
    case "side":
      return (
        <g>
          <path d="M -60 -4 C -68 -60 -30 -88 6 -84 C 44 -82 68 -56 60 -4 C 56 -26 50 -40 36 -46 L -20 -48 C -38 -44 -52 -26 -60 -4 Z" fill={c} />
          <path d="M -20 -48 C -10 -60 20 -66 36 -46" stroke="#fff" strokeOpacity={0.12} strokeWidth={5} fill="none" />
        </g>
      );
    case "saltpepper":
      return (
        <g>
          <path d="M -60 -6 C -66 -58 -32 -84 4 -82 C 42 -82 66 -58 60 -6 C 56 -28 48 -40 34 -46 C 12 -38 -22 -40 -42 -46 C -52 -32 -56 -20 -60 -6 Z" fill={c} />
          {[-40, -24, -8, 8, 24, 40].map((x, i) => (
            <path key={i} d={`M ${x} -74 q ${4 + (i % 2) * 3} 12 ${2} 24`} stroke="#4A4A4A" strokeWidth={3} fill="none" opacity={0.55} />
          ))}
          <path d="M -60 -6 Q -62 14 -56 26 M 60 -6 Q 62 14 56 26" stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "bun":
      return (
        <g>
          <circle cx={0} cy={-84} r={30} fill={c} />
          <path d="M -62 10 C -70 -60 -30 -86 2 -84 C 36 -84 70 -60 62 10 C 58 -20 50 -36 30 -46 Q 0 -30 -30 -46 C -48 -36 -58 -20 -62 10 Z" fill={c} />
        </g>
      );
    case "wavy":
      return (
        <g>
          <path d="M -62 -2 C -72 -64 -30 -92 6 -88 C 46 -86 72 -58 62 -2 C 58 -24 52 -38 40 -44 C 30 -36 18 -46 6 -40 C -6 -48 -18 -38 -30 -44 C -44 -40 -56 -24 -62 -2 Z" fill={c} />
          {[-34, -10, 14, 38].map((x, i) => <path key={i} d={`M ${x - 12} -70 q 10 -14 22 0`} stroke="#fff" strokeOpacity={0.14} strokeWidth={5} fill="none" />)}
        </g>
      );
    case "temples":
      return (
        <g>
          <path d="M -60 -8 C -66 -58 -34 -86 4 -84 C 40 -84 66 -60 60 -10 C 52 -30 46 -44 30 -50 C 10 -40 -24 -40 -44 -46 C -52 -34 -56 -22 -60 -8 Z" fill={c} />
          <path d="M -60 -8 C -62 -24 -58 -36 -50 -44 L -46 -10 Z M 60 -10 C 62 -24 58 -36 50 -44 L 46 -10 Z" fill="#A9A9A9" />
        </g>
      );
    default:
      return <path d="M -60 -8 C -64 -56 -30 -84 2 -82 C 38 -82 64 -56 60 -8 C 54 -32 40 -46 0 -46 C -40 -46 -54 -32 -60 -8 Z" fill={c} />;
  }
};

export const Rig: React.FC<RigProps> = (p) => {
  const { look, face, arms, t, seed } = p;
  const lookX = p.lookX ?? 0;
  const view = p.view ?? "front";
  const legs = p.legs ?? "stand";
  const build = look.build ?? 1;
  const blink = blinkAmount(t, seed);
  const sleeve = p.sleeveColor ?? look.shirt;
  const sleeveShade = p.sleeveShade ?? look.shirtShade;
  const half = look.sleeves === "half" && !p.sleeveColor;

  // ---------- legs
  const legW = 54;
  let legsEl: React.ReactNode = null;
  if (legs === "stand" || legs === "walk") {
    const sw = legs === "walk" ? Math.sin(p.walkPhase ?? 0) * 22 : 0;
    const leg = (x: number, ang: number, k: number) => (
      <g key={k} transform={`rotate(${ang} ${x} 340)`}>
        <rect x={x - legW / 2} y={330} width={legW} height={356} rx={18} fill={look.trousers} />
        <ellipse cx={x + 8} cy={694} rx={40} ry={18} fill={look.shoes} />
      </g>
    );
    legsEl = <g>{leg(-30, sw, 1)}{leg(30, -sw, 2)}</g>;
  } else if (legs === "sit") {
    legsEl = (
      <g>
        <path d={`M -78 318 L 78 318 L 92 420 L -92 420 Z`} fill={look.trousers} />
        <rect x={-88} y={400} width={58} height={250} rx={18} fill={look.trousers} />
        <rect x={30} y={400} width={58} height={250} rx={18} fill={look.trousers} />
        <ellipse cx={-62} cy={656} rx={40} ry={17} fill={look.shoes} />
        <ellipse cx={62} cy={656} rx={40} ry={17} fill={look.shoes} />
      </g>
    );
  }

  // ---------- torso
  const sx = 88 * build;
  const wx = 74 * build;
  const torso = (
    <g>
      <path d={`M ${-sx} 128 Q ${-sx} 90 ${-58} 86 L 58 86 Q ${sx} 90 ${sx} 128 L ${wx} 336 L ${-wx} 336 Z`} fill={look.shirt} />
      <path d={`M ${wx - 14} 150 L ${wx} 336 L ${wx - 22} 336 Z`} fill={look.shirtShade} opacity={0.6} />
      {view === "front" ? (
        <>
          <path d="M -24 84 L 0 116 L 24 84 L 14 80 L 0 98 L -14 80 Z" fill={look.shirtShade} />
          <line x1={0} y1={116} x2={0} y2={330} stroke={look.shirtShade} strokeWidth={3} />
          {[150, 200, 250, 300].map((y) => <circle key={y} cx={4} cy={y} r={3.5} fill={look.shirtShade} />)}
        </>
      ) : (
        <path d="M -40 84 Q 0 98 40 84" stroke={look.shirtShade} strokeWidth={6} fill="none" />
      )}
      {legs !== "none" && <rect x={-wx} y={322} width={wx * 2} height={16} rx={4} fill="#2B2B2B" />}
    </g>
  );

  // ---------- head
  const fx = lookX * 9; // face features shift
  const eyeRy = face.eyes === "wide" ? 14 : face.eyes === "narrow" ? 6.5 : 11.5;
  const eyeY = 0;
  const eye = (cx: number) => {
    const ry = Math.max(1.2, eyeRy * (1 - blink));
    if (face.eyes === "happy" && blink < 0.5) {
      return <path d={`M ${cx - 11} ${eyeY + 3} Q ${cx} ${eyeY - 10} ${cx + 11} ${eyeY + 3}`} stroke="#1B1B1B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    }
    return (
      <g>
        <ellipse cx={cx} cy={eyeY} rx={10.5} ry={ry} fill="#fff" />
        {ry > 3 && <circle cx={cx + lookX * 3.5} cy={eyeY + 1} r={face.eyes === "wide" ? 5.5 : 6.5} fill="#1E1A18" />}
        {ry > 3 && <circle cx={cx + lookX * 3.5 + 2} cy={eyeY - 2} r={1.8} fill="#fff" />}
        {face.eyes === "narrow" && <path d={`M ${cx - 12} ${eyeY - 5} L ${cx + 12} ${eyeY - 5}`} stroke={look.skinShade} strokeWidth={5} />}
      </g>
    );
  };
  const brows = (() => {
    const L = -24 + fx, R = 24 + fx;
    const c = look.hairStyle === "saltpepper" ? "#5A5A5A" : "#1F1A17";
    const sw = 6;
    const d = (x: number, y1: number, y2: number, mirror: number) => `M ${x - 13 * mirror} ${y1} Q ${x} ${Math.min(y1, y2) - 5} ${x + 13 * mirror} ${y2}`;
    switch (face.brows) {
      case "up": return <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round"><path d={d(L, -30, -34, 1)} /><path d={d(R, -34, -30, 1)} /></g>;
      case "skeptic": return <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round"><path d={d(L, -21, -17, 1)} /><path d={d(R, -32, -26, 1)} /></g>;
      case "frown": return <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round"><path d={d(L, -24, -18, 1)} /><path d={d(R, -18, -24, 1)} /></g>;
      case "soft": return <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round"><path d={d(L, -21, -26, 1)} /><path d={d(R, -26, -21, 1)} /></g>;
      default: return <g stroke={c} strokeWidth={sw} fill="none" strokeLinecap="round"><path d={d(L, -22, -23, 1)} /><path d={d(R, -23, -22, 1)} /></g>;
    }
  })();
  const mouth = (() => {
    const mx = fx * 0.9, my = 38;
    if (p.talking) {
      const o = 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + seed) * Math.cos(t * 5.3 + seed * 2));
      return (
        <g>
          <ellipse cx={mx} cy={my + 2} rx={12 + o * 2} ry={3 + o * 9} fill="#7A2E2E" />
          {o > 0.4 && <ellipse cx={mx} cy={my + 6 + o * 3} rx={7} ry={3} fill="#D9686E" />}
        </g>
      );
    }
    switch (face.mouth) {
      case "smile": return <path d={`M ${mx - 16} ${my - 2} Q ${mx} ${my + 14} ${mx + 16} ${my - 2}`} stroke="#6B2B2B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "grin": return <path d={`M ${mx - 18} ${my - 4} Q ${mx} ${my + 20} ${mx + 18} ${my - 4} Z`} fill="#7A2E2E" stroke="#6B2B2B" strokeWidth={2} />;
      case "o": return <ellipse cx={mx} cy={my + 3} rx={8} ry={10} fill="#7A2E2E" />;
      case "smirk": return <path d={`M ${mx - 13} ${my + 2} Q ${mx + 4} ${my + 7} ${mx + 16} ${my - 5}`} stroke="#6B2B2B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      case "flat": return <path d={`M ${mx - 13} ${my + 3} L ${mx + 13} ${my + 1}`} stroke="#6B2B2B" strokeWidth={4.5} strokeLinecap="round" />;
      default: return <path d={`M ${mx - 12} ${my + 1} Q ${mx} ${my + 6} ${mx + 12} ${my + 1}`} stroke="#6B2B2B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    }
  })();
  const rx = look.roundFace ? 64 : 58;
  const ry = look.roundFace ? 66 : 68;
  const head = view === "front" ? (
    <g>
      <circle cx={-rx + 2} cy={6} r={13} fill={look.skinShade} />
      <circle cx={rx - 2} cy={6} r={13} fill={look.skinShade} />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={look.skin} />
      <path d={`M ${-rx + 6} 24 Q 0 ${ry + 18} ${rx - 6} 24 Q 0 ${ry + 4} ${-rx + 6} 24`} fill={look.skinShade} opacity={0.35} />
      <Hair look={look} />
      {p.hairOverlay}
      {brows}
      {eye(-24 + fx)}
      {eye(24 + fx)}
      <path d={`M ${fx + 2} 8 Q ${fx + 8} 20 ${fx} 22`} stroke={look.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
      <ellipse cx={-38 + fx} cy={22} rx={9} ry={5} fill="#E8837B" opacity={face.mouth === "smile" || face.mouth === "grin" ? 0.35 : 0.15} />
      <ellipse cx={38 + fx} cy={22} rx={9} ry={5} fill="#E8837B" opacity={face.mouth === "smile" || face.mouth === "grin" ? 0.35 : 0.15} />
      {mouth}
      {p.headOverlay}
    </g>
  ) : (
    <g>
      <circle cx={-rx + 2} cy={6} r={13} fill={look.skinShade} />
      <circle cx={rx - 2} cy={6} r={13} fill={look.skinShade} />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={look.skin} />
      <Hair look={look} back />
    </g>
  );

  const armL = <Arm key="L" S={SH_L} H={arms.L} side={-1} sleeve={sleeve} shade={sleeveShade} skin={look.skin} half={half} palm={arms.palmsTogether} />;
  const armR = <Arm key="R" S={SH_R} H={arms.R} side={1} sleeve={sleeve} shade={sleeveShade} skin={look.skin} half={half} finger={arms.fingerR} fingers={arms.fingersR} palm={arms.palmsTogether} />;
  const handL = reach(SH_L, arms.L);
  const handR = reach(SH_R, arms.R);
  const order = arms.front === "L" ? [armR, armL] : [armL, armR];

  return (
    <g>
      {p.behind}
      {legsEl}
      <g transform={`rotate(${p.lean ?? 0} 0 330)`}>
        <rect x={-18} y={46} width={36} height={46} fill={look.skinShade} />
        {torso}
        {p.torsoOverlay}
        <g transform={`translate(0 ${p.headDY ?? 0}) rotate(${p.headTilt ?? 0} 0 60)`}>{head}</g>
        {view === "front" && order}
        {view === "back" && order}
        {p.inHandL && <g transform={`translate(${handL[0]} ${handL[1]})`}>{p.inHandL}</g>}
        {p.inHandR && <g transform={`translate(${handR[0]} ${handR[1]})`}>{p.inHandR}</g>}
      </g>
    </g>
  );
};

/** Positions a rig on screen: (x, y) = HEAD CENTRE in screen px, s = scale. */
export const Placed: React.FC<{ x: number; y: number; s: number; flip?: boolean; children: React.ReactNode; opacity?: number }> = ({ x, y, s, flip, children, opacity }) => (
  <svg
    style={{ position: "absolute", left: x - 300 * s, top: y - 200 * s, width: 600 * s, height: 1000 * s, overflow: "visible", opacity }}
    viewBox="-300 -200 600 1000"
  >
    <g transform={flip ? "scale(-1 1)" : undefined}>{children}</g>
  </svg>
);
