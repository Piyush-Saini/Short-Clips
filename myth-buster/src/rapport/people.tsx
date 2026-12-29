// Hand-drawn vector cast for "Rapport Builds Recognition": soft shading, highlights, fabric folds, hair detail.
// One rig (feet at 0,0, ~980 px tall) with per-character looks; poses are driven per frame by the scenes.
import React from "react";

export type Look = {
  id: string; skin: string; skinShade: string; skinLight: string; hair: string; hairLight: string;
  hairStyle: "side" | "wavy" | "grey" | "bun";
  shirt: string; shirtShade: string; shirtLight: string; trousers: string; trousersShade: string;
  coat?: boolean; scrubs?: string; mask?: string; glasses?: boolean; female?: boolean; moustache?: boolean;
  lanyard: string; bag?: boolean; tablet?: boolean; shoes: string; lips: string;
};
export type Pose = {
  t: number; blink?: boolean; tilt?: number; turn?: number; lookX?: number; lookY?: number;
  mouth?: number; smile?: number; brow?: number;
  armL?: [number, number]; armR?: [number, number]; walk?: number; walkAmt?: number; lean?: number;
  rim?: number; rimColor?: string; cheer?: number; lids?: number; // lids: 0 open … 1 eyes cast down
};

export const MR1: Look = {
  id: "mr1", skin: "#c98d62", skinShade: "#a86d47", skinLight: "#e0a97f", hair: "#1c1716", hairLight: "#4a3c36", hairStyle: "side",
  shirt: "#8e96a3", shirtShade: "#6c7482", shirtLight: "#b3bac5", trousers: "#253353", trousersShade: "#18223a",
  lanyard: "#1f5f8b", bag: true, tablet: true, shoes: "#2a211d", lips: "#9a5a45",
};
export const MR2: Look = {
  id: "mr2", skin: "#bf8358", skinShade: "#9b623d", skinLight: "#d9a074", hair: "#1a1412", hairLight: "#55433a", hairStyle: "wavy",
  shirt: "#9cc4ea", shirtShade: "#76a2cc", shirtLight: "#c4dff6", trousers: "#253353", trousersShade: "#18223a",
  lanyard: "#1f5f8b", bag: true, shoes: "#2a211d", lips: "#94543f",
};
export const DOC1: Look = {
  id: "doc1", skin: "#d39d74", skinShade: "#b07a53", skinLight: "#e8b892", hair: "#b8bcc2", hairLight: "#e2e4e8", hairStyle: "grey",
  shirt: "#c9d6e3", shirtShade: "#a6b5c5", shirtLight: "#e4ecf3", trousers: "#3a3f4a", trousersShade: "#262a32",
  coat: true, glasses: true, moustache: true, lanyard: "#6b7f93", shoes: "#2a211d", lips: "#a2634d",
};
export const DOC2: Look = {
  id: "doc2", skin: "#c88a60", skinShade: "#a56a43", skinLight: "#e2a87c", hair: "#2a1b15", hairLight: "#6a4a3a", hairStyle: "bun",
  shirt: "#2f9c94", shirtShade: "#237a73", shirtLight: "#4fb8ae", trousers: "#2f9c94", trousersShade: "#237a73",
  coat: true, scrubs: "#2f9c94", mask: "#9fd3ea", female: true, lanyard: "#c0763a", shoes: "#f2f2f2", lips: "#b0584c",
};

const SH = { x: 112, y: -742 }; // shoulder joint (mirrored)
const UA = 172, FA = 158;       // upper arm, forearm
const rad = (d: number) => (d * Math.PI) / 180;
/** forward kinematics: hand position for side (-1 left / +1 right) */
export const handPos = (side: -1 | 1, arm: [number, number]) => {
  const a = rad(arm[0]) * -side, e = rad(arm[1]) * side;
  const ex = side * SH.x + -Math.sin(a) * UA, ey = SH.y + Math.cos(a) * UA;
  const fx = ex + -Math.sin(a + e) * FA, fy = ey + Math.cos(a + e) * FA;
  return { x: fx, y: fy, elbow: { x: ex, y: ey } };
};

const Arm: React.FC<{ L: Look; side: -1 | 1; arm: [number, number]; sleeve: string; sleeveShade: string; cuff: string }> = ({ L, side, arm, sleeve, sleeveShade, cuff }) => {
  const a = arm[0] * -side, e = arm[1] * side;
  return (
    <g transform={`translate(${side * SH.x} ${SH.y}) rotate(${a})`}>
      <path d={`M-26,-14 C-30,40 -26,110 -22,${UA} L22,${UA} C26,110 30,40 26,-14 C14,-26 -14,-26 -26,-14 Z`} fill={sleeve} />
      <path d={`M${side * 14},0 C${side * 20},50 ${side * 18},120 ${side * 14},${UA}`} stroke={sleeveShade} strokeWidth={14} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d={`M${-side * 12},30 C${-side * 8},60 ${-side * 10},90 ${-side * 6},120`} stroke="#ffffff" strokeWidth={5} fill="none" opacity={0.18} strokeLinecap="round" />
      <path d={`M-16,${UA - 30} Q0,${UA - 22} 16,${UA - 34}`} stroke={sleeveShade} strokeWidth={3} fill="none" opacity={0.6} />
      <g transform={`translate(0 ${UA}) rotate(${e})`}>
        <path d={`M-22,-6 C-24,50 -21,110 -18,${FA - 14} L18,${FA - 14} C21,110 24,50 22,-6 Z`} fill={sleeve} />
        <path d={`M${side * 12},0 C${side * 16},60 ${side * 14},110 ${side * 12},${FA - 14}`} stroke={sleeveShade} strokeWidth={11} fill="none" opacity={0.5} strokeLinecap="round" />
        <path d={`M-14,40 Q0,50 14,36`} stroke={sleeveShade} strokeWidth={3} fill="none" opacity={0.5} />
        <rect x={-20} y={FA - 26} width={40} height={18} rx={6} fill={cuff} />
        {/* hand */}
        <g transform={`translate(0 ${FA - 6})`}>
          <path d="M-17,0 C-20,18 -18,36 -10,46 C-4,52 6,52 12,46 C19,36 20,16 17,0 Z" fill={L.skin} />
          <path d={`M${side * 16},4 C${side * 24},14 ${side * 24},26 ${side * 16},32`} stroke={L.skin} strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M-8,30 L-8,44 M0,32 L0,48 M8,30 L8,44" stroke={L.skinShade} strokeWidth={2} opacity={0.5} />
          <path d={`M${side * 12},2 C${side * 16},16 ${side * 14},34 ${side * 8},46`} stroke={L.skinShade} strokeWidth={6} opacity={0.35} fill="none" />
        </g>
      </g>
    </g>
  );
};

const Leg: React.FC<{ L: Look; side: -1 | 1; thigh: number; knee: number }> = ({ L, side, thigh, knee }) => (
  <g transform={`translate(${side * 46} -455) rotate(${thigh})`}>
    <path d="M-46,-6 L44,-6 C42,70 38,150 34,215 L-36,215 C-40,150 -44,70 -46,-6 Z" fill={`url(#${L.id}tr)`} />
    <path d={`M${side * 4},10 C${side * 6},80 ${side * 4},150 ${side * 2},215`} stroke={L.trousersShade} strokeWidth={2.5} opacity={0.7} fill="none" />
    <path d="M-30,190 Q0,200 30,186" stroke={L.trousersShade} strokeWidth={3} opacity={0.5} fill="none" />
    <g transform={`translate(0 212) rotate(${knee})`}>
      <path d="M-36,-4 L34,-4 C32,70 30,140 29,200 L-31,200 C-33,140 -35,70 -36,-4 Z" fill={`url(#${L.id}tr)`} />
      <path d={`M${side * 2},4 C${side * 3},80 ${side * 2},150 ${side * 1},198`} stroke={L.trousersShade} strokeWidth={2.5} opacity={0.6} fill="none" />
      <path d="M-28,170 Q0,180 28,168" stroke={L.trousersShade} strokeWidth={3} opacity={0.45} fill="none" />
      <path d={`M-34,196 C-36,214 -30,226 ${side > 0 ? -20 : -50},228 L${side > 0 ? 52 : 24},228 C${side > 0 ? 62 : 34},226 ${side > 0 ? 60 : 32},208 34,196 Z`} fill={L.shoes} />
      <path d={`M-22,204 C-10,200 10,200 24,206`} stroke="#ffffff" strokeWidth={3} opacity={0.22} fill="none" />
    </g>
  </g>
);

export const Person: React.FC<{ look: Look; pose: Pose; x: number; y: number; s?: number; flip?: boolean; hideLegs?: boolean }> = ({ look: L, pose: P, x, y, s = 1, flip, hideLegs }) => {
  const id = L.id;
  const br = Math.sin((P.t * 2 * Math.PI) / 3.6);
  const walking = P.walk !== undefined; const wa = P.walkAmt ?? 1;
  const ph = P.walk ?? 0;
  const bob = walking ? -Math.abs(Math.sin(ph)) * 10 * wa : 0;
  const thighL = walking ? Math.sin(ph) * 22 * wa : 0, thighR = walking ? -Math.sin(ph) * 22 * wa : 0;
  const kneeL = walking ? Math.max(0, -Math.sin(ph + 0.9)) * 26 * wa : 0, kneeR = walking ? Math.max(0, Math.sin(ph + 0.9)) * 26 * wa : 0;
  const armL: [number, number] = P.armL ?? (walking ? [6 + Math.sin(ph) * -14 * wa, 10] : [8, 8]);
  const armR: [number, number] = P.armR ?? (walking ? [6 + Math.sin(ph) * 14 * wa, 10] : [8, 8]);
  const tilt = P.tilt ?? 0, turn = P.turn ?? 0, mouth = P.mouth ?? 0, smile = P.smile ?? 0.35, brow = P.brow ?? 0;
  const lx = (P.lookX ?? 0) * 4 + turn * 5, ly = (P.lookY ?? 0) * 3;
  const fx = turn * 12; // facial feature shift for head turn
  const breathY = br * 3 + bob, lean = P.lean ?? 0;
  const sleeve = L.coat ? "#f7f8fa" : L.shirt, sleeveShade = L.coat ? "#c9d2dc" : L.shirtShade, cuff = L.coat ? "#e9edf2" : L.shirtShade;
  const rim = P.rim ?? 0, rimC = P.rimColor ?? "#ffcf86";
  const hR = handPos(1, armR);
  const female = !!L.female;
  const faceD = female
    ? "M-62,-905 C-64,-855 -54,-818 -30,-796 C-14,-784 14,-784 30,-796 C54,-818 64,-855 62,-905 C60,-948 34,-968 0,-968 C-34,-968 -60,-948 -62,-905 Z"
    : "M-66,-905 C-68,-852 -60,-814 -34,-792 C-16,-779 16,-779 34,-792 C60,-814 68,-852 66,-905 C64,-950 36,-972 0,-972 C-36,-972 -64,-950 -66,-905 Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <linearGradient id={`${id}sh`} x1="0" x2="1"><stop offset="0" stopColor={L.shirtLight} /><stop offset="0.45" stopColor={L.shirt} /><stop offset="1" stopColor={L.shirtShade} /></linearGradient>
        <linearGradient id={`${id}tr`} x1="0" x2="1"><stop offset="0" stopColor={L.trousers} /><stop offset="1" stopColor={L.trousersShade} /></linearGradient>
        <linearGradient id={`${id}co`} x1="0" x2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.55" stopColor="#f2f4f7" /><stop offset="1" stopColor="#cdd6e0" /></linearGradient>
        <radialGradient id={`${id}fc`} cx="0.38" cy="0.4" r="0.75"><stop offset="0" stopColor={L.skinLight} /><stop offset="0.55" stopColor={L.skin} /><stop offset="1" stopColor={L.skinShade} /></radialGradient>
        <linearGradient id={`${id}nk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L.skinShade} /><stop offset="1" stopColor={L.skin} /></linearGradient>
        <linearGradient id={`${id}hr`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={L.hairLight} /><stop offset="0.5" stopColor={L.hair} /><stop offset="1" stopColor={L.hair} /></linearGradient>
        <filter id={`${id}rimf`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      {/* contact shadow */}
      {!hideLegs && <ellipse cx={0} cy={4} rx={walking ? 120 : 130} ry={18} fill="rgba(0,0,0,0.22)" style={{ filter: "blur(6px)" }} />}
      {!hideLegs && (
        <g transform={`translate(0 ${bob * 0.4})`}>
          <Leg L={L} side={-1} thigh={thighL} knee={kneeL} />
          <Leg L={L} side={1} thigh={thighR} knee={kneeR} />
        </g>
      )}
      <g transform={`translate(0 ${breathY}) rotate(${lean} 0 -460)`}>
        {/* back hair for bun */}
        {L.hairStyle === "bun" && (
          <g transform={`rotate(${tilt} 0 -800) translate(0 -800) scale(1.13) translate(0 800)`}>
            <path d="M-70,-900 C-80,-830 -70,-790 -56,-770 L56,-770 C70,-790 80,-830 70,-900 Z" fill={L.hair} />
            <circle cx={16} cy={-984} r={36} fill={`url(#${id}hr)`} />
            <path d="M-6,-1000 C6,-1010 26,-1012 40,-998" stroke={L.hairLight} strokeWidth={4} fill="none" opacity={0.6} />
          </g>
        )}
        {/* arms behind (left) */}
        <Arm L={L} side={-1} arm={armL} sleeve={sleeve} sleeveShade={sleeveShade} cuff={cuff} />
        {/* torso */}
        <path d="M-60,-792 C-96,-784 -122,-770 -130,-742 L-120,-600 C-112,-540 -102,-500 -94,-458 L94,-458 C102,-500 112,-540 120,-600 L130,-742 C122,-770 96,-784 60,-792 Z" fill={`url(#${id}sh)`} />
        {/* fabric folds */}
        <g stroke={L.shirtShade} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d="M-104,-700 C-96,-660 -98,-620 -104,-584" strokeWidth={5} />
          <path d="M104,-700 C96,-660 98,-620 104,-584" strokeWidth={6} />
          <path d="M-74,-480 C-64,-505 -50,-512 -34,-470" strokeWidth={3.5} />
          <path d="M30,-468 C44,-505 60,-508 72,-482" strokeWidth={3.5} />
          <path d="M-60,-620 C-40,-600 -30,-580 -36,-540" strokeWidth={3} opacity={0.5} />
          <path d="M56,-640 C40,-610 40,-585 48,-552" strokeWidth={3} opacity={0.5} />
        </g>
        <path d="M-88,-740 C-70,-720 -70,-660 -80,-600" stroke="#ffffff" strokeWidth={8} opacity={0.14} fill="none" strokeLinecap="round" />
        {!L.coat && (<>
          <line x1={0} y1={-776} x2={0} y2={-462} stroke={L.shirtShade} strokeWidth={3} />
          {[-724, -664, -604, -544].map((by) => <circle key={by} cx={4} cy={by} r={4.5} fill={L.shirtLight} stroke={L.shirtShade} strokeWidth={1.5} />)}
          <path d="M30,-690 L82,-690 L80,-636 L32,-636 Z" fill="none" stroke={L.shirtShade} strokeWidth={2.5} opacity={0.8} />
          <path d="M30,-690 L82,-690 L81,-676 L31,-676 Z" fill={L.shirtShade} opacity={0.35} />
        </>)}
        {/* belt */}
        {!L.coat && (<><rect x={-95} y={-472} width={190} height={18} rx={3} fill="#2a211d" /><rect x={-14} y={-474} width={28} height={22} rx={4} fill="none" stroke="#c9b48a" strokeWidth={4} /></>)}
        {/* scrubs V + coat */}
        {L.coat && (<>
          {L.scrubs && <path d="M-60,-792 L0,-660 L60,-792 Z" fill={L.scrubs} />}
          {L.scrubs && <path d="M-44,-792 L0,-690 L44,-792" stroke="#1f6f69" strokeWidth={5} fill="none" />}
          {!L.scrubs && <path d="M-50,-792 L0,-640 L50,-792 Z" fill={L.shirt} />}
          {!L.scrubs && <path d="M-10,-760 L10,-760 L16,-640 L0,-610 L-16,-640 Z" fill="#40607e" />}
          <path d="M-62,-794 C-98,-786 -124,-772 -132,-742 L-124,-560 C-118,-470 -116,-400 -114,-330 L-24,-330 L-22,-560 L-6,-650 L-48,-800 Z" fill={`url(#${id}co)`} />
          <path d="M62,-794 C98,-786 124,-772 132,-742 L124,-560 C118,-470 116,-400 114,-330 L24,-330 L22,-560 L6,-650 L48,-800 Z" fill={`url(#${id}co)`} />
          <path d="M-48,-800 L-6,-650 L-28,-640 L-56,-700 L-74,-690 Z" fill="#e3e8ee" />
          <path d="M48,-800 L6,-650 L28,-640 L56,-700 L74,-690 Z" fill="#d7dee6" />
          <path d="M-24,-560 L-24,-330 M24,-560 L24,-330" stroke="#c2ccd7" strokeWidth={3} />
          <path d="M-100,-560 L-46,-560 L-46,-500 L-100,-500 Z" fill="none" stroke="#c9d2dc" strokeWidth={3} />
          <rect x={-88} y={-586} width={6} height={36} rx={2} fill="#1f5f8b" /><rect x={-76} y={-582} width={6} height={32} rx={2} fill="#c0392b" />
          <path d="M-110,-700 C-102,-650 -104,-600 -110,-560" stroke="#cdd5de" strokeWidth={6} fill="none" opacity={0.8} />
          <path d="M108,-700 C100,-650 102,-600 110,-560" stroke="#c3ccd6" strokeWidth={7} fill="none" opacity={0.8} />
          <path d="M60,-500 C70,-470 72,-420 66,-380" stroke="#cbd3dc" strokeWidth={4} fill="none" />
        </>)}
        {/* collar */}
        {!L.coat && (<>
          <path d="M-40,-798 C-20,-790 20,-790 40,-798 L36,-776 C16,-770 -16,-770 -36,-776 Z" fill={L.shirtShade} />
          <path d="M-4,-788 L-54,-800 L-44,-744 Z" fill={L.shirtLight} stroke={L.shirtShade} strokeWidth={2} />
          <path d="M4,-788 L54,-800 L44,-744 Z" fill={L.shirt} stroke={L.shirtShade} strokeWidth={2} />
          <path d="M-44,-744 L-30,-736 M44,-744 L30,-736" stroke={L.shirtShade} strokeWidth={3} opacity={0.6} />
        </>)}
        {/* lanyard + ID */}
        <g transform={`rotate(${br * 1.2} 0 -790)`}>
          <path d="M-30,-790 C-24,-720 -12,-660 -4,-618 M30,-790 C24,-720 12,-660 4,-618" stroke={L.lanyard} strokeWidth={6} fill="none" />
          <rect x={-26} y={-622} width={52} height={70} rx={6} fill="#ffffff" stroke="#d4dbe3" strokeWidth={2} />
          <rect x={-26} y={-622} width={52} height={16} rx={5} fill={L.lanyard} />
          <rect x={-14} y={-600} width={28} height={24} rx={3} fill="#cfd8e2" />
          <rect x={-16} y={-570} width={32} height={4} rx={2} fill="#9aa8b6" /><rect x={-12} y={-562} width={24} height={4} rx={2} fill="#c2ccd6" />
        </g>
        {/* bag strap + bag */}
        {L.bag && (<>
          <path d="M-96,-772 L98,-500" stroke="#1d2a44" strokeWidth={13} strokeLinecap="round" />
          <path d="M-96,-772 L98,-500" stroke="#3a4c6e" strokeWidth={3} strokeLinecap="round" opacity={0.7} transform="translate(-4 2)" />
          <g transform={`translate(${118} ${-470 + bob * 0.3}) rotate(${walking ? Math.sin(ph) * 4 : 0})`}>
            <rect x={-48} y={-40} width={110} height={118} rx={14} fill="#1f2d4a" />
            <path d="M-48,-26 C-48,-36 -40,-40 -34,-40 L48,-40 C56,-40 62,-34 62,-26 L62,22 L-48,22 Z" fill="#2c3e62" />
            <rect x={0} y={14} width={22} height={12} rx={3} fill="#c9b48a" />
            <path d="M-40,-30 L54,-30" stroke="#ffffff" strokeWidth={2} opacity={0.15} />
          </g>
        </>)}
        {/* neck */}
        <path d="M-25,-812 L25,-812 L27,-778 C14,-770 -14,-770 -27,-778 Z" fill={`url(#${id}nk)`} />
        {/* mask pulled down around neck */}
        {L.mask && (<>
          <path d="M-46,-806 C-30,-786 30,-786 46,-806 L44,-778 C26,-760 -26,-760 -44,-778 Z" fill={L.mask} />
          <path d="M-40,-796 C-20,-782 20,-782 40,-796 M-42,-786 C-20,-772 20,-772 42,-786" stroke="#7fb9d3" strokeWidth={2} fill="none" />
        </>)}
        {/* head */}
        <g transform={`rotate(${tilt} 0 -800) translate(0 -800) scale(1.13) translate(0 800)`}>
          {/* ears */}
          <ellipse cx={-66 + fx * 0.3} cy={-876} rx={11} ry={20} fill={L.skin} />
          <ellipse cx={66 + fx * 0.3} cy={-876} rx={11} ry={20} fill={L.skinShade} />
          <path d={`M${-68 + fx * 0.3},-886 C-74,-878 -72,-866 ${-66 + fx * 0.3},-862`} stroke={L.skinShade} strokeWidth={3} fill="none" opacity={0.7} />
          {female && <circle cx={-66} cy={-852} r={5} fill="#e7c36a" />}
          {female && <circle cx={66} cy={-852} r={5} fill="#d4ae55" />}
          <path d={faceD} fill={`url(#${id}fc)`} />
          {/* jaw + cheek shading */}
          <path d={female ? "M30,-796 C54,-818 64,-855 62,-905 C56,-860 46,-822 22,-800 Z" : "M34,-792 C60,-814 68,-852 66,-905 C60,-858 50,-818 26,-796 Z"} fill={L.skinShade} opacity={0.45} />
          <ellipse cx={-36 + fx} cy={-846} rx={16} ry={9} fill="#e0705a" opacity={female ? 0.22 : 0.12} />
          <ellipse cx={36 + fx} cy={-846} rx={16} ry={9} fill="#e0705a" opacity={female ? 0.22 : 0.12} />
          {/* eyebrows */}
          <g fill="none" stroke={L.hairStyle === "grey" ? "#8e9196" : L.hair} strokeLinecap="round" strokeWidth={female ? 5 : 7}>
            <path d={`M${-44 + fx},${-912 - brow * 6} Q${-28 + fx},${-922 - brow * 8} ${-12 + fx},${-914 - brow * 5}`} />
            <path d={`M${12 + fx},${-914 - brow * 5} Q${28 + fx},${-922 - brow * 8} ${44 + fx},${-912 - brow * 6}`} />
          </g>
          {/* eyes */}
          {[-1, 1].map((sd) => {
            const ex = sd * 27 + fx, ey = -888;
            return P.blink ? (
              <path key={sd} d={`M${ex - 12},${ey + 1} Q${ex},${ey + 6} ${ex + 12},${ey + 1}`} stroke="#2a1d18" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            ) : (
              <g key={sd}>
                <ellipse cx={ex} cy={ey} rx={12.5} ry={female ? 9.5 : 8.5} fill="#fbfaf7" />
                <circle cx={ex + lx} cy={ey + ly + 0.5} r={7} fill="#4a2d1e" />
                <circle cx={ex + lx} cy={ey + ly + 0.5} r={3.4} fill="#120b08" />
                <circle cx={ex + lx - 2.5} cy={ey + ly - 2.5} r={2} fill="#ffffff" />
                <path d={`M${ex - 13},${ey - 2} Q${ex},${ey - (female ? 13 : 11)} ${ex + 13},${ey - 2}`} stroke="#2a1d18" strokeWidth={female ? 3.6 : 3} fill="none" strokeLinecap="round" />
                {female && <path d={`M${ex + sd * 10},${ey - 6} l${sd * 6},-4`} stroke="#2a1d18" strokeWidth={2.4} strokeLinecap="round" />}
                {(P.lids ?? 0) > 0 && (() => {
                  const ly2 = ey - 10 + (P.lids ?? 0) * 13;
                  return <>
                    <path d={`M${ex - 14},${ly2} Q${ex},${ly2 + 4} ${ex + 14},${ly2} L${ex + 14},${ey - 13} L${ex - 14},${ey - 13} Z`} fill={L.skin} />
                    <path d={`M${ex - 13},${ly2} Q${ex},${ly2 + 4} ${ex + 13},${ly2}`} stroke="#2a1d18" strokeWidth={female ? 3.6 : 3} fill="none" strokeLinecap="round" />
                  </>;
                })()}
              </g>
            );
          })}
          {/* glasses */}
          {L.glasses && (
            <g fill="rgba(200,225,240,0.18)" stroke="#3c4148" strokeWidth={4}>
              <rect x={-50 + fx} y={-906} width={44} height={34} rx={9} />
              <rect x={6 + fx} y={-906} width={44} height={34} rx={9} />
              <path d={`M${-6 + fx},-892 Q${fx},-898 ${6 + fx},-892`} fill="none" />
              <path d={`M${-50 + fx},-896 L-64,-890 M${50 + fx},-896 L64,-890`} fill="none" />
              <path d={`M${-44 + fx},-900 l10,-2`} stroke="#ffffff" strokeWidth={3} opacity={0.6} />
            </g>
          )}
          {/* nose */}
          <path d={`M${-2 + fx * 1.2},-880 C${-4 + fx * 1.2},-862 ${-12 + fx * 1.2},-852 ${-8 + fx * 1.2},-846 C${-2 + fx * 1.2},-842 ${8 + fx * 1.2},-843 ${11 + fx * 1.2},-848`} stroke={L.skinShade} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <ellipse cx={2 + fx * 1.2} cy={-852} rx={4} ry={2.5} fill="#ffffff" opacity={0.25} />
          {/* moustache */}
          {L.moustache && <path d={`M${-24 + fx},-830 C${-12 + fx},-840 ${-2 + fx},-836 ${fx},-834 C${2 + fx},-836 ${12 + fx},-840 ${24 + fx},-830 C${12 + fx},-832 ${4 + fx},-829 ${fx},-828 C${-4 + fx},-829 ${-12 + fx},-832 ${-24 + fx},-830 Z`} fill="#9a9da3" />}
          {/* mouth */}
          {mouth > 0.08 ? (
            <g transform={`translate(${fx} -820)`}>
              <path d={`M-16,-2 Q0,${-4 + smile * 2} 16,-2 Q12,${6 + mouth * 12} 0,${8 + mouth * 13} Q-12,${6 + mouth * 12} -16,-2 Z`} fill="#5a2620" />
              <path d={`M-11,${1} Q0,${-1} 11,${1} L10,4 Q0,3 -10,4 Z`} fill="#ffffff" opacity={0.9} />
              <ellipse cx={0} cy={5 + mouth * 9} rx={7} ry={3 + mouth * 2} fill="#c45b55" />
            </g>
          ) : (
            <g transform={`translate(${fx} -822)`}>
              <path d={`M-18,${-smile * 2} Q0,${smile * 12} 18,${-smile * 2}`} stroke="#6b3028" strokeWidth={4} fill="none" strokeLinecap="round" />
              {smile > 0.5 && <path d={`M-14,${-smile * 1} Q0,${smile * 9} 14,${-smile * 1} Q0,${smile * 4} -14,${-smile * 1} Z`} fill="#ffffff" opacity={0.85} />}
              <path d={`M-8,${8 + smile * 4} Q0,${11 + smile * 4} 8,${8 + smile * 4}`} stroke={L.lips} strokeWidth={2.5} fill="none" opacity={0.45} />
            </g>
          )}
          {/* hair */}
          {L.hairStyle === "side" && (<>
            <path d="M-70,-892 C-74,-950 -46,-996 4,-998 C52,-1000 78,-962 72,-892 C66,-918 60,-936 46,-944 C20,-930 -20,-934 -44,-950 C-56,-940 -64,-920 -70,-892 Z" fill={`url(#${id}hr)`} />
            <path d="M-44,-950 C-20,-976 26,-978 52,-958" stroke={L.hairLight} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
            <path d="M-20,-948 C-30,-966 -26,-982 -10,-990" stroke="#0e0b0a" strokeWidth={3} fill="none" opacity={0.6} />
            <path d="M-70,-892 L-66,-862 L-60,-892 Z M72,-892 L66,-862 L60,-892 Z" fill={L.hair} />
          </>)}
          {L.hairStyle === "wavy" && (<>
            <path d="M-72,-890 C-80,-956 -44,-1004 6,-1004 C58,-1004 82,-960 72,-890 C68,-916 62,-930 54,-936 C48,-922 30,-916 22,-932 C12,-916 -10,-914 -18,-932 C-28,-914 -48,-916 -54,-936 C-62,-926 -68,-910 -72,-890 Z" fill={`url(#${id}hr)`} />
            <path d="M-50,-958 C-36,-984 -10,-990 8,-976 M14,-978 C30,-992 56,-984 62,-956" stroke={L.hairLight} strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />
            <path d="M-36,-944 C-30,-956 -20,-960 -12,-952 M24,-948 C30,-960 42,-960 48,-950" stroke="#0c0908" strokeWidth={3} fill="none" opacity={0.5} />
            <path d="M-72,-890 L-66,-860 L-60,-890 Z M72,-890 L66,-860 L60,-890 Z" fill={L.hair} />
          </>)}
          {L.hairStyle === "grey" && (<>
            <path d="M-70,-884 C-76,-930 -60,-962 -36,-972 C-50,-950 -56,-922 -58,-896 Z M70,-884 C76,-930 60,-962 36,-972 C50,-950 56,-922 58,-896 Z" fill={`url(#${id}hr)`} />
            <path d="M-36,-972 C-16,-986 16,-986 36,-972 C20,-978 -20,-978 -36,-972 Z" fill={L.hair} opacity={0.8} />
            <path d="M-62,-930 C-58,-946 -50,-956 -40,-962 M62,-930 C58,-946 50,-956 40,-962" stroke="#8d9198" strokeWidth={3} fill="none" />
            <path d="M-30,-950 C-10,-958 12,-958 30,-950" stroke={L.skinShade} strokeWidth={2.5} fill="none" opacity={0.45} />
          </>)}
          {L.hairStyle === "bun" && (<>
            <path d="M-66,-886 C-74,-950 -40,-990 2,-990 C44,-990 76,-950 66,-886 C60,-920 48,-950 26,-960 C14,-948 4,-944 0,-954 C-6,-944 -18,-948 -28,-960 C-48,-948 -60,-922 -66,-886 Z" fill={`url(#${id}hr)`} />
            <path d="M0,-988 L0,-954" stroke="#120b08" strokeWidth={2.5} opacity={0.6} />
            <path d="M-8,-984 C-30,-978 -50,-960 -58,-930 M8,-984 C30,-978 50,-960 58,-930" stroke={L.hairLight} strokeWidth={3.5} fill="none" opacity={0.55} />
            <path d="M-62,-900 C-66,-880 -64,-862 -58,-850" stroke={L.hair} strokeWidth={4} fill="none" strokeLinecap="round" />
          </>)}
          {/* warm rim light on the face edge */}
          {rim > 0.01 && (
            <path d={female ? "M62,-905 C64,-855 54,-818 30,-796 M62,-905 C60,-948 34,-968 0,-972" : "M66,-905 C68,-852 60,-814 34,-792 M66,-905 C64,-950 36,-976 0,-1000"} stroke={rimC} strokeWidth={7} fill="none" opacity={rim} filter={`url(#${id}rimf)`} strokeLinecap="round" />
          )}
        </g>
        {/* tablet held in the right hand */}
        {L.tablet && (
          <g transform={`translate(${hR.x - 30} ${hR.y - 70}) rotate(-8)`}>
            <rect x={-70} y={-40} width={130} height={96} rx={10} fill="#22262e" />
            <rect x={-62} y={-32} width={114} height={80} rx={5} fill="#3b6f9e" />
            <path d="M-62,-32 L20,-32 L-30,48 L-62,48 Z" fill="#ffffff" opacity={0.12} />
          </g>
        )}
        {rim > 0.01 && <path d="M60,-792 C96,-784 122,-770 130,-742" stroke={rimC} strokeWidth={7} fill="none" opacity={rim * 0.7} filter={`url(#${id}rimf)`} />}
        {/* arm in front (right) */}
        <Arm L={L} side={1} arm={armR} sleeve={sleeve} sleeveShade={sleeveShade} cuff={cuff} />
      </g>
    </g>
  );
};

/** natural blink schedule: closed for ~0.12 s every 2.6–4.4 s */
export const blinkAt = (t: number, seed: number) => {
  const period = 2.6 + ((seed * 9301) % 17) / 10;
  const ph = (t + seed * 0.71) % period;
  return ph < 0.12;
};
/** mouth flap while talking (only while that character's bubble is typing) */
export const flap = (t: number, talking: boolean) => (talking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13.5) * Math.sin(t * 7.1 + 1)) : 0);
