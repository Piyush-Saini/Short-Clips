// The cast. Each character takes `expression` + `pose` (+ `talking` while its bubble types) and is placed by its
// HEAD CENTRE (x, y) at scale s. If /public/characters/<name>/<expression>.png exists it is used instead of the drawing
// (the PNG should be a full-body cut-out whose head centre sits 12% from the top, centred horizontally).
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode, useT } from "../context";
import { Placed, Rig, type Arms, type Face, type Look, type Vec } from "./rig";
import { ShowcaseBoxSmall } from "../components/ShowcaseBox";

type Base = { x: number; y: number; s: number; talking?: boolean; lookX?: number; opacity?: number };

const PngOverride: React.FC<{ name: string; expression: string } & Base & { children: React.ReactNode }> = ({ name, expression, x, y, s, opacity, children }) => {
  const { has } = useEpisode();
  const path = `characters/${name}/${expression}.png`;
  if (!has(path)) return <>{children}</>;
  const w = 520 * s;
  return <Img src={staticFile(path)} style={{ position: "absolute", left: x - w / 2, top: y - 0.12 * 1.9 * w, width: w, opacity }} />;
};

// ------------------------------------------------------------------------------------------------ RAHUL (MR)
export type RahulExpression = "neutral" | "smile" | "namaste" | "thinking" | "surprised" | "calm-confident" | "proud";
export type RahulPose = "walking" | "standing" | "sitting" | "holding-box" | "opening-box" | "facing-camera";

const RAHUL: Look = {
  skin: "#C98E62", skinShade: "#A8714A", hair: "#17120F", hairStyle: "neat",
  shirt: "#A9CBEA", shirtShade: "#7FA6CC", sleeves: "full", trousers: "#1D2B4F", shoes: "#151515",
};

const RAHUL_FACE: Record<RahulExpression, Face> = {
  neutral: { brows: "neutral", eyes: "open", mouth: "neutral" },
  smile: { brows: "soft", eyes: "open", mouth: "smile" },
  namaste: { brows: "soft", eyes: "happy", mouth: "smile" },
  thinking: { brows: "frown", eyes: "open", mouth: "flat" },
  surprised: { brows: "up", eyes: "wide", mouth: "o" },
  "calm-confident": { brows: "soft", eyes: "open", mouth: "smirk" },
  proud: { brows: "soft", eyes: "happy", mouth: "grin" },
};

const POSE_ARMS: Record<RahulPose, Arms> = {
  walking: { L: [-98, 322], R: [98, 322] },
  standing: { L: [-98, 325], R: [98, 325] },
  sitting: { L: [-74, 395], R: [74, 395] },
  "holding-box": { L: [-106, 330], R: [98, 325] },
  "opening-box": { L: [-82, 262], R: [82, 262] },
  "facing-camera": { L: [-106, 330], R: [98, 325] },
};

export const Rahul: React.FC<Base & {
  expression: RahulExpression; pose: RahulPose; walkPhase?: number; view?: "front" | "back";
  handR?: Vec; handL?: Vec; inHandR?: React.ReactNode; showBox?: boolean; seed?: number;
}> = (p) => {
  const t = useT();
  const face = RAHUL_FACE[p.expression];
  let arms: Arms = { ...POSE_ARMS[p.pose] };
  const holding = p.pose === "holding-box" || p.pose === "facing-camera";
  if (p.expression === "namaste") arms = { L: [-10, 182], R: [10, 182], palmsTogether: true };
  if (p.expression === "thinking") arms = holding ? { L: arms.L, R: [16, 66] } : { L: [62, 218], R: [16, 66], front: "R" };
  if (p.expression === "proud" && !holding) arms = { L: [-66, 318], R: [66, 318] };
  if (p.expression === "surprised" && !holding && p.pose !== "sitting") arms = { L: [-118, 196], R: [118, 196] };
  if (p.expression === "calm-confident" && !holding && p.pose === "standing") arms = { L: [-98, 325], R: [58, 236] };
  if (p.handR) arms.R = p.handR;
  if (p.handL) arms.L = p.handL;
  const walk = p.pose === "walking";
  const bob = walk ? Math.abs(Math.sin(p.walkPhase ?? 0)) * -8 : 0;
  if (walk) {
    const sw = Math.sin(p.walkPhase ?? 0) * 26;
    arms = { L: [-96 + sw * 0.4, 322 + sw * 0.2], R: [96 - sw * 0.4, 322 - sw * 0.2] };
  }
  const back = p.view === "back";
  const lanyard = !back ? (
    <g>
      <path d="M -22 88 L -6 196 M 22 88 L 6 196" stroke={"#13A89E"} strokeWidth={7} fill="none" />
      <rect x={-20} y={192} width={40} height={52} rx={6} fill="#fff" stroke="#13A89E" strokeWidth={3} />
      <rect x={-20} y={192} width={40} height={14} rx={4} fill="#13A89E" />
      <circle cx={0} cy={222} r={8} fill="#C9D6E3" />
    </g>
  ) : <path d="M -26 84 Q 0 100 26 84" stroke="#13A89E" strokeWidth={7} fill="none" />;
  const strap = <path d={back ? "M 64 92 L -70 318" : "M -64 92 L 70 318"} stroke="#141414" strokeWidth={14} strokeLinecap="round" />;
  const bag = <g><rect x={back ? -160 : 64} y={262} width={96} height={104} rx={14} fill="#1A1A1A" /><rect x={back ? -150 : 74} y={278} width={76} height={10} rx={4} fill="#2E2E2E" /></g>;
  const stubble = !back ? (
    <path d="M -52 20 Q -50 56 -20 66 Q 0 72 20 66 Q 50 56 52 20 Q 40 50 0 54 Q -40 50 -52 20 Z" fill="#3A2A20" opacity={0.16} />
  ) : null;
  return (
    <PngOverride {...p} name="rahul" expression={p.expression}>
      <Placed x={p.x} y={p.y + bob * p.s} s={p.s} opacity={p.opacity}>
        <Rig
          t={t} seed={p.seed ?? 3} look={RAHUL} face={face} arms={arms} talking={p.talking} lookX={p.lookX}
          legs={p.pose === "sitting" ? "sit" : walk ? "walk" : "stand"} walkPhase={p.walkPhase} view={p.view}
          behind={bag}
          torsoOverlay={<>{strap}{lanyard}</>}
          headOverlay={stubble}
          inHandL={holding && p.showBox !== false ? <ShowcaseBoxSmall /> : undefined}
          inHandR={p.inHandR}
        />
      </Placed>
    </PngOverride>
  );
};

// ------------------------------------------------------------------------------------------------ SURESH (chemist)
export type SureshExpression = "namaste" | "friendly" | "explaining" | "smiling";
const SURESH: Look = {
  skin: "#B9794F", skinShade: "#985F3B", hair: "#1B1512", hairStyle: "side", roundFace: true, build: 1.15,
  shirt: "url(#suresh-check)", shirtShade: "#9C8A5E", sleeves: "half", trousers: "#5B4A3A", shoes: "#2A1F17",
};
const SURESH_FACE: Record<SureshExpression, Face> = {
  namaste: { brows: "soft", eyes: "happy", mouth: "grin" },
  friendly: { brows: "soft", eyes: "open", mouth: "smile" },
  explaining: { brows: "up", eyes: "open", mouth: "smile" },
  smiling: { brows: "soft", eyes: "happy", mouth: "grin" },
};
export const Suresh: React.FC<Base & { expression: SureshExpression }> = (p) => {
  const t = useT();
  const arms: Arms =
    p.expression === "namaste" ? { L: [-10, 182], R: [10, 182], palmsTogether: true }
      : p.expression === "explaining" ? { L: [-96, 300], R: [128, 4], fingerR: true }
        : { L: [-92, 300], R: [92, 300] };
  return (
    <PngOverride {...p} name="suresh" expression={p.expression}>
      <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
        <defs>
          <pattern id="suresh-check" width="28" height="28" patternUnits="userSpaceOnUse">
            <rect width="28" height="28" fill="#E9D9AE" />
            <rect width="28" height="8" fill="#C7A86A" opacity="0.55" />
            <rect width="8" height="28" fill="#C7A86A" opacity="0.55" />
            <rect x="16" width="3" height="28" fill="#8C6D3A" opacity="0.4" />
          </pattern>
        </defs>
        <Rig
          t={t} seed={11} look={SURESH} face={SURESH_FACE[p.expression]} arms={arms} talking={p.talking} lookX={p.lookX}
          legs="none"
          sleeveColor="#E2CF9F" sleeveShade="#B59E6B"
          headOverlay={<path d={`M ${-30 + (p.lookX ?? 0) * 8} 30 Q ${(p.lookX ?? 0) * 8} 14 ${30 + (p.lookX ?? 0) * 8} 30 Q ${(p.lookX ?? 0) * 8} 22 ${-30 + (p.lookX ?? 0) * 8} 30 Z`} fill="#16100C" stroke="#16100C" strokeWidth={6} strokeLinejoin="round" />}
          hairOverlay={
            <g>
              <g stroke="#3B2A1E" strokeWidth={4} fill="#BFD7EA" fillOpacity={0.5}>
                <rect x={-36} y={-72} width={30} height={20} rx={8} />
                <rect x={6} y={-72} width={30} height={20} rx={8} />
                <line x1={-6} y1={-64} x2={6} y2={-64} />
              </g>
              <g transform="translate(66 -14) rotate(-28)">
                <rect x={-5} y={-40} width={10} height={70} rx={4} fill="#1F5FBF" />
                <rect x={-5} y={-40} width={10} height={12} rx={3} fill="#E5E7EB" />
              </g>
            </g>
          }
        />
      </Placed>
    </PngOverride>
  );
};

// ------------------------------------------------------------------------------------------------ DOCTOR
export const DOCTOR_COAT = (
    <g>
      {/* tie */}
      <path d="M -8 100 L 8 100 L 12 230 L 0 252 L -12 230 Z" fill="#7B1E2B" />
      <path d="M -10 92 L 10 92 L 7 106 L -7 106 Z" fill="#5E1520" />
      {/* white coat panels with lapels */}
      <path d="M -96 130 Q -96 90 -60 86 L -22 86 L -8 160 L -22 300 L -26 420 L -86 420 L -80 336 Z" fill="#FAFBFC" stroke="#DDE3EA" strokeWidth={3} />
      <path d="M 96 130 Q 96 90 60 86 L 22 86 L 8 160 L 22 300 L 26 420 L 86 420 L 80 336 Z" fill="#FAFBFC" stroke="#DDE3EA" strokeWidth={3} />
      <path d="M -22 86 L -40 150 L -10 168" fill="none" stroke="#DDE3EA" strokeWidth={4} />
      <path d="M 22 86 L 40 150 L 10 168" fill="none" stroke="#DDE3EA" strokeWidth={4} />
      <rect x={34} y={200} width={36} height={8} rx={3} fill="#DDE3EA" />
      <rect x={44} y={176} width={6} height={30} rx={3} fill="#1F5FBF" />
    </g>
);

export const rimlessSpecs = (lx: number) => (
    <g>
      <rect x={-44 + lx} y={-15} width={38} height={30} rx={11} fill="#DCEBFA" fillOpacity={0.18} stroke="#8FA3B8" strokeWidth={2.5} />
      <rect x={6 + lx} y={-15} width={38} height={30} rx={11} fill="#DCEBFA" fillOpacity={0.18} stroke="#8FA3B8" strokeWidth={2.5} />
      <path d={`M ${-6 + lx} -4 Q ${lx} -9 ${6 + lx} -4`} stroke="#8FA3B8" strokeWidth={3} fill="none" />
      <path d={`M ${-44 + lx} -6 L -58 -2 M ${44 + lx} -6 L 58 -2`} stroke="#8FA3B8" strokeWidth={3} />
      <path d={`M ${-36 + lx} -8 l 10 -3`} stroke="#fff" strokeWidth={3} opacity={0.8} />
    </g>
  );

export type DoctorExpression = "neutral" | "curious" | "skeptical" | "leaning-in" | "surprised" | "convinced-smile" | "writing";
const DOCTOR: Look = {
  skin: "#C08A64", skinShade: "#9E6C49", hair: "#B3B3B3", hairStyle: "saltpepper",
  shirt: "#CFE0F2", shirtShade: "#9FB8D3", sleeves: "full", trousers: "#3A3F4A", shoes: "#1B1B1B", build: 1.06,
};
const DOCTOR_FACE: Record<DoctorExpression, Face> = {
  neutral: { brows: "neutral", eyes: "open", mouth: "neutral" },
  curious: { brows: "up", eyes: "open", mouth: "neutral" },
  skeptical: { brows: "skeptic", eyes: "narrow", mouth: "flat" },
  "leaning-in": { brows: "frown", eyes: "narrow", mouth: "flat" },
  surprised: { brows: "up", eyes: "wide", mouth: "o" },
  "convinced-smile": { brows: "soft", eyes: "happy", mouth: "smile" },
  writing: { brows: "soft", eyes: "narrow", mouth: "smile" },
};
export const Doctor: React.FC<Base & { expression: DoctorExpression; silhouette?: boolean; lean?: number }> = (p) => {
  const t = useT();
  const e = p.expression;
  const arms: Arms =
    e === "skeptical" ? { L: [58, 206], R: [-58, 214], front: "R" }
      : e === "leaning-in" ? { L: [-86, 296], R: [52, -4] }
        : e === "surprised" ? { L: [-112, 214], R: [112, 214] }
          : e === "writing" ? { L: [-70, 300], R: [36, 312] }
            : e === "curious" ? { L: [-86, 296], R: [40, 70] }
              : { L: [-86, 300], R: [86, 300] };
  const lean = p.lean ?? (e === "skeptical" ? -5 : e === "leaning-in" ? 6 : e === "curious" ? 3 : 0);
  const lx = (p.lookX ?? 0) * 9;
  const specs = rimlessSpecs(lx);
  const pen = e === "writing" ? <g transform="rotate(30)"><rect x={-4} y={-46} width={8} height={50} rx={3} fill="#0B2545" /></g> : undefined;
  const body = (
    <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
      <g style={p.silhouette ? { filter: "brightness(0) opacity(0.9)" } : undefined}>
        <Rig
          t={t} seed={23} look={DOCTOR} face={DOCTOR_FACE[e]} arms={arms} talking={p.talking} lookX={p.lookX}
          legs="none" lean={lean} headDY={e === "leaning-in" ? 6 : 0} headTilt={e === "curious" ? -6 : 0}
          sleeveColor="#FAFBFC" sleeveShade="#C9D2DC"
          torsoOverlay={DOCTOR_COAT} headOverlay={specs} inHandR={pen}
        />
      </g>
    </Placed>
  );
  if (p.silhouette) return body;
  return <PngOverride {...p} name="doctor" expression={e}>{body}</PngOverride>;
};

// ------------------------------------------------------------------------------------------------ RECEPTIONIST
const RECEPTIONIST: Look = {
  skin: "#C68B65", skinShade: "#A46F4C", hair: "#231815", hairStyle: "bun",
  shirt: "#F28482", shirtShade: "#D9686E", sleeves: "full", trousers: "#444", shoes: "#222",
};
export const Receptionist: React.FC<Base & { expression?: "friendly" }> = (p) => {
  const t = useT();
  return (
    <PngOverride name="receptionist" expression="friendly" {...p}>
      <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
        <Rig
          t={t} seed={31} look={RECEPTIONIST} face={{ brows: "soft", eyes: "open", mouth: "smile" }} arms={{ L: [-84, 292], R: [118, 150] }}
          talking={p.talking} lookX={p.lookX} legs="none"
          headOverlay={<g><circle cx={-58} cy={22} r={5} fill="#F4C542" /><circle cx={58} cy={22} r={5} fill="#F4C542" /></g>}
        />
      </Placed>
    </PngOverride>
  );
};

// ------------------------------------------------------------------------------------------------ other MRs (background extras)
export const ExtraMR: React.FC<Base & { variant: 0 | 1 }> = (p) => {
  const t = useT();
  const look: Look = p.variant === 0
    ? { skin: "#B47A55", skinShade: "#93603F", hair: "#211915", hairStyle: "side", shirt: "#E9E3D3", shirtShade: "#C7BFA8", sleeves: "full", trousers: "#3A3A3A", shoes: "#1B1B1B" }
    : { skin: "#D29A72", skinShade: "#B07B55", hair: "#2A1E18", hairStyle: "short", shirt: "#B9D7C4", shirtShade: "#8DB59C", sleeves: "full", trousers: "#2E3B4E", shoes: "#1B1B1B" };
  const phone = <rect x={-14} y={-34} width={28} height={46} rx={6} fill="#22262E" stroke="#555" strokeWidth={2} />;
  return (
    <Placed x={p.x} y={p.y} s={p.s} opacity={p.opacity}>
      <Rig
        t={t} seed={41 + p.variant * 9} look={look} face={{ brows: "neutral", eyes: "narrow", mouth: "neutral" }}
        arms={{ L: [-18, 300], R: [18, 300] }} lookX={p.lookX ?? 0} legs="sit" headTilt={p.variant ? 8 : -8} inHandR={phone}
        behind={<rect x={p.variant ? -170 : 70} y={300} width={100} height={110} rx={14} fill="#2B2B2B" />}
      />
    </Placed>
  );
};
