// The scenes. Generic: all text comes from the episode JSON, all times from timings.ts (via useEpisode()).
import React from "react";
import { useEpisode, useT } from "../context";
import { Doctor, ExtraMR, Rahul, Receptionist, Suresh, type DoctorExpression, type RahulExpression, type SureshExpression } from "../characters/Characters";
import { BubbleStack, dialogue, exprOf, isTalking, ThoughtBubble } from "../components/Bubbles";
import { Magnifier, NameTag, TitleCard, Vignette } from "../components/Labels";
import { Badge, ClueBoard, EvidenceTag, PackCard, PackFront, PreservativeMeter, RxPad, StatCounter } from "../components/Evidence";
import { MythBubble, MythPopRow } from "../components/MythBubble";
import { ClockTimelapse, WallClock } from "../components/Clock";
import { EndCard as EndCardView } from "../components/EndCard";
import { C, FONT, W, backOut, clamp, easeInOut, easeOut, lerp, prog, rand } from "../theme";
import { CabinBack, CabinDesk, Caption, ChemistBack, ChemistCounter, ClinicExterior, HookBackdrop, ReceptionDesk, ReceptionSet, StreetSet, WaitingSet } from "./Sets";
import type { SceneKey } from "../timings";

/** shows a scene from its start (quick fade-in) until a moment after its end, so the next one fades in over it */
export const SceneFrame: React.FC<{ k: SceneKey; children: React.ReactNode; fade?: number }> = ({ k, children, fade = 0.22 }) => {
  const { T } = useEpisode();
  const t = useT();
  const { start, end } = T[k];
  if (t < start || t >= end + 0.3) return null;
  const a = start === 0 ? 1 : easeOut(prog(t, start, start + fade));
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: a }}>{children}</div>;
};

/** a soft ground shadow */
const Shadow: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - w * 0.09, width: w, height: w * 0.18, borderRadius: "50%", background: "rgba(0,0,0,0.18)" }} />
);

// ================================================================================================ S1 · HOOK
export const HookScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s1;
  const tilt = easeInOut(prog(t, s.tilt, s.tilt + 0.75));
  const camY = lerp(-980, 0, tilt);
  const stampK = prog(t, s.stamp, s.stamp + 0.16);
  const hit = t > s.stamp + 0.16 && t < s.stamp + 0.5 ? Math.sin((t - s.stamp) * 80) * 12 * (1 - prog(t, s.stamp + 0.16, s.stamp + 0.5)) : 0;
  const mythIn = prog(t, s.myth, s.myth + 0.6);
  const mag = t - s.magnifier;
  const magK = easeOut(clamp(mag / 0.5));
  const magRot = mag > 0 ? 70 * Math.exp(-3.2 * mag) * Math.cos(6 * mag) : 70;
  return (
    <SceneFrame k="s1">
      <HookBackdrop />
      <div style={{ position: "absolute", left: 0, top: camY, width: 1080, height: 2900, transform: `translate(${hit}px, ${hit * 0.5}px)` }}>
        <CabinBack dark={0.82} />
        {/* a soft top light on the silhouette */}
        <div style={{ position: "absolute", left: 140, top: 380, width: 800, height: 1100, background: "radial-gradient(ellipse at 50% 40%, rgba(120,150,210,0.35) 0%, rgba(0,0,0,0) 65%)" }} />
        <Doctor x={540} y={880} s={1.3} expression="skeptical" silhouette />
        <div style={{ position: "absolute", left: 0, top: 1360, width: 1080, height: 1540, background: "linear-gradient(180deg, #2A1B12 0%, #1A110B 100%)" }} />
        {/* prescription pad close-up */}
        <div style={{ position: "absolute", left: 170, top: 2050, width: 740, height: 620, background: "#F3F1E8", borderRadius: 16, transform: "rotate(-4deg)", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
          <div style={{ height: 26, background: "#33415C", borderRadius: "16px 16px 0 0" }} />
          <div style={{ position: "absolute", left: 44, top: 50, fontFamily: "Georgia, serif", fontStyle: "italic", fontWeight: 700, fontSize: 96, color: "#33415C" }}>Rx</div>
          {[230, 320, 410, 500].map((y) => <div key={y} style={{ position: "absolute", left: 44, right: 44, top: y, height: 4, background: "#D9DDE5" }} />)}
          {t >= s.stamp && (
            <div style={{
              position: "absolute", left: 170, top: 190, width: 400, height: 250, border: `16px solid ${C.red}`, borderRadius: 30, color: C.red, textAlign: "center",
              fontFamily: FONT, fontWeight: 800, fontSize: 190, lineHeight: "222px", transform: `rotate(-14deg) scale(${lerp(3, 1, easeOut(stampK))})`, opacity: clamp(stampK * 3) * 0.92,
            }}>{ep.hook.stamp}</div>
          )}
        </div>
      </div>
      <MythBubble id="hook" x={540} y={470} r={190} text={ep.hook.myth} t={t} inflate={mythIn} fontSize={76} />
      {mag > 0 && (
        <div style={{ position: "absolute", left: lerp(1250, 330, magK), top: lerp(900, 260, magK), transform: `rotate(${magRot}deg)`, transformOrigin: "50% 50%", filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.5))" }}>
          <Magnifier size={460} rot={0} glass />
        </div>
      )}
      <Vignette amount={0.85} spot={[540, 700]} spotR={700} />
      <TitleCard series={ep.seriesTitle} title={ep.videoTitle} start={s.title} t={t} y={1130} />
    </SceneFrame>
  );
};

// ================================================================================================ S2 · STREET
export const StreetScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s2;
  const k = prog(t, s.start, s.end);
  const x = lerp(170, 500, k);
  return (
    <SceneFrame k="s2">
      <StreetSet shop={ep.characters.chemist.shop} pan={k * 60} />
      <Shadow x={x} y={1592} w={200} />
      <Rahul x={x} y={1000} s={0.85} expression="smile" pose="walking" walkPhase={(t - s.start) * 9} lookX={0.7} />
      <NameTag text={ep.characters.mr.tag} x={x} y={1606} start={s.nameTag} t={t} />
    </SceneFrame>
  );
};

// ================================================================================================ S3 · CHEMIST (RCPA)
export const ChemistScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s3;
  const items = dialogue(ep.chemist.lines, s.lines, s.end);
  const rahulE = exprOf<RahulExpression>(items, t, "mr", "neutral");
  const sureshE = exprOf<SureshExpression>(items, t, "chemist", "friendly");
  // Rahul returns to a smile after his namaste
  const rahulShown: RahulExpression = rahulE === "namaste" && t > s.lines[1] + 0.4 ? "smile" : rahulE;
  const sureshShown: SureshExpression = sureshE === "namaste" && t > s.lines[2] + 0.2 ? "friendly" : sureshE;
  const brands = ep.competitor.brands;
  return (
    <SceneFrame k="s3">
      <ChemistBack shop={ep.characters.chemist.shop} />
      <Suresh x={790} y={1010} s={1.05} expression={sureshShown} talking={isTalking(items, t, "chemist")} lookX={-0.6} />
      <ChemistCounter />
      <Rahul x={245} y={1045} s={1.05} expression={rahulShown} pose="standing" talking={isTalking(items, t, "mr")} lookX={0.6} />
      {brands.map((b, i) => {
        const k = easeInOut(prog(t, s.packs + i * 0.15, s.packs + i * 0.15 + 0.45));
        if (t < s.packs + i * 0.15) return null;
        const fx = 640 + i * 280, fy = 660, tx = 480 + i * 300, ty = 1395;
        return (
          <div key={b.name} style={{ position: "absolute", left: lerp(fx, tx, k), top: lerp(fy, ty, k), transform: `scale(${lerp(0.35, 1, k)}) rotate(${(1 - k) * 25}deg)`, transformOrigin: "0 0" }}>
            <div style={{ filter: `drop-shadow(0 12px 16px ${C.shadow})` }}><PackCard pack={{ ...b, claims: [] }} x={0} y={0} w={190} start={s.packs} t={t} /></div>
            <div style={{ position: "absolute", left: -40, top: -40 }}><EvidenceTag text={ep.chemist.evidence[i]} start={s.evidence[i]} t={t} scale={0.78} /></div>
          </div>
        );
      })}
      <BubbleStack items={items} t={t} baseY={905} targets={{ mr: [245, 975], chemist: [790, 940] }} sides={{ mr: "left", chemist: "right" }} />
    </SceneFrame>
  );
};

// ================================================================================================ S4 + S5 · WAITING AREA
export const WaitingScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s4;
  const expand = prog(t, s.thought, s.thought + 0.8);
  const idx = s.thoughts.reduce((a, st, i) => (t >= st ? i : a), -1);
  const lineA = idx >= 0 ? easeOut(prog(t, s.thoughts[idx], s.thoughts[idx] + 0.35)) : 0;
  return (
    <SceneFrame k="s4">
      <WaitingSet />
      <WallClock x={950} y={1010} r={62} minutes={(t - s.start) * 0.2} />
      <ExtraMR x={200} y={1143} s={0.8} variant={0} lookX={0.3} />
      <ExtraMR x={880} y={1143} s={0.8} variant={1} lookX={-0.3} />
      <Rahul x={540} y={1143} s={0.85} expression="thinking" pose="sitting" lookX={0.2} />
      <ThoughtBubble cx={540} cy={590} w={860} h={560} from={[560, 1060]} expand={expand} t={t}>
        <div style={{ position: "absolute", left: 50, top: -10 }}>
          <ClueBoard w={760} h={420} t={t} brands={ep.competitor.brands} company={ep.competitor.company} cards={s.cards} companyAt={s.company} strings={s.strings} question={s.question} />
        </div>
        {idx >= 0 && (
          <div style={{
            position: "absolute", left: -20, right: -20, top: 440, textAlign: "center", fontFamily: FONT, fontWeight: W.bubble, fontSize: 46, color: C.ink,
            fontStyle: "italic", opacity: lineA, transform: `translateY(${(1 - lineA) * 20}px)`,
          }}>{ep.waiting.thoughts[idx]}</div>
        )}
      </ThoughtBubble>
    </SceneFrame>
  );
};

export const ReceptionScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s5;
  const items = dialogue([ep.waiting.receptionistLine], [s.line], s.end);
  const recA = easeOut(prog(t, s.receptionist, s.receptionist + 0.2));
  return (
    <SceneFrame k="s5">
      <WaitingSet />
      {t >= s.receptionist && (
        <div style={{ position: "absolute", inset: 0, opacity: recA }}>
          <ReceptionSet />
          <Receptionist x={330} y={1130} s={1.0} talking={isTalking(items, t, "receptionist")} lookX={0.5} />
          <ReceptionDesk />
          <Rahul x={850} y={1110} s={0.95} expression="smile" pose="holding-box" lookX={-0.6} />
          <BubbleStack items={items} t={t} baseY={980} targets={{ receptionist: [330, 1060] }} sides={{ receptionist: "left" }} />
        </div>
      )}
      {t < s.receptionist + 0.25 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - prog(t, s.receptionist, s.receptionist + 0.25) }}>
          <ClockTimelapse t={t} start={s.start} sweep={s.sweep} caption={s.caption} text={ep.waiting.clockCaption} end={1e9} />
        </div>
      )}
    </SceneFrame>
  );
};

// ================================================================================================ S6–S8, S10 · CABIN
type CabinPart = "pitch" | "objection" | "turn";

const CabinTwoShot: React.FC<{
  dark: number; spot: number; doctor: DoctorExpression; rahul: RahulExpression; items: ReturnType<typeof dialogue>;
  baseY: number; rahulPose?: "standing" | "holding-box"; children?: React.ReactNode; over?: React.ReactNode;
}> = ({ dark, spot, doctor, rahul, items, baseY, rahulPose = "holding-box", children, over }) => {
  const t = useT();
  return (
    <>
      <CabinBack dark={dark} />
      <Doctor x={755} y={1120} s={1.05} expression={doctor} talking={isTalking(items, t, "doctor")} lookX={-0.6} />
      <CabinDesk x={440} y={1430} dark={dark} />
      <Rahul x={240} y={1160} s={1.05} expression={rahul} pose={rahulPose} talking={isTalking(items, t, "mr")} lookX={0.6} />
      {dark > 0 && <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, background: "#0A1426", opacity: dark * 0.35, pointerEvents: "none" }} />}
      <Vignette amount={spot} spot={[620, 1150]} spotR={640} />
      {children}
      <BubbleStack items={items} t={t} baseY={baseY} targets={{ mr: [240, 1080], doctor: [755, 1045] }} sides={{ mr: "left", doctor: "right" }} />
      {over}
    </>
  );
};

export const CabinScene: React.FC<{ part: CabinPart }> = ({ part }) => {
  const { ep, T } = useEpisode();
  const t = useT();

  if (part === "pitch") {
    const s = T.s6;
    const items = dialogue(ep.pitch.lines, s.lines, s.products[0]);
    const doctorE = exprOf<DoctorExpression>(items, t, "doctor", "neutral");
    const [p1, p2] = ep.products;
    return (
      <SceneFrame k="s6">
        <CabinTwoShot dark={0} spot={0.25} doctor={doctorE} rahul={exprOf<RahulExpression>(items, t, "mr", "smile")} items={items} baseY={1000}>
          {t >= s.products[0] && <div style={{ position: "absolute", left: 0, top: 250, width: 1080, height: 790, background: "rgba(245,247,250,0.72)", opacity: easeOut(prog(t, s.products[0], s.products[0] + 0.3)) }} />}
          <PackCard pack={p1} x={150} y={280} w={230} start={s.products[0]} t={t} tilt={-3} />
          <PackCard pack={p2} x={650} y={280} w={230} start={s.products[1]} t={t} tilt={3} />
          <div style={{ position: "absolute", left: 60, top: 600 }}><Badge text={p1.claims![0]} start={s.badges[0][0]} t={t} /></div>
          <div style={{ position: "absolute", left: 60, top: 694 }}><Badge text={p1.claims![1]} start={s.badges[0][1]} t={t} /></div>
          <div style={{ position: "absolute", left: 690, top: 600 }}><Badge text={p2.claims![0]} start={s.badges[1][0]} t={t} /></div>
          <PreservativeMeter label={ep.pitch.meterLabel} start={s.meter} t={t} x={60} y={812} w={960} />
        </CabinTwoShot>
      </SceneFrame>
    );
  }

  if (part === "objection") {
    const s = T.s7;
    const items = dialogue(ep.objection.lines, s.lines, s.end + 0.3);
    const dark = 0.5 * easeOut(prog(t, s.dim, s.dim + 0.6));
    const rahulE: RahulExpression = t >= s.rahul.confident ? "calm-confident" : t >= s.rahul.thinking ? "thinking" : t >= s.rahul.surprised ? "surprised" : "smile";
    const baseY = lerp(1000, 690, easeInOut(prog(t, s.myth - 0.35, s.myth + 0.1)));
    return (
      <SceneFrame k="s7">
        <CabinTwoShot dark={dark} spot={0.25 + dark * 1.2} doctor={t < s.lines[0] ? "neutral" : "skeptical"} rahul={rahulE} items={items} baseY={baseY}
          over={<MythBubble id="obj" x={760} y={870} r={175} text={ep.objection.myth} t={t} inflate={prog(t, s.myth, s.myth + 0.9)} fontSize={40} />} />
      </SceneFrame>
    );
  }

  // turn (S8)
  const s = T.s8;
  const items = dialogue(ep.turn.lines, s.lines, s.end + 0.3);
  const doctorE: DoctorExpression = t >= s.lines[1] ? "surprised" : "skeptical";
  return (
    <SceneFrame k="s8" fade={0.01}>
      <CabinTwoShot dark={0.5} spot={0.85} doctor={doctorE} rahul="calm-confident" items={items} baseY={690}
        over={<MythBubble id="obj" x={760} y={870} r={175} text={ep.objection.myth} t={t} inflate={1} fontSize={40} />} />
    </SceneFrame>
  );
};

// ================================================================================================ S9 · PROOF
export const ProofScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s9;
  const items = dialogue(ep.proof.lines, s.lines, s.end + 0.3);
  const doctorE: DoctorExpression = t >= s.doctor.convinced ? "convinced-smile" : t >= s.doctor.surprised ? "surprised" : t >= s.doctor.leanIn ? "leaning-in" : "skeptical";
  const lean = easeInOut(prog(t, s.doctor.leanIn, s.doctor.leanIn + 0.5)) * (1 - easeInOut(prog(t, s.doctor.surprised, s.doctor.surprised + 0.3)));
  const rise = prog(t, s.open, s.open + 0.55);
  const glow = easeOut(prog(t, s.glow, s.glow + 0.7));
  const crack = prog(t, s.crack, s.crackEnd);
  const pop = prog(t, s.pop, s.pop + 0.45);
  const dS = 1.3 + 0.06 * lean;
  // the pack Rahul holds up toward the doctor: the doctor reads its back, the viewer only ever sees its FRONT
  const pack = ep.products.find((p) => p.name === ep.proof.pack) ?? ep.products[0];
  const pw = 250;
  const px = 490, py = lerp(1780, 1270, backOut(rise, 1.2)) + Math.sin(t * 2.2) * 4;
  return (
    <SceneFrame k="s9">
      <CabinBack dark={0.3} />
      <Doctor x={560} y={880 + 18 * lean} s={dS} expression={doctorE} lookX={0} />
      {/* soft warm light on the doctor's face while he reads */}
      <div style={{ position: "absolute", left: 560 - 240, top: 880 - 200, width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,196,120,0.35) 0%, rgba(244,162,97,0.12) 45%, rgba(244,162,97,0) 70%)", mixBlendMode: "soft-light", opacity: glow }} />
      <CabinDesk x={0} y={1180} pad={false} />
      <Vignette amount={0.75} spot={[540, 1000]} spotR={680} />
      {/* evidence glow behind the pack */}
      {glow > 0 && (
        <div style={{ position: "absolute", left: px - 260, top: py - 300, width: 520, height: 600, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,214,140,0.55) 0%, rgba(244,162,97,0.22) 40%, rgba(244,162,97,0) 70%)", opacity: glow, mixBlendMode: "screen" }} />
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {glow > 0 && Array.from({ length: 12 }, (_, i) => {
          const life = 2.2;
          const ph = ((t + rand(i) * life) % life) / life;
          return <circle key={i} cx={px + (rand(i + 5) - 0.5) * 300 + Math.sin(t * 2 + i) * 12} cy={py - 120 - ph * 260} r={3 + rand(i + 9) * 5} fill="#FFE3A8" opacity={glow * Math.sin(ph * Math.PI) * 0.85} />;
        })}
      </svg>
      {rise > 0 && (
        <div style={{ position: "absolute", left: px - pw / 2, top: py - pw * 0.65, transform: "rotate(-4deg)", filter: "drop-shadow(0 16px 22px rgba(0,0,0,0.45))" }}>
          <PackFront pack={pack} w={pw} />
        </div>
      )}
      <MythBubble id="obj" x={560} y={560} r={175} text={ep.objection.myth} t={t} inflate={1} crack={crack} pop={pop} fontSize={40} />
      {/* Rahul from behind (over-the-shoulder), his hand holding the pack */}
      <Rahul x={190} y={1480} s={1.6} view="back" expression="calm-confident" pose="standing"
        handR={rise > 0 ? [(px - 70 - 190) / 1.6, (py + pw * 0.45 - 1480) / 1.6] : [98, 325]} handL={[-98, 325]} />
      <BubbleStack items={items} t={t} baseY={1240} targets={{ mr: [190, 1380] }} sides={{ mr: "left" }} />
    </SceneFrame>
  );
};

// ================================================================================================ S10 · PRESCRIPTION
export const PrescriptionScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s10;
  const items = dialogue(ep.prescription.lines, s.lines, s.end + 0.3);
  const doctorE: DoctorExpression = t >= s.rx ? "writing" : "convinced-smile";
  return (
    <SceneFrame k="s10">
      <CabinBack />
      <Doctor x={540} y={1010} s={1.15} expression={doctorE} talking={isTalking(items, t, "doctor")} lookX={0} />
      <CabinDesk x={0} y={1340} pad={false} />
      <Vignette amount={0.25} spot={[540, 1000]} spotR={700} />
      <RxPad header={ep.prescription.rxHeader} product={ep.prescription.rxProduct} start={s.rx} write={s.write} writeEnd={s.writeEnd} tick={s.tick} t={t} x={190} y={1260} />
      <BubbleStack items={items} t={t} baseY={905} targets={{ doctor: [540, 925] }} sides={{ doctor: "center" }} />
    </SceneFrame>
  );
};

// ================================================================================================ S11 · CLOSING
export const ClosingScene: React.FC = () => {
  const { ep, T } = useEpisode();
  const t = useT();
  const s = T.s11;
  const row = [
    { x: 175, y: 860, r: 78 }, { x: 395, y: 815, r: 70 }, { x: 685, y: 815, r: 70 }, { x: 905, y: 860, r: 78 },
  ].map((m, i) => ({ ...m, text: ep.closing.myths[i] ?? "MYTH", popAt: s.pops[i] }));
  // the magnifier swings from Rahul's hand to each bubble and back
  const restX = 640, restY = 1150;
  let mx = restX, my = restY, mrot = -20;
  row.forEach((m) => {
    const k = clamp((t - (m.popAt - 0.35)) / 0.35);
    const back = clamp((t - m.popAt) / 0.4);
    if (k > 0 && back < 1) {
      const go = easeInOut(k) * (1 - easeInOut(back));
      mx = lerp(restX, m.x, go);
      my = lerp(restY, m.y, go) - Math.sin(go * Math.PI) * 60;
      mrot = lerp(-20, m.x < 540 ? -60 : 20, go);
    }
  });
  const textIdx = t >= s.stat - 0.2 ? -1 : t >= s.texts[1] ? 1 : t >= s.texts[0] ? 0 : -1;
  const ta = textIdx >= 0 ? easeOut(prog(t, s.texts[textIdx], s.texts[textIdx] + 0.4)) * (1 - prog(t, s.stat - 0.4, s.stat - 0.2)) : 0;
  const allPopped = t > s.pops[3] + 0.5;
  // hand follows the magnifier, within reach
  const handR: [number, number] = [clamp((mx - 540) / 0.85 + 20, 30, 200), clamp((my - 1060) / 0.85 + 40, -40, 320)];
  return (
    <SceneFrame k="s11">
      <ClinicExterior />
      <MythPopRow t={t} start={s.start + 0.2} items={row} />
      <Shadow x={540} y={1655} w={240} />
      <Rahul x={540} y={1060} s={0.85} expression={allPopped ? "proud" : "calm-confident"} pose="facing-camera" handR={handR} />
      <div style={{ position: "absolute", left: mx - 85, top: my - 85, transform: `rotate(${mrot}deg)`, filter: `drop-shadow(0 8px 12px ${C.shadow})` }}>
        <Magnifier size={170} />
      </div>
      {textIdx >= 0 && <Caption text={ep.closing.texts[textIdx]} y={300} opacity={ta} highlight={ep.closing.highlight} size={60} />}
      {t >= s.stat - 0.2 && (
        <div style={{ position: "absolute", left: 50, right: 50, top: 250, height: 470, background: "rgba(255,255,255,0.92)", borderRadius: 36, boxShadow: `0 12px 28px ${C.shadow}`, opacity: easeOut(prog(t, s.stat - 0.2, s.stat + 0.1)) }} />
      )}
      <StatCounter value={ep.closing.stat.value} suffix={ep.closing.stat.suffix} text={ep.closing.stat.text} start={s.stat} end={s.statEnd} textAt={s.statText} t={t} y={285} />
    </SceneFrame>
  );
};

// ================================================================================================ S12 · END CARD
export const EndCardScene: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame k="s12" fade={0.35}>
      <EndCardView t={t} />
    </SceneFrame>
  );
};

