// S1 hook, S3 whip-pan transition, S4 MR 2's visit.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { noise2D } from "@remotion/noise";
import {
  Camera, Layer, Svg, Grade, Vignette, LightLeak, Bokeh, GodRays, Confetti, Sparkles, Bubble, Thought, Kinetic,
  ramp, lin, keys, mix, spring01, popScale, typingNow, FONT, W, H, Easing,
} from "./kit";
import { Person, MR1, MR2, DOC2, blinkAt, flap, handPos } from "./people";
import { Sky, Skyline, Fireworks, Calendar, StreetFar, Road, StreetProps, ClinicFront, Cabin2Back, Cabin2Mid, Cabin2Desk, Cabin2Front } from "./sets";
import type { Timing } from "../timings-rapport";

export type Txt = any;
export type SceneProps = { t: number; T: Timing; X: Txt; quiet?: boolean; lang?: string };

/** CSS filter for directional (motion) blur along one axis */
export const DirBlurDefs: React.FC<{ x: number; y: number; id: string }> = ({ x, y, id }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${x} ${y}`} /></filter></svg>
);

// ── S1 ────────────────────────────────────────────────────────────────
export const S1: React.FC<SceneProps> = ({ t, T, X }) => {
  const b = T.beats.s1, end = T.scenes.s2;
  const skyK = ramp(t, 0.85, 1.9);
  const swoop = ramp(t, 1.95, 2.75, Easing.inOut(Easing.quad)); // 0 → 1 camera tilts from sky to street
  const vblur = Math.sin(Math.PI * swoop) * 28;
  const camY = swoop * 1920;
  const split = ramp(t, b.split, b.split + 0.55, Easing.out(Easing.cubic));
  const calO = Math.min(ramp(t, 1.0, 1.15), 1 - ramp(t, 2.0, 2.3));
  const calY = 560 - (1 - spring01(t, 1.0, 1.5, 5)) * 260 - ramp(t, 2.0, 2.4) * 900;
  return (
    <AbsoluteFill style={{ background: "#070b22" }}>
      <DirBlurDefs id="s1v" x={0} y={vblur} />
      {/* shots A+B: skyline above, street below, camera tilts down */}
      {split < 1 && (
        <AbsoluteFill style={{ filter: vblur > 0.5 ? "url(#s1v)" : undefined }}>
          <Camera cam={{ x: 0, y: camY, z: keys(t, [[0, 1.14], [1.9, 1.02], [2.6, 1.0]]) }} t={t} seed="s1">
            <Layer depth={0.25}><Sky k={skyK} /></Layer>
            <Layer depth={0.3}><Fireworks t={t} o={1 - ramp(t, 1.0, 1.7)} /></Layer>
            <Layer depth={0.4}><Skyline i={0} k={skyK} base={1500} t={t} /></Layer>
            <Layer depth={0.6}><Skyline i={1} k={skyK} base={1620} t={t} /></Layer>
            <Layer depth={0.85}><Skyline i={2} k={skyK} base={1760} t={t} /></Layer>
            {/* street world sits one screen below */}
            <Layer depth={0.75}><div style={{ position: "absolute", inset: 0, top: 1920 }}><StreetFar k={0.5} /></div></Layer>
            <Layer depth={1}><div style={{ position: "absolute", inset: 0, top: 1920 }}><Road k={0.5} t={t} /><StreetProps k={0.5} t={t} /></div></Layer>
          </Camera>
          <LightLeak t={t} o={0.35 * skyK} hue="warm" seed="s1lk" />
        </AbsoluteFill>
      )}
      {/* calendar page tears to 1 JAN */}
      {calO > 0 && <Calendar t={t} tear={b.tear} x={280} y={calY} s={1} o={calO} />}
      {/* shot C: mask-reveal split, two clinic fronts, MRs walk in at the same moment (mirrored) */}
      {split > 0 && <SplitClinics t={t} k={split} end={end} />}
      <Kinetic t={t} a={b.line1} b={b.line2 - 0.1} text={X.s1.line1} y={240} size={70} per={0.16} />
      <Kinetic t={t} a={b.line2} b={end + 0.4} text={X.s1.line2} y={260} size={84} per={0.14} />
      <Vignette o={0.45} />
    </AbsoluteFill>
  );
};

const SplitClinics: React.FC<{ t: number; k: number; end: number }> = ({ t, k }) => {
  // diagonal divider grows from the middle; left = cool clinic + MR 1, right = warm clinic + MR 2
  const tilt = 120; // px of slant across the frame height
  const half = k * 560;
  const clipL = `polygon(${540 - half - tilt}px 0, ${540 + tilt / 2}px 0, ${540 - tilt / 2}px 1920px, ${540 - half - tilt}px 1920px)`;
  const clipR = `polygon(${540 + tilt / 2}px 0, ${540 + half + tilt}px 0, ${540 + half + tilt}px 1920px, ${540 - tilt / 2}px 1920px)`;
  const walkK = lin(t, 2.6, 4.95);
  const push = keys(t, [[2.5, 1.12], [5.4, 1.0]]);
  const panel = (warm: boolean) => {
    const x = warm ? mix(1000, 700, walkK) : mix(80, 380, walkK);
    return (
      <Grade k={warm ? 1 : 0}>
        <Camera cam={{ x: warm ? -20 : 20, y: 0, z: push }} t={t} seed={warm ? "spR" : "spL"} drift={0.8}>
          <Layer depth={0.4}><AbsoluteFill style={{ background: warm ? "linear-gradient(#ffd7a0,#ffe9c8 60%)" : "linear-gradient(#a9bed3,#d5dde6 60%)" }} /></Layer>
          <Layer depth={0.85}>
            <div style={{ position: "absolute", inset: 0, transform: `scale(0.78) translate(${warm ? 300 : -300}px, 150px)`, transformOrigin: "50% 100%" }}>
              <ClinicFront warm={warm} cx={540} ground={1700} t={t} mirror={warm} />
            </div>
          </Layer>
          <Layer depth={1}>
            <Svg><rect x={-200} y={1560} width={1500} height={400} fill={warm ? "#cdb291" : "#9aa5b1"} /><rect x={-200} y={1560} width={1500} height={12} fill="rgba(0,0,0,0.15)" /></Svg>
            <Svg><Person look={warm ? MR2 : MR1} pose={{ t, walk: t * 7.2 + (warm ? 0 : Math.PI), walkAmt: 1 - lin(t, 4.8, 5.1), blink: blinkAt(t, warm ? 3 : 1), smile: warm ? 0.75 : 0.15, turn: warm ? -0.5 : 0.5, armR: warm ? undefined : [10, 95] }} x={x} y={1745} s={0.66} flip={warm} /></Svg>
          </Layer>
          <Layer depth={1.25} blur={8}>
            <Svg>{warm
              ? [[1060, 1840, 90], [990, 1900, 70]].map(([x0, y0, r], i) => <circle key={i} cx={x0} cy={y0} r={r} fill="#4f8a42" opacity={0.9} />)
              : <rect x={0} y={1700} width={70} height={240} fill="#5d6b7b" />}
            </Svg>
          </Layer>
        </Camera>
        {warm && <Bokeh t={t} seed="spbk" n={12} o={0.45} area={[560, 200, 1080, 1500]} />}
      </Grade>
    );
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clipL }}>{panel(false)}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clipR }}>{panel(true)}</AbsoluteFill>
      {/* glowing divider */}
      <Svg><line x1={540 + 60} y1={0} x2={540 - 60} y2={1920} stroke="#fff7e0" strokeWidth={6} opacity={k} style={{ filter: "drop-shadow(0 0 12px rgba(255,220,150,0.95))" }} /></Svg>
    </AbsoluteFill>
  );
};

// ── S3: whip-pan down the street, grade cool → warm ───────────────────
export const S3: React.FC<SceneProps> = ({ t, T, X }) => {
  const b = T.beats.s3, s4 = T.scenes.s4;
  const whipK = ramp(t, b.whip + 0.05, b.whip + 0.85, Easing.inOut(Easing.cubic));
  const camX = whipK * 2300 + keys(t, [[b.whip + 0.85, 0], [s4, 90]]);
  const z = keys(t, [[b.whip, 1.0], [b.whip + 0.85, 1.0], [b.door, 1.08], [s4 + 0.3, 1.9]], Easing.in(Easing.cubic));
  const gradeK = ramp(t, b.whip + 0.25, b.whip + 0.75);
  const speed = Math.sin(Math.PI * whipK);
  const scene = (
    <Grade k={gradeK}>
      <DirBlurDefs id="s3h" x={speed * 30} y={0} />
      <AbsoluteFill style={{ filter: speed > 0.05 ? "url(#s3h)" : undefined }}>
        <Camera cam={{ x: camX, y: 0, z }} t={t} seed="s3" drift={0.7}>
          <Layer depth={0.35}><div style={{ position: "absolute", left: -1500, top: -200, width: 6000, height: 2400, background: `linear-gradient(${gradeK > 0.5 ? "#ffd9a6" : "#b4c6d8"}, #f4efe8 70%)` }} /></Layer>
          <Layer depth={0.5}><StreetFar k={gradeK} /></Layer>
          <Layer depth={0.75}><StreetProps k={gradeK} t={t} /></Layer>
          <Layer depth={1}>
            <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: "scale(0.78) translateY(150px)", transformOrigin: "50% 100%" }}><ClinicFront warm={false} cx={540} ground={1700} t={t} /></div>
            <div style={{ position: "absolute", left: 2300, top: 0, width: W, height: H, transform: "scale(0.78) translateY(150px)", transformOrigin: "50% 100%" }}><ClinicFront warm cx={540} ground={1700} t={t} doorOpen={ramp(t, b.door, b.door + 0.5)} /></div>
            <Road k={gradeK} t={t} />
          </Layer>
          <Layer depth={1}>
            <Svg x={2300}><Person look={MR2} pose={{ t, walk: t * 7.2, walkAmt: 1 - lin(t, b.door - 0.2, b.door + 0.2), smile: 0.75, blink: blinkAt(t, 3), turn: 0.4 }} x={mix(-160, 600, lin(t, b.whip + 0.7, b.door))} y={1745} s={0.66} /></Svg>
          </Layer>
          <Layer depth={0.1}><div /></Layer>
        </Camera>
        {gradeK > 0.3 && <Bokeh t={t} seed="s3bk" n={14} o={0.4 * gradeK} />}
      </AbsoluteFill>
      <LightLeak t={t} o={0.5 * gradeK} hue="gold" seed="s3lk" />
    </Grade>
  );
  const inWhip = t > b.whip - 0.05 && t < b.whip + 0.95;
  return (
    <AbsoluteFill>
      {inWhip ? <CameraMotionBlur shutterAngle={200} samples={6}>{scene}</CameraMotionBlur> : scene}
      <Kinetic t={t} a={b.text} b={b.door + 0.1} text={X.s3.text} y={300} size={82} per={0.16} />
      <Vignette o={0.4} />
    </AbsoluteFill>
  );
};

// ── S4: MR 2's visit, warm golden clinic ──────────────────────────────
const D2 = { x: 300, y: 1905, s: 1.06 }, M2 = { x: 770, y: 2010, s: 1.08 };
export const S4: React.FC<SceneProps> = ({ t, T, X, quiet }) => {
  const b = T.beats.s4, a = T.scenes.s4, end = T.scenes.s5;
  const B = b.b;
  const talkM = [0, 2, 4].some((i) => typingNow(t, B[i][0] + 0.15, B[i][1]));
  const talkD = [1, 3, 5].some((i) => typingNow(t, B[i][0] + 0.15, B[i][1]));
  const speakerSide = [0, 1, 2, 3, 4, 5].reduce((acc, i) => (t >= B[i][0] ? (i % 2 ? -1 : 1) : acc), 0);
  const camX = keys(t, [[a, 40], [a + 1.2, 0]]) + speakerSide * 26 * ramp(t, a + 0.5, a + 1.5);
  const z = keys(t, [[a - 0.4, 1.12], [end, 1.0]], Easing.out(Easing.quad)) + (1 - ramp(t, a - 0.4, a + 0.6)) * 0.18;
  // she is busy writing when he walks in; the New Year wish makes her look up
  const lookUp = ramp(t, b.confetti - 0.4, b.confetti + 0.1, Easing.out(Easing.quad));
  const busy = 1 - lookUp;
  const rim = ramp(t, b.confetti - 0.2, b.confetti + 0.6) * 0.95;
  const rack = ramp(t, a + 0.3, a + 1.2) * 5.5;
  const exchanges = [0, 1, 2, 3, 4, 5].filter((i) => t >= B[i][0]).length;
  const gesture = ramp(t, b.chair, b.chair + 0.4) * (1 - ramp(t, end - 0.1, end + 0.3));
  // product pitch on his "dental portfolio updates" line: tablet up, cards float over to her
  const pitchA = B[4][0];
  const pitch = ramp(t, pitchA - 0.3, pitchA + 0.2);
  const interest = ramp(t, pitchA + 0.5, pitchA + 1.0) * (1 - gesture);
  // MR 2 talks with his hands, then holds up the tablet for the pitch
  const mrArm: [number, number] = pitch > 0 ? [mix(talkM ? 22 : 10, 14, pitch), mix(talkM ? 72 : 14, 100, pitch)] : talkM ? [22 + Math.sin(t * 5) * 6, 72 + Math.sin(t * 3.2) * 12] : [10, 14];
  const mrArmL: [number, number] = pitch > 0 && talkM ? [16 + Math.sin(t * 4.4) * 6, 60 + Math.sin(t * 3) * 10] : [8, 10];
  const writeArm: [number, number] = [16 + Math.sin(t * 9) * 3, 104 + Math.sin(t * 13) * 7];
  const dArmR: [number, number] = gesture > 0 ? [mix(14, 62, gesture), mix(40, 18, gesture)] : busy > 0.5 ? writeArm : talkD ? [16, 70 + Math.sin(t * 4) * 10] : [14, 96];
  const dArmL: [number, number] = [12, mix(112, 80, lookUp)];
  const nod = interest * Math.max(0, Math.sin((t - pitchA) * 5.5)) * 3;
  const dPose = { t, blink: blinkAt(t, 5), tilt: mix(13, -3, lookUp) + Math.sin(t * 0.9) * 1.2 + busy * Math.sin(t * 2.6) * 1.5 + nod, turn: mix(0.05, 0.45, lookUp), lookX: mix(0, 1, lookUp), lookY: mix(1.8, -0.2, lookUp) + interest * 0.7, lids: busy * 0.75 + interest * 0.3, mouth: flap(t, talkD),
    smile: mix(0.05, t > b.confetti ? 0.95 : 0.6, lookUp), brow: t > b.confetti && t < b.confetti + 1.5 ? 0.8 : busy > 0.5 ? -0.1 : 0.2, rim, armR: dArmR, armL: dArmL, lean: interest * 4 };
  const mPose = { t: t + 1.3, blink: blinkAt(t, 2), tilt: -2 + Math.sin(t * 0.8) * 1.5, turn: -0.45, lookX: -1, mouth: flap(t, talkM), smile: 0.8, rim: rim * 0.6, armR: mrArm, armL: mrArmL };
  const mrLook = pitch > 0 ? MR2_TAB : MR2;
  const hD = handPos(1, dArmR);
  return (
    <AbsoluteFill style={{ background: "#e9cfa8" }}>
      <Grade k={1}>
        <Camera cam={{ x: camX, y: 0, z }} t={t} seed="s4">
          <Layer depth={0.35} blur={rack}><Cabin2Back t={t} /></Layer>
          <Layer depth={0.35}><GodRays t={t} x={160} y={150} angle={-24} o={0.55} /></Layer>
          <Layer depth={0.6} blur={rack * 0.55}><Cabin2Mid t={t} /></Layer>
          <Layer depth={0.5}><Bokeh t={t} seed="s4bk" n={16} o={0.5} area={[-100, 100, 1200, 1300]} /></Layer>
          <Layer depth={0.9}>
            <Svg><Person look={DOC2} pose={dPose} x={D2.x} y={D2.y} s={D2.s} hideLegs /></Svg>
          </Layer>
          <Layer depth={0.95}>
            <Svg><Person look={mrLook} pose={mPose} x={M2.x} y={M2.y} s={M2.s} /></Svg>
          </Layer>
          {/* golden rapport thread between them */}
          <Layer depth={0.92}><RapportThread t={t} a={b.confetti + 0.3} strength={0.35 + exchanges * 0.11} x1={D2.x + 40} y1={1180} x2={M2.x - 60} y2={1240} /></Layer>
          <Layer depth={1}><Cabin2Desk t={t} /></Layer>
          <Layer depth={1.35} blur={11}><Cabin2Front t={t} /></Layer>
        </Camera>
        <LightLeak t={t} o={0.38 + 0.3 * Math.exp(-Math.max(0, t - b.confetti) * 1.5) * (t > b.confetti ? 1 : 0)} hue="gold" seed="s4lk" />
      </Grade>
      {!quiet && <>
      <Confetti t={t} a={b.confetti} x={60} y={1500} n={90} seed="s4cfL" spread={0.5} />
      <Confetti t={t} a={b.confetti} x={1020} y={1500} n={90} seed="s4cfR" spread={0.5} />
      <Confetti t={t} a={b.confetti + 0.05} x={540} y={1100} n={70} seed="s4cfC" />
      <Sparkles t={t} a={b.confetti} seed="s4sp" box={[200, 500, 900, 1100]} n={18} />
      {/* dialogue */}
      {X.s4.bubbles.map((txt: string, i: number) => {
        const mr = i % 2 === 0;
        return <Bubble key={i} t={t} a={B[i][0]} typeEnd={B[i][1]} b={B[i][2]} text={txt} who={mr ? X.who.mr2 : X.who.doc} tone="warm"
          x={mr ? 230 : 40} y={mr ? 360 : 400} w={mr ? 800 : 720} tail={{ x: mr ? 540 : 260, side: "bottom" }} size={44} out={0.18} />;
      })}
        <PitchCards t={t} a={pitchA + 0.25} b={end + 0.5} from={{ x: M2.x - 120, y: 1330 }} />
      </>}
      {/* memories of earlier visits */}
      <Thought t={t} a={b.polaroids} b={end + 0.6} x={40} y={300} w={560} h={330} tailTo={[300, 760]}>
        <Polaroids t={t} a={b.polaroids} />
      </Thought>
      <Vignette o={0.42} color="40,20,5" />
      {gesture > 0 && <Svg><circle cx={hD.x * D2.s + D2.x} cy={hD.y * D2.s + D2.y} r={0} /></Svg>}
    </AbsoluteFill>
  );
};

const MR2_TAB = { ...MR2, tablet: true };
/** MR 2's products float out of his tablet and hang in front of the doctor (she is looking at them) */
const PitchCards: React.FC<{ t: number; a: number; b: number; from: { x: number; y: number } }> = ({ t, a, b, from }) => {
  if (t < a || t > b) return null;
  const out = 1 - ramp(t, b - 0.35, b);
  return <>{[0, 1].map((i) => {
    const st = a + i * 0.4, k = spring01(t, st, 1.2, 7);
    if (t < st) return null;
    const tx = 250 + i * 120, ty = 1190 + i * 150;
    const x = mix(from.x, tx, k), y = mix(from.y, ty, k) + Math.sin((t - st) * 1.8 + i) * 8;
    const glow = 0.5 + 0.5 * Math.sin((t - st) * 2.4 + i * 1.5);
    return (
      <div key={i} style={{ position: "absolute", left: x, top: y, width: 380, height: 130, borderRadius: 24, opacity: out * Math.min(1, (t - st) * 5),
        transform: `perspective(900px) rotateY(${mix(-50, 14, k)}deg) rotate(${[-4, 3][i]}deg) scale(${mix(0.3, 1, k)})`,
        background: "linear-gradient(135deg, rgba(255,255,255,0.88), rgba(255,240,215,0.6))", border: "2px solid rgba(255,255,255,0.95)",
        boxShadow: `0 16px 34px rgba(120,60,10,0.3), 0 0 ${18 + glow * 18}px rgba(255,200,110,${0.45 + glow * 0.3})`, fontFamily: FONT, padding: "20px 26px", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 54, height: 26, borderRadius: 13, flex: "none", background: i ? "linear-gradient(90deg,#2a7bbf 50%,#e7eef5 50%)" : "linear-gradient(90deg,#c0392b 50%,#f3d9d5 50%)" }} />
        <div style={{ fontSize: 42, fontWeight: 800, color: "#3a2614", whiteSpace: "nowrap" }}>{i ? "Dentaforce DT" : "Moxiforce CV"}</div>
      </div>
    );
  })}</>;
};

/** glowing thread of light that strengthens with every exchange */
export const RapportThread: React.FC<{ t: number; a: number; strength: number; x1: number; y1: number; x2: number; y2: number }> = ({ t, a, strength, x1, y1, x2, y2 }) => {
  const draw = ramp(t, a, a + 0.9);
  if (draw <= 0) return null;
  const sag = 60 + Math.sin(t * 1.3) * 14;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag;
  const d = `M${x1},${y1} Q${mx},${my} ${x2},${y2}`;
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.15;
  const s = Math.min(1, strength) * (0.85 + 0.15 * Math.sin(t * 3));
  return (
    <Svg>
      <defs><filter id="thg" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="8" /></filter></defs>
      <path d={d} stroke="#ffc861" strokeWidth={14 * s} fill="none" filter="url(#thg)" opacity={0.9 * s} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" />
      <path d={d} stroke="#fff3cf" strokeWidth={3 + 2 * s} fill="none" opacity={0.95} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" />
      {draw >= 1 && [0, 1, 2, 3].map((i) => {
        const u = ((t * 0.45 + i / 4) % 1), px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
        return <circle key={i} cx={px} cy={py} r={5 + 3 * s} fill="#fffbe8" opacity={0.9 * s} style={{ filter: "drop-shadow(0 0 8px #ffd27a)" }} />;
      })}
    </Svg>
  );
};

/** three snapshots of MR 2's earlier visits flip in, each gets a tick */
export const Polaroids: React.FC<{ t: number; a: number; small?: boolean }> = ({ t, a, small }) => {
  const sc = small ? 0.8 : 1;
  return (
    <div style={{ position: "relative", width: 480 * sc, height: 220 * sc }}>
      {[0, 1, 2].map((i) => {
        const st = a + 0.12 + i * 0.16, k = spring01(t, st, 1.4, 5.5), flipK = ramp(t, st, st + 0.45);
        const tick = popScale(t, a + 0.75 + i * 0.1);
        return (
          <div key={i} style={{ position: "absolute", left: (20 + i * 150) * sc, top: (10 + (i === 1 ? -8 : 6)) * sc, width: 140 * sc, height: 170 * sc, background: "#fffdf8", borderRadius: 6, padding: 9 * sc,
            boxShadow: "0 10px 20px rgba(0,0,0,0.25)", transform: `perspective(600px) rotateY(${(1 - flipK) * 90}deg) rotate(${[-8, 3, 9][i]}deg) translateY(${(1 - k) * 40}px)`, opacity: t > st ? 1 : 0 }}>
            <div style={{ width: "100%", height: 112 * sc, borderRadius: 3, background: ["linear-gradient(#ffd9a0,#f0b070)", "linear-gradient(#ffe3b5,#e9a86a)", "linear-gradient(#ffd2a8,#f4b884)"][i], position: "relative", overflow: "hidden" }}>
              <svg width={122 * sc} height={112 * sc} viewBox="0 0 122 112"><circle cx={42} cy={48} r={14} fill="#a56a43" /><rect x={28} y={62} width={28} height={50} rx={10} fill="#ffffff" /><circle cx={82} cy={50} r={13} fill="#9b623d" /><rect x={69} y={63} width={26} height={50} rx={10} fill="#9cc4ea" /><path d="M40,80 Q61,70 78,82" stroke="#ffc861" strokeWidth={3} fill="none" /></svg>
            </div>
            <div style={{ fontFamily: FONT, fontSize: 18 * sc, fontWeight: 600, color: "#7a5a3a", textAlign: "center", marginTop: 6 * sc }}>{["Visit 1", "Visit 2", "Visit 3"][i]}</div>
            {tick > 0 && <div style={{ position: "absolute", right: -14 * sc, top: -14 * sc, width: 40 * sc, height: 40 * sc, borderRadius: 20 * sc, background: "#2fae6a", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 26 * sc, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${tick})`, boxShadow: "0 4px 10px rgba(0,0,0,0.25)" }}>✓</div>}
          </div>
        );
      })}
    </div>
  );
};
export { noise2D };
