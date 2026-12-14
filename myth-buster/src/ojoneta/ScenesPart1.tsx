// OJONETA · Part 1 — Sahi Doctor Kaun?: 7 scenes. Text from ojoneta-part1.json, times from timings-ojoneta-part1.ts.
// S1–S3 share one continuous office shot (tablet: Rx chart → clinic map → specialist card).
import React from "react";
import { Freeze } from "remotion";
import { useT } from "../context";
import type { OjPart1Episode } from "../episodes/types-ojoneta";
import { OJ_FPS } from "../timings-ojoneta-common";
import type { Oj1Timings } from "../timings-ojoneta-part1";
import { BubbleStack, dialogue, isTalking } from "../components/Bubbles";
import { TitleCard } from "../components/Labels";
import { Stamp } from "../components/Stamp";
import { easeInOut, easeOut, lerp, prog } from "../theme";
import { Manager, Vivek, type ManagerExpression, type VivekExpression } from "./Characters";
import { Checklist, MoodCloud, VisitTracker } from "./Components";
import { ClinicMap, RxTrendChart, SpecialistCard, TabletScreen, ToBeContinued } from "./ComponentsParts";
import { ClinicDoor, Office } from "./Sets";
import { Frame, ends, useOjCtx } from "./Shared";

export const useOj = () => useOjCtx<OjPart1Episode, Oj1Timings>();

// ================================================================================================ S1–S3 · office, tablet
export const S1to3Office: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const { s1, s2, s3 } = T;
  const items = [
    ...dialogue(ep.s1.lines, s1.lines, s1.end),
    ...dialogue(ep.s2.lines, s2.lines, s2.end),
    ...ends(dialogue(ep.s3.lines, s3.lines, s3.end), [s3.lineEnd]),
  ];
  const walk = prog(t, 0, s1.walkEnd);
  const vx = lerp(-140, 300, easeOut(walk));
  const vivekE: VivekExpression = t < s2.start ? "sheepish" : "listening";
  const managerE: ManagerExpression = t < s1.calm ? "concerned" : t < s2.start ? "reassuring-smile" : "explaining";
  const titleK = prog(t, s1.title - 0.2, s1.title + 0.2) * (1 - prog(t, s2.start - 0.35, s2.start));
  const tabletOut = prog(t, s3.card - 0.4, s3.card);
  const cloudIn = easeOut(prog(t, s1.cloud, s1.cloud + 0.5));
  const W = 900, H = 600;
  return (
    <Frame span={{ start: s1.start, end: s3.end }}>
      <Office />
      <div style={{ opacity: 1 - tabletOut, transform: `translateY(${-80 * tabletOut}px)` }}>
        <TabletScreen
          x={90} y={250} w={W} h={H} start={s1.chart} t={t} flipAt={s2.flip} dim={0.55 * titleK}
          front={<RxTrendChart label={ep.s1.chartLabel} start={s1.chart} t={t} w={W - 44} h={H - 44} />}
          back={<ClinicMap start={s2.flip} t={t} w={W - 44} h={H - 44} greyFrom={s3.greyFrom} greyTo={s3.greyTo} glowAt={s3.glow} legend={ep.s2.legend} />}
        />
      </div>
      <SpecialistCard text={ep.s3.card} badges={ep.product.badges} start={s3.card} badgeStarts={s3.badges} t={t} y={270} />
      <div style={{ opacity: 0.85 * cloudIn }}><MoodCloud x={vx} y={1175} t={t} clear={0} scale={0.42} /></div>
      <Vivek x={vx} y={1330} s={0.88} expression={vivekE} pose={walk < 1 ? "walking" : "standing"} walkPhase={t * 7} talking={isTalking(items, t, "mr")} lookX={0.5} />
      <Manager x={740} y={1310} s={0.9} expression={managerE} holding="tablet" talking={isTalking(items, t, "manager")} lookX={-0.5} />
      <BubbleStack items={items} t={t} baseY={1100} targets={{ mr: [300, 1250], manager: [740, 1235] }} sides={{ mr: "left", manager: "right" }} />
      {titleK > 0 && (
        <div style={{ opacity: Math.min(1, titleK * 1.5) }}>
          <div style={{ position: "absolute", inset: 0, background: "#0B2545", opacity: 0.35 }} />
          <TitleCard series={ep.titleCard.series} title={ep.titleCard.title} start={s1.title} t={t} y={440} seriesSize={84} />
        </div>
      )}
    </Frame>
  );
};

// ================================================================================================ S4 + S5 · profile checklist
export const S4S5Profile: React.FC<{ half: 1 | 2 }> = ({ half }) => {
  const { ep, T } = useOj();
  const t = useT();
  const s = half === 1 ? T.s4 : T.s5;
  const rows = ep.profile.rows.slice(half === 1 ? 0 : 3, half === 1 ? 3 : 6);
  const items = half === 2 ? dialogue(ep.s5.lines, T.s5.lines, T.s5.end + 0.3) : [];
  const count = rows.reduce((n, _, i) => (t >= s.rows[i] ? i + 1 : n), 0) + (half === 2 ? 3 : 0);
  const happy = half === 2 && t >= T.s5.lines[0] - 0.5;
  const cardOut = half === 2 ? prog(t, T.s5.lines[0] - 0.5, T.s5.lines[0] - 0.1) : 0;
  const trackerY = half === 2 ? lerp(1000, 330, easeInOut(prog(t, T.s5.lines[0] - 0.5, T.s5.lines[0]))) : 0;
  const vivek: VivekExpression = half === 1 ? "listening" : happy ? "hopeful" : "confused";
  return (
    <Frame span={s} fade={half === 1 ? 0.3 : 0.01}>
      <Office dim={0.55} />
      <div style={{ opacity: happy ? 0.55 : 0.8 }}><MoodCloud x={770} y={1240} t={t} clear={0} scale={happy ? 0.32 : 0.38} /></div>
      <Manager x={300} y={1400} s={0.82} expression={count > 0 ? "counting-on-fingers" : "explaining"} count={count} talking={isTalking(items, t, "manager")} lookX={0.4} />
      <Vivek x={770} y={1410} s={0.82} expression={vivek} pose={half === 1 ? "taking-notes" : "standing"} talking={isTalking(items, t, "mr")} lookX={-0.4} />
      <div style={{ opacity: 1 - cardOut }}>
        <Checklist title={ep.profile.title} rows={rows} rowStarts={s.rows} subStarts={s.subs} t={t} start={s.card} x={50} y={250} w={980} firstNumber={half === 1 ? 1 : 4} />
        {half === 2 && <Stamp text={ep.profile.stamp} start={T.s5.stamp} t={t} x={720} y={840} rotate={-8} size={60} />}
      </div>
      {half === 2 && (
        <VisitTracker x={60} y={trackerY} w={960} start={T.s5.tracker} fill={0} fillEnd={0} trophyAt={1e9} t={t} label={ep.profile.rows[5].text} trophy={ep.profile.trophy} />
      )}
      {half === 2 && <BubbleStack items={items} t={t} baseY={1190} targets={{ mr: [770, 1345] }} sides={{ mr: "right" }} />}
    </Frame>
  );
};

// ================================================================================================ S6 · to the clinic door
export const S6Door: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s6;
  const items = dialogue(ep.s6.lines, s.lines, s.end + 0.3);
  const k = easeInOut(prog(t, s.start, s.end));
  const ph = t * 7;
  return (
    <Frame span={s}>
      <ClinicDoor clinic={ep.characters.doctor.clinic} open={easeOut(prog(t, s.door, s.door + 0.7))} />
      <div style={{ opacity: 0.55 }}><MoodCloud x={lerp(110, 270, k)} y={1165} t={t} clear={0} scale={0.32} /></div>
      <Vivek x={lerp(110, 270, k)} y={1330} s={0.82} expression="hopeful" pose="walking" walkPhase={ph} lookX={0.6} />
      <Manager x={lerp(360, 520, k)} y={1300} s={0.88} expression="confident" walking walkPhase={ph + 1.6} holding="bag" talking={isTalking(items, t, "manager")} lookX={0.6} />
      <BubbleStack items={items} t={t} baseY={1110} targets={{ manager: [lerp(360, 520, k), 1230] }} sides={{ manager: "left" }} />
    </Frame>
  );
};

// ================================================================================================ S7 · freeze-frame → to be continued
export const S7Continued: React.FC = () => {
  const { ep, T } = useOj();
  const t = useT();
  const s = T.s7;
  return (
    <Frame span={s} fade={0.01}>
      <ToBeContinued start={s.card} t={t} title={ep.tbc.title} teaser={ep.tbc.teaser}>
        <Freeze frame={Math.round(s.freeze * OJ_FPS)}><S6Door /></Freeze>
      </ToBeContinued>
    </Frame>
  );
};
