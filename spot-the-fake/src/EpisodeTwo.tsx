// EPISODE 2 — "Bunty Gate ke Bahar" (v2). Composition "BuntyEp2GateKeBahar".
// v2: timed to the voice-over's own speech chunks, and staged as one clear shot per beat — a moving camera,
// big characters, and never more than one line of text on screen (bubbles for characters, a fixed caption band
// below the faces for narration).
// Content: src/episodes/ep2.json · timings: src/timings-ep2.ts · parts: components/ep2kit.tsx + the Ep1 kit.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { COL, FONT, clamp, ease, lerp, prog, spring, typed } from "./theme";
import { FPS, scaleTimings2 } from "./timings-ep2";
import { Hero, type HeroExpression, type HeroLook } from "./characters/Hero";
import { Bunty } from "./characters/Bunty";
import { Office, SetView } from "./sets/Sets";
import { SpeechBubble, Watermark, Cursor } from "./components/ui";
import { EndCardView } from "./scenes/Scenes";
import {
  BuildingExterior, OutsideBunty, FlyingFolder, LeakCounter, WindowBlind, AppPanel, ChatMsg, FileChip, AccessDenied,
  WINDOWS, WIN, winCentre, OFFICE_WIN, type WindowState,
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

// ---------------------------------------------------------------- camera
type Cam3 = { cx: number; cy: number; z: number };
type Key = Cam3 & { at: number; d?: number };   // reach (cx, cy, z) at `at`, moving for `d` seconds before
const camAt = (t: number, keys: Key[]): Cam3 => {
  let c: Cam3 = { cx: keys[0].cx, cy: keys[0].cy, z: keys[0].z };
  for (const k of keys.slice(1)) { const q = ease(prog(t, k.at - (k.d ?? 0.6), k.at)); if (q <= 0) break; c = { cx: lerp(c.cx, k.cx, q), cy: lerp(c.cy, k.cy, q), z: lerp(c.z, k.z, q) }; }
  return c;
};
/** the point (cx, cy) of the set is shown at the centre of the frame, magnified z times */
const Cam: React.FC<{ c: Cam3; children: React.ReactNode }> = ({ c, children }) =>
  <g transform={`translate(540 960) scale(${c.z}) translate(${-c.cx} ${-c.cy})`}>{children}</g>;
const shakeAt = (t: number, at: number, amp = 14) => { const s = t - at; return s > 0 && s < 0.5 ? Math.sin(s * 70) * amp * (1 - s / 0.5) : 0; };

// ---------------------------------------------------------------- the two text treatments
/** narration: one line in a fixed band below the faces */
const Band: React.FC<{ text: string; t: number; at: number; until: number; accent?: string }> = ({ text, t, at, until, accent = COL.cyan }) => {
  const a = Math.min(prog(t, at - 0.05, at + 0.25), 1 - prog(t, until - 0.25, until)); if (a <= 0 || !text) return null;
  return <div style={{ position: "absolute", left: 50, top: 1590, width: 980, display: "flex", justifyContent: "center", zIndex: 70, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
    <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 58, lineHeight: 1.2, color: "#fff", textAlign: "center", background: "rgba(11,20,38,0.9)", padding: "22px 38px", borderRadius: 30, borderBottom: `8px solid ${accent}` }}>{text}</span>
  </div>;
};
/** chapter label: lands big in the middle, then tucks into the top-left corner (PEHLE… / AB…) */
const Chapter: React.FC<{ text: string; t: number; at: number; color: string }> = ({ text, t, at, color }) => {
  const s = t - at; if (s <= 0) return null; const big = 1 - ease(prog(s, 0.6, 1.1));
  return <div style={{ position: "absolute", left: lerp(60, 250, big), top: lerp(100, 860, big), zIndex: 75, transform: `scale(${spring(s, 11, 6.5) * lerp(1, 2.2, big)})`, transformOrigin: "0 0",
    fontFamily: FONT, fontWeight: 800, fontSize: 64, letterSpacing: 6, color, textShadow: "0 4px 18px rgba(0,0,0,0.7)" }}>{text}</div>;
};

// ---------------------------------------------------------------- A · HOOK — the blocked screen slams in on frame 0
const ShotHook: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), s = t - T.hookSlam, k = s < 0.16 ? lerp(1.6, 1, (s / 0.16) ** 2) : 1 + 0.04 * Math.exp(-(s - 0.16) * 9) * Math.sin((s - 0.16) * 40);
  const sh = shakeAt(t, 0.16, 12), c = camAt(t, [{ at: 0, cx: 540, cy: 980, z: 1.55 }, { at: T.pullback, cx: 540, cy: 1000, z: 1.4, d: T.pullback }]);
  return <AbsoluteFill style={{ transform: `translate(${sh}px, ${sh * 0.5}px)` }}>
    <SetView><Cam c={c}><Office t={t} look={ep.hero.look} expression="frustrated" time="" clock={false} /></Cam></SetView>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, transparent 50%, rgba(11,20,38,0.45) 100%)" }} />
    <div style={{ position: "absolute", left: 140, top: 120, width: 800, transform: `scale(${k})`, transformOrigin: "50% 40%", zIndex: 40 }}>
      <div style={{ background: "#1F2937", borderRadius: 30, padding: 18, boxShadow: `0 0 0 6px ${COL.red}, 0 24px 60px rgba(0,0,0,0.45)` }}>
        <div style={{ height: 420, background: COL.navy, borderRadius: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <svg width={190} height={220} viewBox="-50 -55 100 115" style={{ filter: `drop-shadow(0 0 24px ${COL.cyan})` }}><path d="M0 -50 L42 -34 L42 0 Q42 38 0 56 Q-42 38 -42 0 L-42 -34Z" fill={COL.cyan} />
            <path d="M0 -38 L31 -26 L31 0 Q31 28 0 42 Q-31 28 -31 0 L-31 -26Z" fill={COL.navy} /><path d="M-14 -14 l28 28 m0 -28 l-28 28" stroke={COL.red} strokeWidth={8} strokeLinecap="round" /></svg>
          <div style={{ marginTop: 26, fontFamily: FONT, fontSize: 60, fontWeight: 800, color: "#fff" }}>{ep.blockedScreen}</div>
        </div>
      </div>
    </div>
    <SpeechBubble text={ep.lines.nehaBlocked} t={t} from={T.nehaBlocked[0]} to={T.nehaBlocked[1]} x={190} y={1440} w={700} variant="office" tail="up" tailAt={0.5} size={60} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- B · PULL BACK out of Neha's window to the building
const ShotPullback: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), p = ease(prog(t, T.pullback, T.pullbackEnd));
  const wx = OFFICE_WIN.x + OFFICE_WIN.w / 2, wy = OFFICE_WIN.y + OFFICE_WIN.h / 2;
  const c: Cam3 = { cx: lerp(wx, 540, p), cy: lerp(wy, 1010, p), z: lerp(9, 1.08, p) };
  const inner = <Office t={t} look={ep.hero.look} expression="frustrated" time="" clock={false} />;
  const [q, go] = ep.lines.exterior.split(/(?<=\?)\s+/);
  return <AbsoluteFill>
    <SetView><Cam c={c}><BuildingExterior t={t} labels={ep.windows} windows={[{ sealed: 0 }, { sealed: 0 }, { sealed: 0 }]} name={ep.building} officeWindow={inner} /></Cam></SetView>
    <AbsoluteFill style={{ opacity: 1 - prog(t, T.pullback, T.pullback + 0.3) }}><SetView><Cam c={{ cx: 540, cy: 1000, z: 1.4 }}>{inner}</Cam></SetView></AbsoluteFill>
    <Band text={q} t={t} at={T.exteriorQ} until={T.exteriorGo - 0.1} />
    <Band text={go ?? ""} t={t} at={T.exteriorGo} until={T.flashback} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- C + D · OUTSIDE: PEHLE… then AB…
const HOOP: [number, number] = [650, 1140];
const ShotOutside: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), flash = t < T.now;
  const src = [0, 1, 2, 1];
  const caught = T.folders.filter((f) => t >= f + T.folderFlight).length;
  const vals = ep.leakCounter.values, steps = [T.folders[0], T.folders[1] + T.folderFlight, T.folders[3] + T.folderFlight];
  const si = steps.filter((s) => t >= s).length - 1, value = si <= 0 ? vals[0] : Math.round(lerp(vals[si - 1], vals[si], prog(t, steps[si], steps[si] + 0.6)));
  const windows: WindowState[] = [0, 1, 2].map((i) => ({ sealed: flash ? 0 : prog(t, T.seals[i], T.seals[i] + T.sealSeconds) }));
  const expr = flash ? "giggling" : t < T.seals[0] + 0.6 ? "smug" : t < T.wallBang ? "shocked" : "angry";
  const sweep = !flash && t > T.emptyNet ? Math.sin(prog(t, T.emptyNet, T.emptyNet + 0.6) * Math.PI) : 0;
  const hoop: [number, number] = [HOOP[0] - sweep * 140, HOOP[1] - sweep * 60];
  const FACE = { cx: 830, cy: 1240 };
  const win = (i: number) => ({ cx: WINDOWS[i].x + WIN.w / 2, cy: WINDOWS[i].y + 150 });
  const keys: Key[] = flash
    ? [{ at: 0, cx: 560, cy: 985, z: 1.08 }, { at: T.folders[0] + 0.2, cx: 590, cy: 975, z: 1.14, d: 1.8 }, { at: T.buntyCloseUp + 0.1, ...FACE, z: 2.1, d: 0.5 }]
    : [{ at: 0, cx: 540, cy: 1000, z: 1.1 }, ...T.seals.map((s, i) => ({ at: s, ...win(i), z: 2.3, d: 0.55 })),
       { at: T.wideSealed, cx: 560, cy: 1020, z: 1.12, d: 0.6 }, { at: T.wallBang - 0.1, ...FACE, z: 2.1, d: 0.45 }];
  const c = camAt(t, keys), shake = flash ? 0 : shakeAt(t, T.wallBang, 12) + shakeAt(t, T.wallBang + 0.42, 12);
  return <AbsoluteFill>
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px)`, filter: flash ? "sepia(0.85) saturate(0.55) contrast(1.05)" : undefined }}>
      <SetView><Cam c={c}><BuildingExterior t={t} labels={ep.windows} windows={windows} name={ep.building}>
        <OutsideBunty x={860} t={t} expression={expr} net={{ hoop, n: flash ? caught : 0, tilt: sweep * -30 }} />
        {flash && ep.folders.map((label, i) => <FlyingFolder key={i} from={winCentre(src[i])} to={[HOOP[0], HOOP[1] + 60]} p={prog(t, T.folders[i], T.folders[i] + T.folderFlight)} label={label} t={t} />)}
      </BuildingExterior></Cam></SetView>
      {flash && <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(40,25,10,0.75) 100%)" }} />}
    </AbsoluteFill>
    {flash ? <Chapter text={ep.lines.flashbackLabel} t={t} at={T.flashbackLabel} color="#FDE68A" /> : <Chapter text={ep.lines.nowLabel} t={t} at={T.nowLabel} color={COL.cyan} />}
    {flash && t < T.buntyCloseUp && <LeakCounter label={ep.leakCounter.label} value={value} k={t - T.folders[0] + 0.3} bump={si >= 0 ? t - steps[si] : 9} />}
    {flash ? <SpeechBubble text={ep.lines.buntyCatch} t={t} from={T.buntyCatch[0]} to={T.buntyCatch[1]} x={110} y={1420} w={860} variant="den" tail="up" tailAt={0.6} size={50} />
      : <SpeechBubble text={ep.lines.buntyAngry} t={t} from={T.buntyAngry[0]} to={T.buntyAngry[1]} x={110} y={1420} w={860} variant="den" tail="up" tailAt={0.6} size={50} />}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- E · MS TEAMS (two desks, one tunnel)
const COLLEAGUE: HeroLook = { gender: "male", skin: "#B57A52", hair: "#1B1414", outfit: "#93C5FD", outfitAccent: "#60A5FA", hairStyle: "short" };
const TUN: [number, number][] = Array.from({ length: 21 }, (_, i) => { const q = i / 20; return [lerp(400, 680, q), 1250 - Math.sin(q * Math.PI) * 300]; });
const alongTun = (q: number): [number, number] => { const f = clamp(q) * 20, i = Math.min(19, Math.floor(f)), r = f - i; return [lerp(TUN[i][0], TUN[i + 1][0], r), lerp(TUN[i][1], TUN[i + 1][1], r)]; };
const ShotTeams: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), k = spring(t - T.teams - 0.1, 9, 6.5), call = t >= T.videoCall[0], tp = prog(t, T.transfer[0], T.transfer[1]);
  const glow = t > T.transfer[1] && t < T.transfer[1] + 0.8 ? 1 - prog(t, T.transfer[1], T.transfer[1] + 0.8) : 0;
  const desks: [number, HeroLook, HeroExpression, string][] = [[290, ep.hero.look, "working", ep.hero.name], [790, COLLEAGUE, t > T.transfer[1] ? "smiling" : "working", ep.teams.colleague]];
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 70%, #12305A, ${COL.navy} 70%)` }}>
    <SetView><g>
      <polyline points={TUN.map((p) => p.join(",")).join(" ")} fill="none" stroke={COL.cyan} strokeWidth={40} opacity={0.15} strokeLinecap="round" />
      <polyline points={TUN.map((p) => p.join(",")).join(" ")} fill="none" stroke={COL.cyan} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${COL.cyan})` }} />
      {[0, 1, 2, 3].map((i) => { const [x, y] = alongTun((t * 0.6 + i / 4) % 1); return <circle key={i} cx={x} cy={y} r={10} fill="#fff" style={{ filter: `drop-shadow(0 0 10px ${COL.cyan})` }} />; })}
      {tp > 0 && tp < 1 && <g>{Array.from({ length: 8 }, (_, i) => { const [x, y] = alongTun(Math.max(0, ease(tp) - i * 0.03)); return <circle key={i} cx={x} cy={y} r={16 - i * 1.5} fill={i % 2 ? "#fff" : COL.cyan} opacity={1 - i / 8} />; })}
        {(() => { const [x, y] = alongTun(ease(tp)); return <g transform={`translate(${x - 34} ${y - 44})`}><path d="M0 0 h48 l20 20 v68 h-68z" fill="#fff" stroke={COL.ink} strokeWidth={5} /><rect x={10} y={44} width={48} height={10} fill={COL.green} /><rect x={10} y={62} width={36} height={10} fill={COL.green} /></g>; })()}</g>}
      {desks.map(([x, look, ex, name], i) =>
        <g key={i}><g transform={`translate(${x - 170} 880) scale(0.85)`}><Hero look={look} expression={ex} t={t + i} arms="desk" /></g>
          <rect x={x - 230} y={1290} width={460} height={34} rx={10} fill="#C9A57A" /><rect x={x - 210} y={1324} width={420} height={200} fill="#A47F55" />
          <rect x={x + (i ? -170 : 70)} y={1200} width={100} height={90} rx={10} fill="#1F2937" stroke={i && glow ? COL.cyan : "#334155"} strokeWidth={i && glow ? 8 : 4} />
          <text x={x} y={1430} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill="#fff">{name}</text></g>)}
    </g></SetView>
    <AppPanel title={call ? `${ep.teams.title} · ${ep.teams.callTitle}` : ep.teams.title} icon="teams" x={90} y={110} w={900} h={560} k={k}>
      {!call ? <>
        <ChatMsg text={ep.teams.messages[0]} k={t - T.teams - 0.4} />
        <ChatMsg me text={<FileChip name={ep.teams.file} sent={t > T.transfer[1]} />} k={t - T.dragFile[1]} />
        {t < T.dragFile[1] && t > T.dragFile[0] - 0.3 && <div style={{ position: "absolute", left: lerp(40, 330, ease(prog(t, T.dragFile[0], T.dragFile[1]))), top: 330 }}>
          <FileChip name={ep.teams.file} /><div style={{ position: "absolute", left: 140, top: 44 }}><Cursor x={0} y={0} t={t} /></div></div>}
      </> : <div style={{ display: "flex", gap: 24, height: "100%" }}>
        {[[ep.hero.name, ep.hero.look.skin], [ep.teams.colleague, COLLEAGUE.skin]].map(([n, skin], i) => <div key={n} style={{ flex: 1, background: "#1F2937", borderRadius: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#fff", transform: `scale(${spring(t - T.videoCall[0] - i * 0.12, 12, 7)})` }}>
          <div style={{ width: 150, height: 150, borderRadius: 75, background: skin, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontFamily: FONT, fontWeight: 800 }}>{n[0]}</div>
          <div style={{ fontSize: 44, fontFamily: FONT, fontWeight: 700, marginTop: 16 }}>{n}</div>
          <div style={{ marginTop: 12, display: "flex", gap: 6 }}>{[0, 1, 2, 3, 4].map((b) => <span key={b} style={{ width: 10, height: 12 + Math.abs(Math.sin(t * 9 + b + i)) * 30, background: COL.green, borderRadius: 5 }} />)}</div></div>)}
      </div>}
    </AppPanel>
    <Band text={ep.teams.label} t={t} at={T.teamsLabel} until={T.copilot} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- F · MICROSOFT COPILOT, then the dome
const sealedAll: WindowState[] = [{ sealed: 1 }, { sealed: 1 }, { sealed: 1 }];
const ShotCopilot: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), k = spring(t - T.copilot - 0.1, 9, 6.5), wide = prog(t, T.dome - 0.1, T.dome + 0.25);
  const sent = t >= T.prompt[1] + 0.1, per = (T.summary[1] - T.summary[0]) / ep.copilot.summary.length;
  return <AbsoluteFill style={{ background: COL.navy }}>
    {wide < 1 && <AbsoluteFill style={{ opacity: 1 - wide }}>
      <SetView><Cam c={{ cx: 540, cy: 820, z: 1.1 }}><Office t={t} look={ep.hero.look} expression="working" time="" clock={false} /></Cam></SetView>
      <AppPanel title={ep.copilot.title} icon="copilot" x={70} y={110} w={940} h={720} k={k}>
        {sent && <ChatMsg me text={ep.copilot.prompt} k={t - T.prompt[1] - 0.1} />}
        {t >= T.summary[0] && <div style={{ background: "#F0F9FF", border: `3px solid ${COL.cyan}`, borderRadius: 24, padding: "18px 26px" }}>
          {ep.copilot.summary.map((b, i) => { const a = T.summary[0] + i * per; if (t < a) return null;
            return <div key={i} style={{ display: "flex", gap: 16, alignItems: "flex-start", fontSize: 44, lineHeight: 1.35, color: COL.ink, fontWeight: 600 }}>
              <span style={{ width: 18, height: 18, borderRadius: 9, background: COL.cyan, marginTop: 22, flexShrink: 0 }} />{typed(b, t, a, a + per * 0.9)}</div>; })}
        </div>}
        {!sent && <div style={{ position: "absolute", left: 28, right: 28, bottom: 28, border: `3px solid ${COL.cyan}`, borderRadius: 22, padding: "18px 24px", fontSize: 44, color: COL.ink, fontWeight: 600 }}>
          {typed(ep.copilot.prompt, t, T.prompt[0], T.prompt[1])}<span style={{ color: COL.cyan }}>|</span></div>}
      </AppPanel>
      <Band text={ep.copilot.label} t={t} at={T.copilotLabel} until={T.dome} />
    </AbsoluteFill>}
    {wide > 0 && <AbsoluteFill style={{ opacity: wide }}>
      <SetView><Cam c={camAt(t, [{ at: 0, cx: 540, cy: 960, z: 1.0 }, { at: T.dome + 2.2, cx: 540, cy: 980, z: 0.94, d: 2.2 }])}>
        <BuildingExterior t={t} labels={ep.windows} windows={sealedAll} name={ep.building} dome={prog(t, T.dome, T.dome + 1.2)} /></Cam></SetView>
      <Band text={ep.copilot.small} t={t} at={T.domeLabel} until={T.gate} />
    </AbsoluteFill>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- G · THE GATE
const ShotGate: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), x = lerp(1100, 790, ease(prog(t, T.walk[0], T.walk[1]))), bob = t < T.walk[1] ? -Math.abs(Math.sin(t * 9)) * 14 : 0, sh = shakeAt(t, T.denied, 16);
  const c = camAt(t, [{ at: 0, cx: 640, cy: 1230, z: 1.5 }, { at: T.denied + 0.2, cx: 620, cy: 1240, z: 1.62, d: 0.3 }]);
  return <AbsoluteFill style={{ transform: `translate(${sh}px, 0)` }}>
    <SetView><Cam c={c}><BuildingExterior t={t} labels={ep.windows} windows={sealedAll} name={ep.building} denied={t - T.denied}>
      <g transform={`translate(0 ${bob})`}><OutsideBunty x={x} t={t} expression={t < T.denied ? "smug" : "shocked"} /></g></BuildingExterior></Cam></SetView>
    <AccessDenied s={t - T.denied} text={ep.accessDenied} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- H + I · THE PEEK, THE BLIND, THE SLUMP
const ShotPeek: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), rise = ease(prog(t, T.peek + 0.1, T.peek + 0.6)), blind = prog(t, T.blind[0], T.blind[1]);
  const expr = t < T.realising ? "working" : t < T.blind[0] ? "realising" : "smiling";
  const c = camAt(t, [{ at: 0, cx: 420, cy: 900, z: 1.25 }, { at: T.realising + 0.5, cx: 470, cy: 960, z: 1.12, d: 0.6 }]);
  const peeker = <g transform={`translate(75 ${lerp(880, 630, rise)})`}><Bunty expression="peeking" t={t} /></g>;
  return <AbsoluteFill>
    <SetView><Cam c={c}><Office t={t} look={ep.hero.look} expression={expr} time="" clock={false} night inWindow={peeker} />
      <WindowBlind x={80} y={260} w={390} h={600} p={blind} /></Cam></SetView>
    <SpeechBubble text={ep.lines.nehaRealise} t={t} from={T.nehaRealise[0]} to={T.nehaRealise[1]} out={T.blind[0] - 0.05} x={110} y={1470} w={860} variant="office" tail="up" tailAt={0.55} size={50} />
  </AbsoluteFill>;
};
const ShotSlump: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = use2(), c = camAt(t, [{ at: 0, cx: 780, cy: 1250, z: 1.9 }, { at: T.endCard, cx: 760, cy: 1240, z: 1.75, d: 2 }]);
  return <AbsoluteFill>
    <SetView><Cam c={c}><BuildingExterior t={t} labels={ep.windows} windows={sealedAll} name={ep.building}>
      <OutsideBunty x={850} t={t} expression="defeated" />
      <g transform="translate(600 1430) rotate(70)"><ellipse cx={0} cy={0} rx={82} ry={22} fill="none" stroke="#CA8A04" strokeWidth={8} /><path d="M-80 0 Q0 120 80 0" fill="none" stroke="#E2E8F0" strokeWidth={3} /></g>
      <g transform="translate(1000 1395) rotate(-24)"><path d="M-30 -36 L30 -40 L22 34 L-26 30 L-18 0Z" fill="#F97316" /><path d="M-30 -36 L30 -40 L28 -28 L-28 -24Z" fill="#FDE047" /></g>
    </BuildingExterior></Cam></SetView>
    <Band text={ep.endCard.lines[0]} t={t} at={T.tagline} until={T.endCard + 0.3} accent={COL.green} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- sound
const SFX2 = {
  click: "click.wav", errorBlip: "error-blip.wav", whoosh: "whoosh.wav", float: "magical-float.wav", net: "net-swoosh.wav", tick: "counter-tick.wav", brick: "brick-thud.wav",
  dust: "dust-puff.wav", bang: "wall-bang.wav", hum: "tunnel-hum.wav", fileSwoosh: "file-swoosh.wav", typing: "keyboard-typing.wav", shield: "shield-hum.wav",
  denied: "access-denied-buzz.wav", blind: "blind-roll.wav", trombone: "sad-trombone.wav", sting: "logo-sting.wav", pop: "pop.wav", freeze: "freeze-hit.wav",
} as const;
const cues2 = (T: C2["T"]) => {
  const c: { at: number; f: string; v: number }[] = [], add = (at: number, k: keyof typeof SFX2, v = 0.5) => c.push({ at, f: SFX2[k], v });
  add(0.0, "errorBlip", 0.55); add(0.12, "freeze", 0.35);
  add(T.pullback, "whoosh", 0.5); add(T.flashback, "whoosh", 0.3);
  T.folders.forEach((f) => { add(f, "float", 0.4); add(f + T.folderFlight - 0.2, "net", 0.4); });
  [T.folders[1] + T.folderFlight, T.folders[3] + T.folderFlight].forEach((s) => { for (let i = 0; i < 6; i++) add(s + i * 0.09, "tick", 0.3); });
  add(T.now, "whoosh", 0.3);
  T.seals.forEach((s) => { for (let i = 0; i < 10; i++) add(s + 0.2 * T.sealSeconds + (i / 10) * 0.8 * T.sealSeconds, "brick", 0.3); add(s + T.sealSeconds, "dust", 0.4); });
  add(T.emptyNet, "net", 0.4); add(T.wallBang, "bang", 0.6);
  add(T.teams, "whoosh", 0.35); add(T.teams + 0.3, "hum", 0.25); add(T.dragFile[0], "click", 0.45); add(T.transfer[0], "fileSwoosh", 0.5); add(T.videoCall[0], "pop", 0.4);
  add(T.copilot, "whoosh", 0.3); add(T.prompt[0], "typing", 0.35); add(T.summary[0], "typing", 0.25); add(T.dome, "shield", 0.55);
  add(T.gate, "whoosh", 0.25); add(T.denied, "denied", 0.55);
  add(T.peek, "pop", 0.3); add(T.blind[0], "blind", 0.55); add(T.defeated + 0.2, "trombone", 0.45); add(T.endCard + 0.05, "sting", 0.5);
  return c;
};

// ---------------------------------------------------------------- the composition
export const EpisodeTwo: React.FC<Ep2Props> = ({ episode, audioSeconds }) => {
  const T = scaleTimings2(audioSeconds), t = useCurrentFrame() / FPS;
  const End: React.FC<{ t: number }> = ({ t: tt }) => <EndCardView t={tt} start={T.endCard} lines={episode.endCard.lines} lineTimes={[T.endLines, T.endLine2]} email={episode.endCard.email} teaser={episode.endCard.teaser} linesAt={T.endLines} emailAt={T.endEmail} buntyAt={T.endBunty} />;
  const shots: [number, number, React.FC<{ t: number }>, number][] = [   // [from, to, shot, cross-fade-in seconds]
    [0, T.pullback, ShotHook, 0], [T.pullback, T.flashback, ShotPullback, 0], [T.flashback, T.teams, ShotOutside, 0.35], [T.teams, T.copilot, ShotTeams, 0.3],
    [T.copilot, T.gate, ShotCopilot, 0.3], [T.gate, T.peek, ShotGate, 0.3], [T.peek, T.defeated, ShotPeek, 0.2], [T.defeated, T.endCard, ShotSlump, 0.15], [T.endCard, 1e9, End, 0.35],
  ];
  return <Ctx2.Provider value={{ ep: episode, T }}>
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map(([a, b, S, x], i) => {
        const nx = shots[i + 1]?.[3] ?? 0;               // stay on screen while the next shot fades in over it
        if (t < a || t >= b + nx) return null;
        return <AbsoluteFill key={i} style={{ opacity: x ? ease(prog(t, a, a + x)) : 1, zIndex: i }}><S t={t} /></AbsoluteFill>;
      })}
      <Watermark text={episode.watermark} />
      <Audio src={staticFile(episode.audio)} />
      {cues2(T).map((c, i) => <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={FPS * 3} layout="none"><Audio src={staticFile(`sfx/${c.f}`)} volume={c.v} /></Sequence>)}
    </AbsoluteFill>
  </Ctx2.Provider>;
};
