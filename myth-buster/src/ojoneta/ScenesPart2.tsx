// OJONETA · Part 2 — Doctor Ke Chamber Mein: 11 scenes. Text from ojoneta-part2.json, times from timings-ojoneta-part2.ts.
// S2–S10 are the former "Success Ka Formula" S5–S13. The doctor's desk carries NO sample boxes (Sun Pharma is text-only, in bubbles).
import React from "react";
import { useT } from "../context";
import type { OjPart2Episode } from "../episodes/types-ojoneta";
import type { Oj2Timings } from "../timings-ojoneta-part2";
import { BubbleStack, dialogue, exprOf, isTalking, type DItem } from "../components/Bubbles";
import { TitleCard } from "../components/Labels";
import { Stamp } from "../components/Stamp";
import { EndCardBase } from "../components/EndCard";
import { C, easeInOut, easeOut, lerp, prog } from "../theme";
import { GlaucomaDoctor, Manager, Vivek, type GDoctorExpression, type ManagerExpression, type VivekExpression } from "./Characters";
import {
  AnswerCard, Checklist, ChillerBox, ColdChainJourney, DoubtCard, InfinityBadge, Lightbulb, MergeToFactory, MoodCloud,
  PriceBars, ProductCard, VisionTimeline, VisitTracker,
} from "./Components";
import { RecapStrip } from "./ComponentsParts";
import { ClinicDoor, EveningClinic, GlaucomaCabin, GlaucomaDesk, Pharmacy } from "./Sets";
import { Frame, ends, packOf, useOjCtx } from "./Shared";

export const useOj = () => useOjCtx<OjPart2Episode, Oj2Timings>();

// ================================================================================================ S1 · recap + into the clinic
export const S1Open: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s1;
  const k = prog(t, s.start, s.end);
  const ph = t * 6;
  const door = easeInOut(prog(t, s.door, s.door + 1.0));
  const inside = prog(t, s.end - 0.9, s.end - 0.2);
  return (
    <Frame span={s}>
      <ClinicDoor clinic={ep.characters.doctor.clinic} open={door * 3.4} />
      <div style={{ opacity: 1 - inside }}>
        <div style={{ opacity: 0.55 }}><MoodCloud x={lerp(150, 330, k)} y={1180} t={t} clear={0} scale={0.32} /></div>
        <Vivek x={lerp(150, 330, k)} y={1330} s={0.82} expression="hopeful" pose="walking" walkPhase={ph} lookX={0.6} />
        <Manager x={lerp(380, 600, k)} y={1300} s={0.88} expression="confident" walking walkPhase={ph + 1.6} lookX={0.6} />
      </div>
      <RecapStrip label={ep.recap.label} icons={ep.recap.icons} badge={ep.recap.badge} start={s.recap} collapse={s.collapse} end={s.recapEnd} t={t} y={250} />
      <div style={{ position: "absolute", inset: 0, background: "#0B2545", opacity: 0.45 * prog(t, s.title - 0.2, s.title + 0.2) }} />
      <TitleCard series={ep.titleCard.series} title={ep.titleCard.title} start={s.title} t={t} y={560} seriesSize={84} />
    </Frame>
  );
};

// ================================================================================================ clinic two/three-shot
const Clinic: React.FC<{
  items: DItem[]; doctor: GDoctorExpression; manager: ManagerExpression; vivek?: VivekExpression; cloud?: number;
  baseY?: number; children?: React.ReactNode; dim?: number;
}> = ({ items, doctor, manager, vivek = "listening", cloud = 1, baseY = 1255, children, dim = 0 }) => {
  const { ep } = useOj();
  const t = useT();
  return (
    <>
      <GlaucomaCabin clinic={ep.characters.doctor.clinic} dim={dim} />
      <GlaucomaDoctor x={790} y={1330} s={0.95} expression={doctor} talking={isTalking(items, t, "doctor")} lookX={-0.6} />
      <GlaucomaDesk />
      <Vivek x={120} y={1390} s={0.82} expression={vivek} pose="taking-notes" lookX={0.6} />
      {cloud > 0 && <div style={{ opacity: 0.55 * cloud }}><MoodCloud x={92} y={1236} t={t} clear={0} scale={0.32} /></div>}
      <Manager x={360} y={1340} s={0.9} expression={manager} talking={isTalking(items, t, "manager")} lookX={0.6} />
      {children}
      <BubbleStack items={items} t={t} baseY={baseY} targets={{ manager: [360, 1275], doctor: [790, 1270] }} sides={{ manager: "left", doctor: "right" }} />
    </>
  );
};

export const S2Call: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s2;
  const items = ends(dialogue(ep.s2.lines, s.lines, s.end), [s.card - 0.1]);
  return (
    <Frame span={T.s2}>
      <Clinic items={items} doctor={exprOf<GDoctorExpression>(items, t, "doctor", "curious")} manager="explaining">
        <ProductCard start={s.card} chipStarts={s.chips} t={t} y={300} pack={packOf(ep.product)} name={ep.product.name} molecule={ep.product.molecule} chips={ep.product.uses} />
      </Clinic>
    </Frame>
  );
};

export const S3Doctor: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s3;
  const items = dialogue(ep.s3.lines, s.lines, s.end + 0.3);
  return (
    <Frame span={T.s3} fade={0.01}>
      <Clinic items={items} doctor={exprOf<GDoctorExpression>(items, t, "doctor", "curious")} manager="reassuring-smile" />
    </Frame>
  );
};

export const S4Price: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s4;
  const items = dialogue(ep.s4.lines, s.lines, s.end + 0.3);
  return (
    <Frame span={T.s4} fade={0.01}>
      <Clinic items={items} doctor={exprOf<GDoctorExpression>(items, t, "doctor", "interested")} manager="explaining" dim={0.45}>
        <div style={{ opacity: 1 - prog(t, s.infinity - 0.4, s.infinity) }}>
          <MergeToFactory start={s.merge} end={s.mergeEnd} t={t} y={250} mankind={ep.s4.mankind} company={ep.s4.company} caption={ep.s4.factory} />
        </div>
        <InfinityBadge start={s.infinity} t={t} x={60} y={262} text={ep.s4.lifetime} />
        <PriceBars start={s.bars} t={t} y={390} competitor={ep.competitor.company} product={ep.product.name} />
        <Stamp text={ep.s4.stamp} start={s.stamp} t={t} x={800} y={640} rotate={-10} size={62} color={C.teal} />
      </Clinic>
    </Frame>
  );
};

export const S5Hyperaemia: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s5;
  const items = ends(dialogue(ep.s5.lines, s.lines, s.end + 0.3), [s.timeline - 0.2]);
  const doctorE: GDoctorExpression = t >= s.note ? "interested" : "concerned";
  return (
    <Frame span={T.s5}>
      <Clinic items={items} doctor={doctorE} manager={exprOf<ManagerExpression>(items, t, "manager", "reassuring-smile")} dim={0.45}>
        <DoubtCard text={ep.s5.doubt} start={s.doubt} t={t} y={262} icon="eye" />
        <AnswerCard text={ep.s5.answer} start={s.answer} t={t} y={450} />
        <VisionTimeline start={s.timeline} t={t} y={650} label={ep.s5.timelineLabel} note={ep.s5.note} noteAt={s.note} />
      </Clinic>
    </Frame>
  );
};

export const S6ColdChain: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s6;
  const cut = s.stops[0] - 0.25;
  const items = ends(dialogue(ep.s6.lines, s.lines, cut), [cut, cut]);
  return (
    <Frame span={T.s6}>
      <Clinic items={items} doctor={t >= s.stops[3] ? "interested" : "concerned"} manager={exprOf<ManagerExpression>(items, t, "manager", "reassuring-smile")} dim={0.45}>
        <DoubtCard text={ep.s6.doubt} start={s.doubt} t={t} y={262} icon="snow" />
        <ColdChainJourney stops={ep.s6.stops} starts={s.stops} t={t} y={450} start={cut} />
      </Clinic>
    </Frame>
  );
};

export const S7Fridge: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s7;
  const items = dialogue(ep.s7.lines, s.lines, s.end + 0.3);
  const cutTo = s.chiller - 0.3;
  return (
    <Frame span={T.s7}>
      {t < cutTo + 0.3 && (
        <div style={{ position: "absolute", inset: 0 }}>
          <Clinic items={ends(items, [cutTo + 0.3])} doctor="smiling" manager="reassuring-smile" vivek="hopeful" cloud={1} />
        </div>
      )}
      {t >= cutTo && (
        <div style={{ position: "absolute", inset: 0, opacity: easeOut(prog(t, cutTo, cutTo + 0.3)) }}>
          <Pharmacy />
          <Manager x={250} y={1020} s={0.8} expression="reassuring-smile" talking={isTalking(items, t, "manager")} lookX={0.6} />
          <ChillerBox t={t} open={s.chiller} slide={s.slide} close={s.close} pack={packOf(ep.product)} />
          <BubbleStack items={items.slice(1)} t={t} baseY={900} targets={{ manager: [250, 955] }} sides={{ manager: "left" }} />
        </div>
      )}
    </Frame>
  );
};

// ================================================================================================ S11 · debrief walk
export const S8Walk: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s8;
  const items = dialogue(ep.s8.lines, s.lines, s.end + 0.3);
  const k = prog(t, s.start, s.end);
  const ph = (t - s.start) * 6;
  return (
    <Frame span={T.s8}>
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 80% 20%, rgba(255,214,140,0.35), rgba(255,214,140,0) 60%)" }} />
      <div style={{ opacity: 0.55 }}><MoodCloud x={lerp(330, 300, k) - 120} y={1050} t={t} clear={0} scale={0.32} /></div>
      <Vivek x={lerp(330, 300, k)} y={1130} s={0.88} expression={t >= s.lines[1] ? "listening" : "amazed"} pose={t >= s.lines[0] && t < s.lines[0] + 2.5 ? "standing" : "walking"} walkPhase={ph} talking={isTalking(items, t, "mr")} lookX={0.5} />
      <Manager x={lerp(760, 730, k)} y={1105} s={0.9} expression={t >= s.lines[1] ? "explaining" : "confident"} walking={!(t >= s.lines[1] - 0.2)} walkPhase={ph + 1.6} talking={isTalking(items, t, "manager")} lookX={-0.5} />
      <BubbleStack items={items} t={t} baseY={1000} targets={{ mr: [330, 1050], manager: [760, 1025] }} sides={{ mr: "left", manager: "right" }} />
    </Frame>
  );
};

// ================================================================================================ S12 · 6 steps + visits
export const S9Steps: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s9;
  return (
    <Frame span={T.s9}>
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(245,247,250,0.72)" }} />
      <Checklist
        title={ep.steps.title} rows={ep.steps.items.map((text) => ({ text }))} rowStarts={s.steps} t={t} start={s.card} x={50} y={250} w={980} rowSize={44}
      />
      <VisitTracker x={60} y={1150} w={960} start={s.tracker} fill={s.fill} fillEnd={s.fillEnd} trophyAt={s.trophy} t={t} label={ep.steps.visitsLabel} trophy={ep.steps.trophy} />
    </Frame>
  );
};

// ================================================================================================ S13 · lightbulb
export const S10Bulb: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s10;
  const items = dialogue(ep.s10.lines, s.lines, s.end + 0.3);
  return (
    <Frame span={T.s10}>
      <EveningClinic clinic={ep.characters.doctor.clinic} warm={1} />
      <MoodCloud x={830} y={420} t={t} clear={prog(t, s.clear, s.clear + 1.2)} scale={0.7} />
      <Lightbulb x={540} y={900} start={s.bulb} t={t} />
      <Vivek x={540} y={1170} s={1.05} expression="lightbulb-smile" pose="standing" talking={isTalking(items, t, "mr")} />
      <BubbleStack items={items} t={t} baseY={720} targets={{ mr: [540, 760] }} sides={{ mr: "center" }} />
    </Frame>
  );
};

// ================================================================================================ S14 · end card
export const S11End: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s11;
  return (
    <Frame span={T.s11} fade={0.35}>
      <EndCardBase t={t} start={s.start} logoAt={s.logo} titleAt={s.title} recapAt={s.chips} ctaAt={1e9}
        title={ep.endCard.title} subtitle={ep.endCard.subtitle} chips={ep.endCard.chips} cta="" arrows={false} logo={ep.logo} divisionLogo={ep.divisionLogo} />
    </Frame>
  );
};
