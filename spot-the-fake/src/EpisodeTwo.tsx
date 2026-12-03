// EPISODE 2 — "Bunty Gate ke Bahar". Composition "BuntyEp2GateKeBahar".
// Content: src/episodes/ep2.json · timings: src/timings-ep2.ts (scaled to the audio) · new parts: components/ep2kit.tsx
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COL, FONT, clamp, ease, lerp, prog, spring, typed } from "./theme";
import { FPS, scaleTimings2 } from "./timings-ep2";
import type { HeroLook } from "./characters/Hero";
import { Bunty } from "./characters/Bunty";
import { Office, SetView } from "./sets/Sets";
import { SpeechBubble, Watermark, Caption, Cursor, PiP } from "./components/ui";
import { EndCardView } from "./scenes/Scenes";
import {
  BuildingExterior, OutsideBunty, FlyingFolder, LeakCounter, BlockedScreen, WindowBlind, BuildingCutaway, FileTransfer, AppPanel, ChatMsg, FileChip, AccessDenied,
  TUNNELS, DESKS, winCentre, OFFICE_WIN, type WindowState,
} from "./components/ep2kit";

// ---------------------------------------------------------------- episode data
export type Ep2 = {
  id: string; series: string; title: string; audio: string; watermark: string;
  hero: { name: string; look: HeroLook };
  lines: { nehaBlocked: string; exterior: string; flashbackLabel: string; nowLabel: string; buntyCatch: string; buntyAngry: string; nehaRealise: string; buntyDefeated: string };
  blockedScreen: string; building: string; windows: string[]; folders: string[];
  leakCounter: { label: string; values: number[] };
  teams: { title: string; chatWith: string; messages: string[]; file: string; callTitle: string; colleague: string; label: string };
  copilot: { title: string; prompt: string; summary: string[]; label: string; small: string };
  accessDenied: string;
  endCard: { lines: string[]; email: string; teaser: string };
};
export type Ep2Props = { episode: Ep2; audioSeconds: number };
type C2 = { ep: Ep2; T: ReturnType<typeof scaleTimings2> };
const Ctx2 = createContext<C2 | null>(null);
const use2 = () => { const c = useContext(Ctx2); if (!c) throw new Error("no ep2"); return c; };

const FACE: [number, number, number, number] = [320, 790, 440, 440];
const HOOP: [number, number] = [650, 1140];
const shakeAt = (t: number, at: number, amp = 14) => { const s = t - at; return s > 0 && s < 0.5 ? Math.sin(s * 70) * amp * (1 - s / 0.5) : 0; };
const Label: React.FC<{ text: string; k: number }> = ({ text, k }) => k <= 0 ? null : (
  <div style={{ position: "absolute", left: 40, top: 110, zIndex: 70, transform: `scale(${spring(k, 11, 7)})`, transformOrigin: "0 50%", background: "rgba(11,20,38,0.88)", color: "#FDE68A",
    fontFamily: FONT, fontWeight: 800, fontSize: 72, letterSpacing: 4, padding: "10px 36px", borderRadius: 26, border: "4px solid #FDE68A" }}>{text}</div>
);

// ---------------------------------------------------------------- 1 OFFICE: the blocked site
const S1Office: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), expr = t < T.frustrated ? "working" : "frustrated";
  return <AbsoluteFill>
    <SetView><Office t={t} look={ep.hero.look} expression={expr} time="" clock={false} /></SetView>
    <BlockedScreen k={prog(t, T.click - 0.7, T.click - 0.3)} text={ep.blockedScreen} t={t} loading={t < T.click + 0.12} />
    {t < T.click + 0.6 && <Cursor x={lerp(760, 560, prog(t, T.click - 0.6, T.click))} y={lerp(720, 560, prog(t, T.click - 0.6, T.click))} t={t} clicks={[T.click]} />}
    <SpeechBubble text={ep.lines.nehaBlocked} t={t} from={T.nehaBlocked[0]} to={T.nehaBlocked[1]} x={190} y={1500} w={700} variant="office" tail="up" tailAt={0.5} size={52} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 2 PULL BACK: out through the window to the building
const S2Pullback: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), p = ease(prog(t, T.pullback, T.pullbackEnd)), Z = lerp(9, 1, p);
  const cx = OFFICE_WIN.x + OFFICE_WIN.w / 2, cy = OFFICE_WIN.y + OFFICE_WIN.h / 2;
  const inner = <Office t={t} look={ep.hero.look} expression="frustrated" time="" clock={false} />;
  return <AbsoluteFill>
    <SetView><g transform={`translate(${cx} ${lerp(960, cy, 1 - (1 - p) * 0)}) scale(${Z}) translate(${-cx} ${-cy})`}>
      <BuildingExterior t={t} labels={ep.windows} windows={[{ sealed: 0 }, { sealed: 0 }, { sealed: 0 }]} name={ep.building} officeWindow={inner} /></g></SetView>
    <AbsoluteFill style={{ opacity: 1 - prog(t, T.pullback, T.pullback + 0.35) }}><SetView>{inner}</SetView></AbsoluteFill>
    <Caption text={ep.lines.exterior} k={Math.min(prog(t, T.exteriorLine[0], T.exteriorLine[0] + 0.4), 1 - prog(t, T.exteriorLine[1], T.exteriorLine[1] + 0.3))} y={140} size={54} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 3 + 4: outside (flashback, then now)
const S3S4Outside: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), flash = t < T.now, F = ep.folders;
  const src = [0, 1, 2, 1];
  const caught = T.folders.filter((f) => t >= f + T.folderFlight).length;
  const vals = ep.leakCounter.values, steps = [T.folders[0], T.folders[1] + T.folderFlight, T.folders[3] + T.folderFlight];
  const si = steps.filter((s) => t >= s).length - 1, value = si < 0 ? vals[0] : si === 0 ? vals[0] : Math.round(lerp(vals[si - 1], vals[si], prog(t, steps[si], steps[si] + 0.6)));
  const windows: WindowState[] = [0, 1, 2].map((i) => ({ sealed: flash ? 0 : prog(t, T.seals[i], T.seals[i] + T.sealSeconds) }));
  const expr = flash ? "giggling" : t < T.seals[0] + 0.5 ? "smug" : t < T.wallBang ? "shocked" : "angry";
  const sweep = !flash && t > T.emptyNet ? Math.sin(prog(t, T.emptyNet, T.emptyNet + 0.6) * Math.PI) : 0;
  const hoop: [number, number] = [HOOP[0] - sweep * 140, HOOP[1] - sweep * 60];
  const shake = flash ? 0 : shakeAt(t, T.wallBang, 10) + shakeAt(t, T.wallBang + 0.42, 10);
  return <AbsoluteFill>
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)`, filter: flash ? "sepia(0.85) saturate(0.55) contrast(1.05)" : undefined }}>
      <SetView><BuildingExterior t={t} labels={ep.windows} windows={windows} name={ep.building}>
        <OutsideBunty x={860} t={t} expression={expr} net={{ hoop, n: flash ? caught : 0, tilt: sweep * -30 }} />
        {flash && F.map((label, i) => <FlyingFolder key={i} from={winCentre(src[i])} to={[HOOP[0], HOOP[1] + 60]} p={prog(t, T.folders[i], T.folders[i] + T.folderFlight)} label={label} t={t} />)}
      </BuildingExterior></SetView>
      {flash && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(40,25,10,0.75) 100%)" }} />}
    </AbsoluteFill>
    <Label text={flash ? ep.lines.flashbackLabel : ep.lines.nowLabel} k={flash ? t - T.flashback : t - T.now} />
    {flash && <LeakCounter label={ep.leakCounter.label} value={value} k={t - T.folders[0] + 0.3} bump={si >= 0 ? t - steps[si] : 9} />}
    {flash ? <SpeechBubble text={ep.lines.buntyCatch} t={t} from={T.buntyCatch[0]} to={T.buntyCatch[1]} x={140} y={1600} w={900} variant="den" tail="up" tailAt={0.8} />
      : <SpeechBubble text={ep.lines.buntyAngry} t={t} from={T.buntyAngry[0]} to={T.buntyAngry[1]} x={140} y={1600} w={900} variant="den" tail="up" tailAt={0.8} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 5 INSIDE: MS Teams (cutaway + panel)
const People = (ep: Ep2) => [
  { name: ep.hero.name, shirt: ep.hero.look.outfit, skin: ep.hero.look.skin, hair: ep.hero.look.hair, fem: ep.hero.look.gender === "female" },
  { name: ep.teams.colleague, shirt: "#93C5FD", skin: "#B57A52", hair: "#1B1414" },
  { name: "Anita", shirt: "#FCD34D", skin: "#C98B62", hair: "#2B1B17", fem: true },
  { name: "Vikram", shirt: "#86EFAC", skin: "#A86E4C", hair: "#1B1414" },
];
const CUT_CROP: [number, number, number, number] = [0, 330, 1080, 1170];
const S5Teams: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), k = spring(t - T.teamsPanel, 9, 6.5), drag = prog(t, T.dragFile[0], T.dragFile[1]), call = t >= T.videoCall[0];
  const z = lerp(1.25, 1, ease(prog(t, T.cutaway, T.cutaway + 0.6)));
  return <AbsoluteFill style={{ background: COL.navy }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1170, transform: `scale(${z})`, transformOrigin: "50% 30%" }}>
      <SetView crop={CUT_CROP}><BuildingCutaway t={t} who={People(ep)} />
        <FileTransfer path={TUNNELS[0]} p={prog(t, T.transfer[0], T.transfer[1])} />
        {call && [0, 1].map((i) => { const [x, y] = DESKS[i], a = spring(t - T.videoCall[0] - i * 0.15, 12, 7);
          return <g key={i} transform={`translate(${x} ${y - 300}) scale(${a})`}><rect x={-130} y={-80} width={260} height={170} rx={16} fill="#111827" stroke={COL.cyan} strokeWidth={6} />
            <circle cx={0} cy={-6} r={44} fill={i ? "#B57A52" : ep.hero.look.skin} /><path d="M-44 -20 q44 -50 88 0 q-44 -20 -88 0z" fill={i ? "#1B1414" : ep.hero.look.hair} /><rect x={-60} y={44} width={120} height={40} rx={18} fill={i ? "#93C5FD" : ep.hero.look.outfit} />
            <circle cx={104} cy={-58} r={10} fill={COL.green} /></g>; })}
      </SetView>
    </div>
    <Caption text={ep.teams.label} k={prog(t, T.cutaway + 0.2, T.cutaway + 0.6)} y={30} size={52} />
    <AppPanel title={call ? `${ep.teams.title} · ${ep.teams.callTitle}` : ep.teams.title} icon="teams" x={50} y={1160} w={980} h={680} k={k}>
      {!call ? <>
        <div style={{ fontSize: 40, fontWeight: 700, color: COL.grey, marginBottom: 16 }}>{ep.teams.chatWith}</div>
        <ChatMsg text={ep.teams.messages[0]} k={t - T.teamsPanel - 0.3} />
        <ChatMsg me text={<FileChip name={ep.teams.file} sent={t > T.transfer[1]} />} k={t - T.dragFile[1]} />
        <ChatMsg me text={typed(ep.teams.messages[1], t, T.transfer[0], T.transfer[1])} k={t - T.transfer[0]} />
        {drag > 0 && drag < 1 && <div style={{ position: "absolute", left: lerp(-40, 360, ease(drag)), top: lerp(420, 260, ease(drag)), transform: "rotate(-4deg)" }}>
          <FileChip name={ep.teams.file} /><div style={{ position: "absolute", left: 120, top: 40 }}><Cursor x={0} y={0} t={t} /></div></div>}
      </> : <div style={{ display: "flex", gap: 24, height: "100%" }}>
        {[ep.hero.name, ep.teams.colleague].map((n, i) => <div key={n} style={{ flex: 1, background: "#1F2937", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", transform: `scale(${spring(t - T.videoCall[0] - i * 0.12, 12, 7)})` }}>
          <div style={{ width: 170, height: 170, borderRadius: 85, background: i ? "#B57A52" : ep.hero.look.skin, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80, fontWeight: 800 }}>{n[0]}</div>
          <div style={{ fontSize: 44, fontWeight: 700, marginTop: 24 }}>{n}</div>
          <div style={{ marginTop: 16, display: "flex", gap: 6 }}>{[0, 1, 2, 3, 4].map((b) => <span key={b} style={{ width: 10, height: 14 + Math.abs(Math.sin(t * 9 + b + i)) * 34, background: COL.green, borderRadius: 5 }} />)}</div></div>)}
      </div>}
    </AppPanel>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 6 Microsoft Copilot, then the dome
const S6Copilot: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), k = spring(t - T.copilot, 9, 6.5), wide = prog(t, T.dome - 0.15, T.dome + 0.2);
  const sent = t >= T.prompt[1] + 0.1, per = (T.summary[1] - T.summary[0]) / ep.copilot.summary.length;
  return <AbsoluteFill style={{ background: "linear-gradient(#EAF3FF, #FFF6EA)" }}>
    {wide < 1 && <AbsoluteFill style={{ opacity: 1 - wide }}>
      <AbsoluteFill style={{ filter: "blur(10px) brightness(0.85)" }}><SetView><Office t={t} look={ep.hero.look} expression="working" time="" clock={false} /></SetView></AbsoluteFill>
      <AppPanel title={ep.copilot.title} icon="copilot" x={50} y={320} w={980} h={860} k={k}>
        {sent && <ChatMsg me text={ep.copilot.prompt} k={t - T.prompt[1] - 0.1} />}
        {t >= T.summary[0] && <div style={{ background: "#F0F9FF", border: `3px solid ${COL.cyan}`, borderRadius: 24, padding: "20px 28px", marginTop: 10 }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: COL.ink, marginBottom: 10 }}>Summary</div>
          {ep.copilot.summary.map((b, i) => { const a = T.summary[0] + i * per; if (t < a) return null;
            return <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start", fontSize: 42, lineHeight: 1.35, color: COL.ink, marginBottom: 8 }}>
              <span style={{ width: 18, height: 18, borderRadius: 9, background: COL.cyan, marginTop: 20, flexShrink: 0 }} />{typed(b, t, a, a + per * 0.9)}</div>; })}
        </div>}
        <div style={{ position: "absolute", left: 28, right: 28, bottom: 28, border: "3px solid #CBD5E1", borderRadius: 22, padding: "18px 24px", fontSize: 42, color: sent ? COL.grey : COL.ink, display: "flex", justifyContent: "space-between" }}>
          <span>{sent ? "Ask anything…" : typed(ep.copilot.prompt, t, T.prompt[0], T.prompt[1])}<span style={{ color: COL.cyan }}>|</span></span>
          <span style={{ width: 56, height: 56, borderRadius: 28, background: COL.cyan, display: "inline-block" }} /></div>
      </AppPanel>
      <PiP x={30} y={1430} d={300} border={COL.cyan} k={spring(t - T.copilot - 0.3, 11, 7)}><SetView crop={FACE}><Office t={t} look={ep.hero.look} expression="working" time="" clock={false} /></SetView></PiP>
    </AbsoluteFill>}
    {wide > 0 && <AbsoluteFill style={{ opacity: wide }}>
      <SetView><BuildingExterior t={t} labels={ep.windows} windows={[{ sealed: 1 }, { sealed: 1 }, { sealed: 1 }]} name={ep.building} dome={prog(t, T.dome, T.dome + 1.3)} /></SetView>
      <Caption text={ep.copilot.small} k={prog(t, T.dome + 0.6, T.dome + 1.0)} y={1640} size={46} bg="rgba(34,211,238,0.92)" color={COL.navy} />
    </AbsoluteFill>}
    <Caption text={ep.copilot.label} k={prog(t, T.copilot + 0.2, T.copilot + 0.6)} y={110} size={56} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 7 + 8: the gate, the peek, the blind, the slump
const sealedAll: WindowState[] = [{ sealed: 1 }, { sealed: 1 }, { sealed: 1 }];
const S7Gate: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), x = lerp(1080, 770, ease(prog(t, T.walk[0], T.walk[1]))), bob = t < T.walk[1] ? -Math.abs(Math.sin(t * 9)) * 14 : 0, sh = shakeAt(t, T.denied, 16);
  return <AbsoluteFill style={{ transform: `translate(${sh}px, 0)` }}>
    <SetView><BuildingExterior t={t} labels={ep.windows} windows={sealedAll} name={ep.building} denied={t - T.denied}>
      <g transform={`translate(0 ${bob})`}><OutsideBunty x={x} t={t} expression={t < T.denied ? "smug" : "shocked"} /></g></BuildingExterior></SetView>
    <AccessDenied s={t - T.denied} text={ep.accessDenied} />
  </AbsoluteFill>;
};
const PeekOffice: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), rise = ease(prog(t, T.peek, T.peek + 0.5)), blind = prog(t, T.blind[0], T.blind[1]);
  const expr = t < T.realising ? "working" : t < T.blind[0] ? "realising" : "smiling";
  const peeker = <g transform={`translate(75 ${lerp(880, 630, rise)})`}><Bunty expression="peeking" t={t} /></g>;
  return <AbsoluteFill>
    <SetView><Office t={t} look={ep.hero.look} expression={expr} time="" clock={false} night inWindow={peeker} />
      <WindowBlind x={80} y={260} w={390} h={600} p={blind} /></SetView>
    <SpeechBubble text={ep.lines.nehaRealise} t={t} from={T.nehaRealise[0]} to={T.nehaRealise[1]} out={T.blind[0] - 0.1} x={110} y={1480} w={860} variant="office" tail="up" tailAt={0.5} size={46} />
    <AppPanel title={ep.teams.title} icon="teams" x={140} y={1330} w={800} h={500} k={spring(t - T.backToTeams, 10, 7)}>
      <div style={{ fontSize: 40, fontWeight: 700, color: COL.grey, marginBottom: 16 }}>{ep.teams.chatWith}</div>
      <ChatMsg me text={<FileChip name={ep.teams.file} sent />} /></AppPanel>
  </AbsoluteFill>;
};
const S8Defeated: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2();
  return <AbsoluteFill>
    <SetView><BuildingExterior t={t} labels={ep.windows} windows={sealedAll} name={ep.building}>
      <OutsideBunty x={850} t={t} expression="defeated" />
      {/* the empty net on the ground and an empty, crumpled chips packet */}
      <g transform="translate(560 1420) rotate(70)"><ellipse cx={0} cy={0} rx={82} ry={22} fill="none" stroke="#CA8A04" strokeWidth={8} /><path d="M-80 0 Q0 120 80 0" fill="none" stroke="#E2E8F0" strokeWidth={3} /></g>
      <g transform="translate(1000 1390) rotate(-24)"><path d="M-30 -36 L30 -40 L22 34 L-26 30 L-18 0Z" fill="#F97316" /><path d="M-30 -36 L30 -40 L28 -28 L-28 -24Z" fill="#FDE047" /></g>
    </BuildingExterior></SetView>
    <SpeechBubble text={ep.lines.buntyDefeated} t={t} from={T.buntyDefeated[0]} to={T.buntyDefeated[1]} x={90} y={1600} w={900} variant="den" tail="up" tailAt={0.85} size={44} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- sound
const SFX2 = {
  click: "click.wav", errorBlip: "error-blip.wav", whoosh: "whoosh.wav", float: "magical-float.wav", net: "net-swoosh.wav", tick: "counter-tick.wav", brick: "brick-thud.wav",
  dust: "dust-puff.wav", bang: "wall-bang.wav", hum: "tunnel-hum.wav", fileSwoosh: "file-swoosh.wav", typing: "keyboard-typing.wav", shield: "shield-hum.wav",
  denied: "access-denied-buzz.wav", blind: "blind-roll.wav", trombone: "sad-trombone.wav", sting: "logo-sting.wav", pop: "pop.wav",
} as const;
const cues2 = (ep: Ep2, T: C2["T"]) => {
  const c: { at: number; f: string; v: number }[] = [], add = (at: number, k: keyof typeof SFX2, v = 0.5) => c.push({ at, f: SFX2[k], v });
  add(T.click, "click", 0.6); add(T.click + 0.15, "errorBlip", 0.5); add(T.nehaBlocked[0], "pop", 0.35);
  add(T.pullback, "whoosh", 0.55);
  T.folders.forEach((f) => { add(f, "float", 0.45); add(f + T.folderFlight - 0.2, "net", 0.45); });
  const steps = [T.folders[1] + T.folderFlight, T.folders[3] + T.folderFlight];
  steps.forEach((s) => { for (let i = 0; i < 6; i++) add(s + i * 0.09, "tick", 0.35); });
  add(T.buntyCatch[0], "pop", 0.3);
  T.seals.forEach((s) => { for (let i = 0; i < 10; i++) add(s + (i / 10) * 0.8 * T.sealSeconds + 0.2 * T.sealSeconds, "brick", 0.32); add(s + T.sealSeconds, "dust", 0.45); });
  add(T.emptyNet, "net", 0.4); add(T.wallBang, "bang", 0.65); add(T.buntyAngry[0], "pop", 0.3);
  add(T.cutaway, "whoosh", 0.4); add(T.cutaway + 0.3, "hum", 0.3); add(T.cutaway + 2.2, "hum", 0.25); add(T.dragFile[0], "click", 0.5); add(T.transfer[0], "fileSwoosh", 0.55); add(T.transfer[0] + 0.1, "typing", 0.35);
  add(T.videoCall[0], "pop", 0.45);
  add(T.copilot, "whoosh", 0.35); add(T.prompt[0], "typing", 0.45); add(T.summary[0], "typing", 0.3); add(T.dome, "shield", 0.6);
  add(T.denied, "denied", 0.6); add(T.peek, "pop", 0.3); add(T.nehaRealise[0], "pop", 0.3); add(T.blind[0], "blind", 0.6); add(T.backToTeams, "pop", 0.3);
  add(T.defeated + 0.3, "trombone", 0.55); add(T.endCard + 0.1, "sting", 0.55);
  return c;
};

// ---------------------------------------------------------------- the composition
export const EpisodeTwo: React.FC<Ep2Props> = ({ episode, audioSeconds }) => {
  const T = scaleTimings2(audioSeconds), t = useCurrentFrame() / FPS;
  const scenes: [number, number, React.FC<{ t: number }>][] = [
    [0, T.pullback, S1Office], [T.pullback, T.flashback, S2Pullback], [T.flashback, T.cutaway, S3S4Outside], [T.cutaway, T.copilot, S5Teams],
    [T.copilot, T.gate, S6Copilot], [T.gate, T.peek, S7Gate], [T.peek, T.defeated, PeekOffice], [T.defeated, T.endCard, S8Defeated],
    [T.endCard, 1e9, ({ t: tt }) => <EndCardView t={tt} start={T.endCard} lines={episode.endCard.lines} email={episode.endCard.email} teaser={episode.endCard.teaser} linesAt={T.endLines} emailAt={T.endEmail} buntyAt={T.endBunty} />],
  ];
  return <Ctx2.Provider value={{ ep: episode, T }}>
    <AbsoluteFill style={{ background: "#000" }}>
      {scenes.map(([a, b, S], i) => t >= a && t < b ? <AbsoluteFill key={i} style={{ opacity: i === 0 || i === 1 ? 1 : ease(prog(t, a, a + 0.3)) }}><S t={t} /></AbsoluteFill> : null)}
      <Watermark text={episode.watermark} />
      <Audio src={staticFile(episode.audio)} />
      {cues2(episode, T).map((c, i) => <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={FPS * 3} layout="none"><Audio src={staticFile(`sfx/${c.f}`)} volume={c.v} /></Sequence>)}
    </AbsoluteFill>
  </Ctx2.Provider>;
};
export { clamp };
