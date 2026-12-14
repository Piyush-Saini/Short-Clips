// OJONETA — Success Ka Formula: the 14 scenes. Text from the episode JSON, times from timings-ojoneta.ts.
import React, { createContext, useContext } from "react";
import { useT } from "../context";
import type { OjEpisode } from "../episodes/types-ojoneta";
import type { OjSceneKey, OjTimings } from "../timings-ojoneta";
import type { Pack } from "../episodes/types";
import { BubbleStack, dialogue, exprOf, isTalking, type DItem } from "../components/Bubbles";
import { Badge, PackCard } from "../components/Evidence";
import { TitleCard } from "../components/Labels";
import { Stamp } from "../components/Stamp";
import { EndCardBase } from "../components/EndCard";
import { C, easeInOut, easeOut, lerp, prog } from "../theme";
import { GlaucomaDoctor, Manager, Vivek, type GDoctorExpression, type ManagerExpression, type VivekExpression } from "./Characters";
import {
  AnswerCard, Checklist, ChillerBox, ColdChainJourney, DoctorFunnel, DoubtCard, InfinityBadge, Lightbulb, MergeToFactory, MoodCloud,
  PriceBars, ProductCard, SuccessMeter, VisionTimeline, VisitTracker,
} from "./Components";
import { ChaiTapri, EveningClinic, GlaucomaCabin, GlaucomaDesk, Pharmacy } from "./Sets";

export type OjCtx = { ep: OjEpisode; T: OjTimings };
export const OjContext = createContext<OjCtx | null>(null);
export const useOj = () => {
  const c = useContext(OjContext);
  if (!c) throw new Error("useOj outside the OJONETA video");
  return c;
};

const Frame: React.FC<{ k: OjSceneKey; children: React.ReactNode; fade?: number }> = ({ k, children, fade = 0.25 }) => {
  const { T } = useOj();
  const t = useT();
  const { start, end } = T[k];
  if (t < start || t >= end + 0.3) return null;
  const a = start === 0 ? 1 : easeOut(prog(t, start, start + fade));
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: a }}>{children}</div>;
};

/** give individual bubbles an earlier exit (e.g. to make room for a graphic) */
const ends = (items: DItem[], e: (number | undefined)[]) => items.map((d, i) => (e[i] !== undefined ? { ...d, end: e[i]! } : d));
const packOf = (ep: OjEpisode): Pack => ({ name: ep.product.name, image: ep.product.image, band: ep.product.band, claims: ep.product.badges });

// ================================================================================================ S1 · evening, frustrated
export const S1Evening: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s1;
  const items = dialogue(ep.s1.lines, s.lines, s.end);
  const hand = easeInOut(prog(t, s.hand, s.hand + 0.5));
  // Manager's left hand moves onto Vivek's shoulder
  const handL: [number, number] = [lerp(-98, -196, hand), lerp(325, 160, hand)];
  return (
    <Frame k="s1">
      <EveningClinic clinic={ep.characters.doctor.clinic} />
      <MoodCloud x={330} y={880} t={t} clear={0} scale={0.8} />
      <Vivek x={360} y={1160} s={0.95} expression="frustrated" pose="on-bike" talking={isTalking(items, t, "mr")} lookX={0.2} />
      <Manager x={700} y={1110} s={0.92} expression={exprOf<ManagerExpression>(items, t, "manager", "reassuring-smile")} talking={isTalking(items, t, "manager")} lookX={-0.6} handL={handL} />
      <div style={{ opacity: 1 - prog(t, s.lines[1] - 0.2, s.lines[1] + 0.2) }}>
        <SuccessMeter x={350} y={250} start={0.5} t={t} label={ep.s1.meterLabel} />
      </div>
      <BubbleStack items={items} t={t} baseY={720} targets={{ mr: [360, 1080], manager: [700, 1035] }} sides={{ mr: "left", manager: "right" }} />
      <TitleCard series={ep.product.name} title={ep.title.split("—")[1]?.trim() ?? ep.title} start={s.title} t={t} y={1330} />
    </Frame>
  );
};

// ================================================================================================ S2 · chai tapri
export const S2Tapri: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s2;
  const items = dialogue(ep.s2.lines, s.lines, s.end);
  const packOut = prog(t, s.funnel - 0.4, s.funnel);
  return (
    <Frame k="s2">
      <ChaiTapri />
      <Manager x={330} y={1380} s={0.85} expression="explaining" talking={isTalking(items, t, "manager")} lookX={0.5} />
      <Vivek x={760} y={1395} s={0.85} expression="listening" pose="holding-tablet" talking={isTalking(items, t, "mr")} lookX={-0.5} />
      <div style={{ opacity: 1 - packOut }}>
        <PackCard pack={{ ...packOf(ep), claims: [] }} x={90} y={280} w={240} start={s.pack} t={t} tilt={-3} />
        <div style={{ position: "absolute", left: 390, top: 330 }}><Badge text={ep.product.badges[0]} start={s.badges[0]} t={t} /></div>
        <div style={{ position: "absolute", left: 390, top: 430 }}><Badge text={ep.product.badges[1]} start={s.badges[1]} t={t} /></div>
      </div>
      <DoctorFunnel x={240} y={250} start={s.funnel} fade={s.funnelFade} glow={s.funnelGlow} t={t} />
      <BubbleStack items={items} t={t} baseY={1265} targets={{ manager: [330, 1310], mr: [760, 1325] }} sides={{ manager: "left", mr: "right" }} />
    </Frame>
  );
};

// ================================================================================================ S3 + S4 · profile checklist
export const S3S4Profile: React.FC<{ part: 1 | 2 }> = ({ part }) => {
  const { ep, T } = useOj();
  const t = useT();
  const s = part === 1 ? T.s3 : T.s4;
  const rows = ep.profile.rows.slice(part === 1 ? 0 : 3, part === 1 ? 3 : 6);
  const items = part === 2 ? dialogue(ep.profile.s4lines, T.s4.lines, T.s4.end) : [];
  const count = rows.reduce((n, _, i) => (t >= s.rows[i] ? i + 1 : n), 0) + (part === 2 ? 3 : 0);
  const cardOut = part === 2 ? prog(t, T.s4.lines[0] - 0.4, T.s4.lines[0]) : 0;
  const trackerY = part === 2 ? lerp(1000, 330, easeInOut(prog(t, T.s4.lines[0] - 0.4, T.s4.lines[0] + 0.1))) : 0;
  return (
    <Frame k={part === 1 ? "s3" : "s4"} fade={part === 1 ? 0.25 : 0.01}>
      <ChaiTapri dim={0.55} />
      <Manager x={300} y={1400} s={0.82} expression={count > 0 ? "counting-on-fingers" : "explaining"} count={count} talking={isTalking(items, t, "manager")} lookX={0.4} />
      <Vivek x={770} y={1410} s={0.82} expression={part === 2 && t >= T.s4.lines[0] ? "hopeful" : "listening"} pose={part === 2 && t >= T.s4.lines[0] ? "standing" : "taking-notes"} talking={isTalking(items, t, "mr")} lookX={-0.4} />
      <div style={{ opacity: 1 - cardOut }}>
        <Checklist
          title={ep.profile.title} rows={rows} rowStarts={s.rows} subStarts={s.subs} t={t} start={s.card} x={50} y={250} w={980} firstNumber={part === 1 ? 1 : 4}
        />
        {part === 2 && <Stamp text={ep.profile.stamp} start={T.s4.stamp} t={t} x={720} y={840} rotate={-8} size={60} />}
      </div>
      {part === 2 && (
        <VisitTracker x={60} y={trackerY} w={960} start={T.s4.tracker} fill={0} fillEnd={0} trophyAt={1e9} t={t} label={ep.profile.rows[5].text} trophy={ep.steps.trophy} />
      )}
      {part === 2 && <BubbleStack items={items} t={t} baseY={1270} targets={{ manager: [300, 1335], mr: [770, 1345] }} sides={{ manager: "left", mr: "right" }} />}
    </Frame>
  );
};

// ================================================================================================ clinic two/three-shot
const Clinic: React.FC<{
  items: DItem[]; doctor: GDoctorExpression; manager: ManagerExpression; vivek?: VivekExpression; pointing?: boolean; boxGlow?: number;
  baseY?: number; children?: React.ReactNode; dim?: number;
}> = ({ items, doctor, manager, vivek = "listening", pointing, boxGlow = 0, baseY = 1255, children, dim = 0 }) => {
  const { ep } = useOj();
  const t = useT();
  return (
    <>
      <GlaucomaCabin clinic={ep.characters.doctor.clinic} dim={dim} />
      <GlaucomaDoctor x={790} y={1330} s={0.95} expression={doctor} pointing={pointing} talking={isTalking(items, t, "doctor")} lookX={-0.6} />
      <GlaucomaDesk company={ep.competitor.company} boxGlow={boxGlow} />
      <Vivek x={120} y={1390} s={0.82} expression={vivek} pose="taking-notes" lookX={0.6} />
      <Manager x={360} y={1340} s={0.9} expression={manager} talking={isTalking(items, t, "manager")} lookX={0.6} />
      {children}
      <BubbleStack items={items} t={t} baseY={baseY} targets={{ manager: [360, 1275], doctor: [790, 1270] }} sides={{ manager: "left", doctor: "right" }} />
    </>
  );
};

export const S5Call: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s5;
  const items = ends(dialogue(ep.s5.lines, s.lines, s.end), [s.card - 0.1]);
  return (
    <Frame k="s5">
      <Clinic items={items} doctor={exprOf<GDoctorExpression>(items, t, "doctor", "curious")} manager="explaining">
        <ProductCard start={s.card} chipStarts={s.chips} t={t} y={300} pack={packOf(ep)} name={ep.product.name} molecule={ep.product.molecule} chips={ep.product.uses} />
      </Clinic>
    </Frame>
  );
};

export const S6Box: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s6;
  const items = dialogue(ep.s6.lines, s.lines, s.end + 0.3);
  return (
    <Frame k="s6" fade={0.01}>
      <Clinic items={items} doctor="curious" manager="reassuring-smile" pointing={t >= s.point} boxGlow={easeOut(prog(t, s.point + 0.3, s.point + 0.8))} />
    </Frame>
  );
};

export const S7Price: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s7;
  const items = dialogue(ep.s7.lines, s.lines, s.end + 0.3);
  return (
    <Frame k="s7" fade={0.01}>
      <Clinic items={items} doctor={exprOf<GDoctorExpression>(items, t, "doctor", "interested")} manager="explaining" dim={0.45}>
        <div style={{ opacity: 1 - prog(t, s.infinity - 0.4, s.infinity) }}>
          <MergeToFactory start={s.merge} end={s.mergeEnd} t={t} y={250} mankind={ep.s7.mankind} company={ep.s7.company} caption={ep.s7.factory} />
        </div>
        <InfinityBadge start={s.infinity} t={t} x={60} y={262} text={ep.s7.lifetime} />
        <PriceBars start={s.bars} t={t} y={390} competitor={ep.competitor.company} product={ep.product.name} />
        <Stamp text={ep.s7.stamp} start={s.stamp} t={t} x={800} y={640} rotate={-10} size={62} color={C.teal} />
      </Clinic>
    </Frame>
  );
};

export const S8Hyperaemia: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s8;
  const items = ends(dialogue(ep.s8.lines, s.lines, s.end + 0.3), [s.timeline - 0.2]);
  const doctorE: GDoctorExpression = t >= s.note ? "interested" : "concerned";
  return (
    <Frame k="s8">
      <Clinic items={items} doctor={doctorE} manager={exprOf<ManagerExpression>(items, t, "manager", "reassuring-smile")} dim={0.45}>
        <DoubtCard text={ep.s8.doubt} start={s.doubt} t={t} y={262} icon="eye" />
        <AnswerCard text={ep.s8.answer} start={s.answer} t={t} y={450} />
        <VisionTimeline start={s.timeline} t={t} y={650} label={ep.s8.timelineLabel} note={ep.s8.note} noteAt={s.note} />
      </Clinic>
    </Frame>
  );
};

export const S9ColdChain: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s9;
  const cut = s.stops[0] - 0.25;
  const items = ends(dialogue(ep.s9.lines, s.lines, cut), [cut, cut]);
  return (
    <Frame k="s9">
      <Clinic items={items} doctor={t >= s.stops[3] ? "interested" : "concerned"} manager={exprOf<ManagerExpression>(items, t, "manager", "reassuring-smile")} dim={0.45}>
        <DoubtCard text={ep.s9.doubt} start={s.doubt} t={t} y={262} icon="snow" />
        <ColdChainJourney stops={ep.s9.stops} starts={s.stops} t={t} y={450} start={cut} />
      </Clinic>
    </Frame>
  );
};

export const S10Fridge: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s10;
  const items = dialogue(ep.s10.lines, s.lines, s.end + 0.3);
  const cutTo = s.chiller - 0.3;
  return (
    <Frame k="s10">
      {t < cutTo + 0.3 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <Clinic items={ends(items, [cutTo + 0.3])} doctor="smiling" manager="reassuring-smile" vivek="hopeful" />
        </div>
      )}
      {t >= cutTo && (
        <div style={{ position: "absolute", inset: 0, opacity: easeOut(prog(t, cutTo, cutTo + 0.3)) }}>
          <Pharmacy />
          <Manager x={250} y={1020} s={0.8} expression="reassuring-smile" talking={isTalking(items, t, "manager")} lookX={0.6} />
          <ChillerBox t={t} open={s.chiller} slide={s.slide} close={s.close} pack={packOf(ep)} />
          <BubbleStack items={items.slice(1)} t={t} baseY={900} targets={{ manager: [250, 955] }} sides={{ manager: "left" }} />
        </div>
      )}
    </Frame>
  );
};

// ================================================================================================ S11 · debrief walk
export const S11Walk: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s11;
  const items = dialogue(ep.s11.lines, s.lines, s.end + 0.3);
  const k = prog(t, s.start, s.end);
  const ph = (t - s.start) * 6;
  return (
    <Frame k="s11">
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 80% 20%, rgba(255,214,140,0.35), rgba(255,214,140,0) 60%)" }} />
      <Vivek x={lerp(330, 300, k)} y={1130} s={0.88} expression={t >= s.lines[1] ? "listening" : "amazed"} pose={t >= s.lines[0] && t < s.lines[0] + 2.5 ? "standing" : "walking"} walkPhase={ph} talking={isTalking(items, t, "mr")} lookX={0.5} />
      <Manager x={lerp(760, 730, k)} y={1105} s={0.9} expression={t >= s.lines[1] ? "explaining" : "confident"} walking={!(t >= s.lines[1] - 0.2)} walkPhase={ph + 1.6} talking={isTalking(items, t, "manager")} lookX={-0.5} />
      <BubbleStack items={items} t={t} baseY={1000} targets={{ mr: [330, 1050], manager: [760, 1025] }} sides={{ mr: "left", manager: "right" }} />
    </Frame>
  );
};

// ================================================================================================ S12 · 6 steps + visits
export const S12Steps: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s12;
  return (
    <Frame k="s12">
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(245,247,250,0.72)" }} />
      <Checklist
        title={ep.steps.title} rows={ep.steps.items.map((text) => ({ text }))} rowStarts={s.steps} t={t} start={s.card} x={50} y={250} w={980} rowSize={44}
      />
      <VisitTracker x={60} y={1150} w={960} start={s.tracker} fill={s.fill} fillEnd={s.fillEnd} trophyAt={s.trophy} t={t} label={ep.profile.rows[5].text} trophy={ep.steps.trophy} />
    </Frame>
  );
};

// ================================================================================================ S13 · lightbulb
export const S13Bulb: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s13;
  const items = dialogue(ep.s13.lines, s.lines, s.end + 0.3);
  return (
    <Frame k="s13">
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <MoodCloud x={900} y={310} t={t} clear={prog(t, s.clear, s.clear + 1.2)} scale={0.7} />
      <Lightbulb x={540} y={900} start={s.bulb} t={t} />
      <Vivek x={540} y={1170} s={1.05} expression="lightbulb-smile" pose="standing" talking={isTalking(items, t, "mr")} />
      <BubbleStack items={items} t={t} baseY={720} targets={{ mr: [540, 760] }} sides={{ mr: "center" }} />
    </Frame>
  );
};

// ================================================================================================ S14 · end card
export const S14End: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s14;
  return (
    <Frame k="s14" fade={0.35}>
      <EndCardBase t={t} start={s.start} logoAt={s.logo} titleAt={s.title} recapAt={s.chips} ctaAt={1e9}
        title={ep.endCard.title} subtitle={ep.endCard.subtitle} chips={ep.endCard.chips} cta="" arrows={false} logo={ep.logo} divisionLogo={ep.divisionLogo} />
    </Frame>
  );
};
