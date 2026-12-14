// OJONETA cast — same rig and flat style as Myth Buster. Placed by HEAD CENTRE (x, y) at scale s.
// PNG override works the same way: /public/characters/<vivek|manager|glaucoma-doctor>/<expression>.png
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode, useT } from "../context";
import { Placed, Rig, type Arms, type Face, type Look, type Vec } from "../characters/rig";
import { DOCTOR_COAT, rimlessSpecs } from "../characters/Characters";

type Base = { x: number; y: number; s: number; talking?: boolean; lookX?: number; opacity?: number; handL?: Vec; handR?: Vec };

const Png: React.FC<Base & { name: string; expression: string; children: React.ReactNode }> = ({ name, expression, x, y, s, opacity, children }) => {
  const { has } = useEpisode();
  const path = `characters/${name}/${expression}.png`;
  if (!has(path)) return <>{children}</>;
  const w = 520 * s;
  return <Img src={staticFile(path)} style={{ position: "absolute", left: x - w / 2, top: y - 0.12 * 1.9 * w, width: w, opacity }} />;
};

// ------------------------------------------------------------------ props
export const Tablet: React.FC = () => (
  <g transform="translate(-8 -70)">
    <rect x={-58} y={-40} width={116} height={84} rx={10} fill="#1E2430" />
    <rect x={-50} y={-33} width={100} height={70} rx={5} fill="#8ECAE6" />
    <path d="M -40 20 L -20 4 L 0 12 L 20 -10 L 40 -2" stroke="#D62828" strokeWidth={5} fill="none" />
  </g>
);
export const Notebook: React.FC = () => (
  <g transform="translate(0 -40) rotate(-8)">
    <rect x={-46} y={-56} width={92} height={112} rx={6} fill="#F4A261" />
    <rect x={-40} y={-50} width={82} height={100} rx={4} fill="#FFFDF5" />
    {[-30, -12, 6, 24].map((y) => <line key={y} x1={-32} y1={y} x2={34} y2={y} stroke="#C9D3DF" strokeWidth={3} />)}
  </g>
);
/** office bag hanging from the hand */
export const Bag: React.FC = () => (
  <g>
    <path d="M -22 -4 Q -22 -26 0 -26 Q 22 -26 22 -4" stroke="#3B2A1E" strokeWidth={7} fill="none" />
    <rect x={-74} y={-6} width={148} height={104} rx={14} fill="#5A3E2B" />
    <rect x={-74} y={-6} width={148} height={30} rx={12} fill="#6E4C35" />
    <rect x={-12} y={16} width={24} height={16} rx={4} fill="#C9A877" />
  </g>
);
export const Pen: React.FC = () => <g transform="rotate(35)"><rect x={-4} y={-50} width={8} height={54} rx={3} fill="#0B2545" /></g>;

/** front view of a scooter; drawn over the rider's legs (local rig coordinates) */
const ScooterFront: React.FC<{ skin: string }> = ({ skin }) => (
  <g>
    <path d="M -96 330 L 96 330 L 70 640 L -70 640 Z" fill="#C0392B" />
    <path d="M -96 330 L 96 330 L 88 380 L -88 380 Z" fill="#A93226" />
    <rect x={-22} y={630} width={44} height={120} rx={20} fill="#1D1D1D" />
    <rect x={-60} y={600} width={120} height={36} rx={14} fill="#922B21" />
    <circle cx={0} cy={420} r={34} fill="#FFF6C9" stroke="#7B7B7B" strokeWidth={8} />
    <rect x={-150} y={282} width={300} height={16} rx={8} fill="#2B2B2B" />
    <rect x={-12} y={260} width={24} height={70} fill="#2B2B2B" />
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <line x1={sd * 92} y1={286} x2={sd * 120} y2={214} stroke="#2B2B2B" strokeWidth={6} />
        <ellipse cx={sd * 126} cy={204} rx={22} ry={16} fill="#3A3A3A" stroke="#999" strokeWidth={3} />
        <circle cx={sd * 132} cy={290} r={18} fill={skin} />
      </g>
    ))}
  </g>
);

// ------------------------------------------------------------------ VIVEK (MR)
export type VivekExpression = "frustrated" | "sheepish" | "listening" | "confused" | "hopeful" | "amazed" | "lightbulb-smile";
export type VivekPose = "standing" | "walking" | "on-bike" | "holding-tablet" | "taking-notes" | "sitting";
const VIVEK: Look = {
  skin: "#BE8460", skinShade: "#9C6643", hair: "#141010", hairStyle: "wavy",
  shirt: "#F7F8FA", shirtShade: "#CDD4DE", sleeves: "half", trousers: "#6B7078", shoes: "#1E1E1E",
};
const VIVEK_FACE: Record<VivekExpression, Face> = {
  frustrated: { brows: "frown", eyes: "narrow", mouth: "flat" },
  sheepish: { brows: "soft", eyes: "narrow", mouth: "smirk" },
  listening: { brows: "soft", eyes: "open", mouth: "neutral" },
  confused: { brows: "skeptic", eyes: "open", mouth: "o" },
  hopeful: { brows: "soft", eyes: "open", mouth: "smile" },
  amazed: { brows: "up", eyes: "wide", mouth: "grin" },
  "lightbulb-smile": { brows: "up", eyes: "happy", mouth: "grin" },
};
export const Vivek: React.FC<Base & { expression: VivekExpression; pose: VivekPose; walkPhase?: number }> = (p) => {
  const t = useT();
  const pose = p.pose;
  let arms: Arms =
    pose === "on-bike" ? { L: [-132, 290], R: [132, 290] }
      : pose === "holding-tablet" ? { L: [-40, 250], R: [40, 250] }
        : pose === "taking-notes" ? { L: [-46, 250], R: [30, 236] }
          : pose === "sitting" ? { L: [-74, 395], R: [74, 395] }
            : { L: [-98, 325], R: [98, 325] };
  const e = p.expression;
  const free = pose === "standing" || pose === "walking";
  if (e === "frustrated" && free) arms = { L: [-98, 325], R: [36, -34] };
  if (e === "sheepish" && free) arms = { L: [-98, 325], R: [52, -48] };
  if (e === "confused" && free) arms = { L: [-98, 325], R: [70, -62] };
  if (e === "hopeful" && free) arms = { L: [-8, 214], R: [8, 214], palmsTogether: true };
  if (e === "amazed" && free) arms = { L: [-118, 196], R: [118, 196] };
  if (e === "lightbulb-smile" && pose !== "on-bike") arms = { ...arms, R: [128, 4], fingerR: true };
  if (pose === "walking") {
    const sw = Math.sin(p.walkPhase ?? 0) * 26;
    arms = { L: [-96 + sw * 0.4, 322], R: [96 - sw * 0.4, 322] };
  }
  if (p.handL) arms.L = p.handL;
  if (p.handR) arms.R = p.handR;
  const bob = pose === "walking" ? Math.abs(Math.sin(p.walkPhase ?? 0)) * -8 : 0;
  return (
    <Png {...p} name="vivek" expression={e}>
      <Placed x={p.x} y={p.y + bob * p.s} s={p.s} opacity={p.opacity}>
        <Rig
          t={t} seed={57} look={VIVEK} face={VIVEK_FACE[e]} arms={arms} talking={p.talking} lookX={p.lookX}
          legs={pose === "on-bike" || pose === "sitting" ? "sit" : pose === "walking" ? "walk" : "stand"} walkPhase={p.walkPhase}
          behind={<g><rect x={64} y={262} width={96} height={104} rx={14} fill="#1A1A1A" /></g>}
          torsoOverlay={
            <g>
              <path d="M -64 92 L 70 318" stroke="#141414" strokeWidth={14} strokeLinecap="round" />
              <path d="M -22 88 L -6 196 M 22 88 L 6 196" stroke="#13A89E" strokeWidth={7} fill="none" />
              <rect x={-20} y={192} width={40} height={52} rx={6} fill="#fff" stroke="#13A89E" strokeWidth={3} />
              <rect x={-20} y={192} width={40} height={14} rx={4} fill="#13A89E" />
            </g>
          }
          inHandL={pose === "taking-notes" ? <Notebook /> : undefined}
          inHandR={pose === "taking-notes" ? <Pen /> : pose === "holding-tablet" ? <Tablet /> : undefined}
        />
        {pose === "on-bike" && <ScooterFront skin={VIVEK.skin} />}
      </Placed>
    </Png>
  );
};

// ------------------------------------------------------------------ MANAGER
export type ManagerExpression = "concerned" | "reassuring-smile" | "explaining" | "counting-on-fingers" | "agreeing-nod" | "confident";
const MANAGER: Look = {
  skin: "#B57A55", skinShade: "#93603E", hair: "#1E1A17", hairStyle: "temples", build: 1.08,
  shirt: "#BFD7EE", shirtShade: "#93B4D4", sleeves: "full", trousers: "#2A3550", shoes: "#151515",
};
const MANAGER_FACE: Record<ManagerExpression, Face> = {
  concerned: { brows: "frown", eyes: "open", mouth: "flat" },
  "reassuring-smile": { brows: "soft", eyes: "open", mouth: "smile" },
  explaining: { brows: "up", eyes: "open", mouth: "smile" },
  "counting-on-fingers": { brows: "neutral", eyes: "open", mouth: "smile" },
  "agreeing-nod": { brows: "soft", eyes: "happy", mouth: "smile" },
  confident: { brows: "soft", eyes: "open", mouth: "smirk" },
};
export const Manager: React.FC<Base & { expression: ManagerExpression; count?: number; walkPhase?: number; walking?: boolean; holding?: "tablet" | "bag" }> = (p) => {
  const t = useT();
  const e = p.expression;
  let arms: Arms =
    e === "explaining" ? { L: [-98, 325], R: [112, 200] }
      : e === "counting-on-fingers" ? { L: [70, 190], R: [118, 110], fingersR: Math.max(1, Math.min(5, p.count ?? 1)) }
        : e === "confident" ? { L: [-70, 318], R: [70, 318] }
          : { L: [-98, 325], R: [98, 325] };
  if (p.walking) {
    const sw = Math.sin(p.walkPhase ?? 0) * 26;
    arms = { L: [-96 + sw * 0.4, 322], R: [96 - sw * 0.4, 322] };
  }
  if (p.holding === "tablet" && !p.walking) arms = { ...arms, L: [-40, 250], R: [40, 250] };
  if (p.holding === "bag") arms = { ...arms, R: [104, 330] };
  if (p.handL) arms.L = p.handL;
  if (p.handR) arms.R = p.handR;
  const nod = e === "agreeing-nod" ? Math.max(0, Math.sin(t * 7)) * 6 : 0;
  const lx = (p.lookX ?? 0) * 9;
  const blazer = (
    <g>
      <path d="M -100 130 Q -100 90 -62 86 L -24 86 L -6 200 L -14 360 L -80 360 L -84 300 Z" fill="#1F2F55" />
      <path d="M 100 130 Q 100 90 62 86 L 24 86 L 6 200 L 14 360 L 80 360 L 84 300 Z" fill="#1F2F55" />
      <path d="M -24 86 L -44 160 L -8 196" fill="none" stroke="#15223F" strokeWidth={5} />
      <path d="M 24 86 L 44 160 L 8 196" fill="none" stroke="#15223F" strokeWidth={5} />
      <circle cx={-4} cy={250} r={5} fill="#C9D3DF" />
      <path d="M 40 140 l 24 0 l -4 12 l -16 0 Z" fill="#fff" opacity={0.85} />
    </g>
  );
  const face = (
    <g>
      <path d={`M -54 18 Q -52 62 -16 70 Q 0 74 16 70 Q 52 62 54 18 Q 44 52 0 56 Q -44 52 -54 18 Z`} fill="#2A211C" opacity={0.85} />
      <path d={`M ${-22 + lx} 28 Q ${lx} 22 ${22 + lx} 28 Q ${lx} 32 ${-22 + lx} 28 Z`} fill="#2A211C" stroke="#2A211C" strokeWidth={4} />
      <path d="M -40 52 Q -30 60 -20 62" stroke="#9A9A9A" strokeWidth={3} fill="none" opacity={0.7} />
      <g stroke="#1B1B1B" strokeWidth={4.5} fill="none">
        <rect x={-46 + lx} y={-15} width={40} height={28} rx={6} />
        <rect x={6 + lx} y={-15} width={40} height={28} rx={6} />
        <path d={`M ${-6 + lx} -4 L ${6 + lx} -4 M ${-46 + lx} -6 L -60 -2 M ${46 + lx} -6 L 60 -2`} />
      </g>
    </g>
  );
  return (
    <Png {...p} name="manager" expression={e}>
      <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
        <Rig
          t={t} seed={61} look={MANAGER} face={MANAGER_FACE[e]} arms={arms} talking={p.talking} lookX={p.lookX}
          legs={p.walking ? "walk" : "stand"} walkPhase={p.walkPhase} headDY={nod}
          sleeveColor="#1F2F55" sleeveShade="#15223F" torsoOverlay={blazer} headOverlay={face}
          inHandR={p.holding === "tablet" ? <Tablet /> : p.holding === "bag" ? <Bag /> : undefined}
        />
      </Placed>
    </Png>
  );
};

// ------------------------------------------------------------------ GLAUCOMA SPECIALIST
export type GDoctorExpression = "curious" | "interested" | "concerned" | "impressed" | "smiling";
const GDOC: Look = {
  skin: "#C49270", skinShade: "#A27453", hair: "#C4C4C4", hairStyle: "side",
  shirt: "#D8E6F3", shirtShade: "#A9C0D8", sleeves: "full", trousers: "#3A3F4A", shoes: "#1B1B1B", build: 1.06,
};
const GDOC_FACE: Record<GDoctorExpression, Face> = {
  curious: { brows: "up", eyes: "open", mouth: "neutral" },
  interested: { brows: "soft", eyes: "open", mouth: "smile" },
  concerned: { brows: "frown", eyes: "open", mouth: "flat" },
  impressed: { brows: "up", eyes: "happy", mouth: "grin" },
  smiling: { brows: "soft", eyes: "happy", mouth: "smile" },
};
export const GlaucomaDoctor: React.FC<Base & { expression: GDoctorExpression; pointing?: boolean }> = (p) => {
  const t = useT();
  const e = p.expression;
  let arms: Arms =
    p.pointing ? { L: [-86, 300], R: [178, 250], fingerR: true }
      : e === "concerned" ? { L: [62, 214], R: [18, 66], front: "R" }
        : e === "curious" ? { L: [-86, 296], R: [40, 70] }
          : { L: [-86, 300], R: [86, 300] };
  if (p.handL) arms.L = p.handL;
  if (p.handR) arms.R = p.handR;
  const lean = e === "interested" ? 4 : e === "impressed" ? 2 : 0;
  return (
    <Png {...p} name="glaucoma-doctor" expression={e}>
      <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
        <Rig
          t={t} seed={71} look={GDOC} face={GDOC_FACE[e]} arms={arms} talking={p.talking} lookX={p.lookX}
          legs="none" lean={lean} headTilt={e === "curious" ? -6 : 0}
          sleeveColor="#FAFBFC" sleeveShade="#C9D2DC" torsoOverlay={DOCTOR_COAT} headOverlay={rimlessSpecs((p.lookX ?? 0) * 9)}
        />
      </Placed>
    </Png>
  );
};
