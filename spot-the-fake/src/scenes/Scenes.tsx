// The ten scenes of a "Spot the Fake" episode. Each takes the episode clock `t` (seconds) and reads its words
// from the episode JSON and its times from src/timings.ts (scaled to the episode's audio).
import React from "react";
import { AbsoluteFill } from "remotion";
import { COL, FONT, clamp, ease, easeOut, lerp, prog, rand, spring, typed, useEpisode } from "../theme";
import { Office, Den, SetView, Monitors, LAPTOP, MONITOR } from "../sets/Sets";
import { Hero } from "../characters/Hero";
import { Bunty, type BuntyExpression } from "../characters/Bunty";
import {
  SpeechBubble, SplitScreen, FlyingEmail, InboxPing, EmailCard, Cursor, CursorIcon, Countdown, FreezeFrame, VHSOverlay, PiP, ComposeBox, Toast, Caption, Envelope, along, type CardMarks,
} from "../components/ui";

const HALF_OFF = 270;                                   // a set's x shown at the left edge of a half
const officeHalfX = (x: number) => x - HALF_OFF;          // set x -> screen x (left half)
const denHalfX = (x: number) => 540 + x - HALF_OFF;       // set x -> screen x (right half)
const FACE_CROP: [number, number, number, number] = [320, 790, 440, 440];   // a character's face, for PiP frames

// ---------------------------------------------------------------- 1 COLD OPEN + 2 THE ATTACK (one split-screen set)
export const ColdOpenAndAttack: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), A = ep.emails[0], B = ep.emails[1];
  const heroExpr = t < T.pingA ? "sleepy" : "neutral";
  const buntyExpr: BuntyExpression = t >= T.buntyTyping[0] && t < T.enterSlam + 0.1 ? "typing" : t >= T.enterSlam + 0.1 && t < T.flyingEmail[1] ? "excited" : "smug";
  const slam = t - T.enterSlam, jolt = slam > 0 && slam < 0.3 ? Math.sin(slam * 60) * 10 * (1 - slam / 0.3) : 0;
  const land = prog(t, T.flyingEmail[1] - 0.05, T.flyingEmail[1] + 0.6);
  return <AbsoluteFill>
    <SplitScreen t={t}
      left={<SetView crop="half"><Office t={t} look={ep.hero.look} expression={heroExpr} time={ep.time} laptopGlow={land > 0 && land < 1 ? Math.sin(land * Math.PI) : 0} /></SetView>}
      right={<div style={{ width: "100%", height: "100%", transform: `translateY(${jolt}px)` }}><SetView crop="half"><Den t={t} expression={buntyExpr} /></SetView></div>} />
    {/* knuckle-crack sparkle on the cold open */}
    <Caption text={ep.lines.coldOpen} k={Math.min(prog(t, T.coldOpenLine, T.coldOpenLine + 0.5), 1 - prog(t, T.attack - 0.3, T.attack))} y={1520} size={52} />
    <SpeechBubble text={ep.lines.buntyAttack} t={t} from={T.attackBubble[0]} to={T.attackBubble[1]} out={T.flyingEmail[1] + 0.3} x={566} y={600} w={490} variant="den" tail="down" tailAt={0.55} />
    <FlyingEmail t={t} from={T.flyingEmail[0]} to={T.flyingEmail[1]} a={[denHalfX(MONITOR.x), MONITOR.y]} b={[officeHalfX(LAPTOP.x), LAPTOP.y - 40]} />
    <InboxPing t={t} at={T.pingA} badge={A.badge} sender={A.from.replace(/\s*<.*$/, "")} subject={A.subject} x={22} y={600} w={496} />
    <InboxPing t={t} at={T.pingB} badge={B.badge} sender={B.from.replace(/\s*<.*$/, "")} subject={B.subject} x={22} y={790} w={496} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 3 THE TEMPTATION (also the frozen picture under 4)
export const Temptation: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), [A, B] = ep.emails;
  const p = prog(t, T.cursorDrift[0], T.cursorDrift[1]), [cx, cy] = along([[260, 760], [160, 420], [120, 170], [70, 75]], p * 0.98);
  const k = spring(t - T.temptation, 9, 6);
  return <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(10px) brightness(0.8)" }}><SetView><Office t={t} look={ep.hero.look} expression="neutral" time={ep.time} /></SetView></AbsoluteFill>
    <div style={{ position: "absolute", left: 18, top: 380, transform: `translateY(${(1 - k) * 300}px)`, opacity: clamp(k * 2) }}>
      <EmailCard email={A} width={514} scale={0.95} buttonSlot={<div style={{ position: "absolute", left: "50%", top: "50%" }}><Cursor x={cx} y={cy} t={t} /></div>} />
    </div>
    <div style={{ position: "absolute", left: 548, top: 380, transform: `translateY(${(1 - spring(t - T.temptation - 0.12, 9, 6)) * 300}px)` }}>
      <EmailCard email={B} width={514} scale={0.95} />
    </div>
    <PiP x={790} y={40} d={260} k={spring(t - T.temptation - 0.3, 11, 7)}><SetView crop={FACE_CROP}><Den t={t * 1.6} expression="excited" /></SetView></PiP>
    <SpeechBubble text={ep.lines.buntyTempt} t={t} from={T.temptBubble[0]} to={T.temptBubble[1]} x={40} y={70} w={700} variant="den" tail="right" tailAt={0.5} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 4 FREEZE
export const Freeze: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode();
  return <AbsoluteFill>
    <FreezeFrame t={t} at={T.freeze} slam={T.ruko}><Temptation t={T.freeze} /></FreezeFrame>
    <Countdown t={t} from={T.countdown[0]} to={T.countdown[1]} text={ep.lines.countdown} y={880} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 5 NIGHTMARE (six fast cuts)
const Browser: React.FC<{ t: number; t0: number; L: number }> = ({ t, t0, L }) => {
  const { ep } = useEpisode(), dots = Math.floor(prog(t, t0 + 0.15 * L, t0 + 0.85 * L) * 12);
  return <AbsoluteFill style={{ background: "#E5E7EB", fontFamily: FONT }}>
    <div style={{ margin: "300px 50px 0", background: "#fff", borderRadius: 30, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
      <div style={{ background: "#F1F5F9", padding: "22px 26px", display: "flex", gap: 14, alignItems: "center" }}>
        {["#EF4444", "#F59E0B", "#22C55E"].map((c) => <span key={c} style={{ width: 24, height: 24, borderRadius: 12, background: c }} />)}
        <span style={{ flex: 1, marginLeft: 10, background: "#fff", borderRadius: 20, padding: "10px 20px", fontSize: 34, color: COL.red, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Not secure · {ep.nightmare.loginUrl}</span>
      </div>
      <div style={{ padding: "60px 60px 70px", textAlign: "center" }}>
        <div style={{ fontSize: 76, fontWeight: 800, color: "#14878C" }}>MANKIND</div>
        <div style={{ fontSize: 46, fontWeight: 700, color: COL.ink, margin: "10px 0 50px" }}>{ep.nightmare.loginTitle}</div>
        <div style={{ textAlign: "left", fontSize: 40, color: COL.grey, fontWeight: 600 }}>Email</div>
        <div style={{ textAlign: "left", fontSize: 42, border: "3px solid #CBD5E1", borderRadius: 16, padding: "18px 22px", margin: "10px 0 30px", color: COL.ink }}>{ep.nightmare.username}</div>
        <div style={{ textAlign: "left", fontSize: 40, color: COL.grey, fontWeight: 600 }}>Password</div>
        <div style={{ textAlign: "left", fontSize: 60, letterSpacing: 8, border: `3px solid ${COL.cyan}`, borderRadius: 16, padding: "6px 22px", margin: "10px 0 40px", color: COL.ink, height: 90 }}>{"•".repeat(dots)}<span style={{ color: COL.cyan }}>|</span></div>
        <div style={{ background: "#2563EB", color: "#fff", fontSize: 46, fontWeight: 800, padding: "22px", borderRadius: 18 }}>Sign in</div>
      </div>
    </div>
  </AbsoluteFill>;
};
const Outbox: React.FC<{ t: number; t0: number; L: number }> = ({ t, t0, L }) => {
  const { ep } = useEpisode(), u = (t - t0) / L;
  return <AbsoluteFill style={{ background: "#F8FAFC", fontFamily: FONT }}>
    <div style={{ margin: "280px 40px 0", background: "#fff", borderRadius: 28, boxShadow: "0 20px 50px rgba(0,0,0,0.2)", overflow: "hidden" }}>
      <div style={{ background: COL.ink, color: "#fff", fontSize: 50, fontWeight: 800, padding: "26px 34px" }}>Outbox · sending {Math.floor(u * 240) + 12}</div>
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ padding: "22px 34px", borderBottom: "2px solid #E5E7EB", fontSize: 40, display: "flex", justifyContent: "space-between", transform: `translateY(${-((u * 900) % 130)}px)` }}>
        <span style={{ fontWeight: 700 }}>To: {ep.nightmare.outboxTo}</span><span style={{ color: COL.red, fontWeight: 700 }}>Sending…</span></div>)}
    </div>
    {Array.from({ length: 18 }, (_, i) => { const q = ((u * 2.2 + rand(i)) % 1); return <div key={i} style={{ position: "absolute", left: lerp(200 + rand(i + 9) * 500, 1250, q), top: lerp(700 + rand(i + 3) * 900, 200 + rand(i + 5) * 600, q), transform: `rotate(${-20 + q * 30}deg)` }}><Envelope size={110} flap={COL.red} /></div>; })}
  </AbsoluteFill>;
};
const Folders: React.FC<{ t: number; t0: number; L: number }> = ({ t, t0, L }) => {
  const { ep } = useEpisode(), u = (t - t0) / L;
  return <AbsoluteFill style={{ background: "linear-gradient(#EAF3FF, #FFF6EA)", fontFamily: FONT }}>
    {/* laptop, front view */}
    <div style={{ position: "absolute", left: 140, top: 1060, width: 800, height: 500, background: "#1F2937", borderRadius: 30, border: "16px solid #94A3B8" }}>
      <div style={{ position: "absolute", inset: 20, background: "#7F1D1D", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 54, fontWeight: 800 }}>UPLOADING…</div></div>
    <div style={{ position: "absolute", left: 60, top: 1560, width: 960, height: 50, background: "#94A3B8", borderRadius: "0 0 30px 30px" }} />
    {ep.nightmare.folders.flatMap((f, i) => [0, 1].map((j) => { const q = ((u * 1.6 + i * 0.22 + j * 0.5) % 1), x = lerp(540, 120 + i * 330 + j * 60, q), y = lerp(1200, 160 + j * 200, easeOut(q));
      return <div key={`${i}${j}`} style={{ position: "absolute", left: x - 140, top: y, width: 280, textAlign: "center", transform: `rotate(${(i - 1) * 14 * q}deg) scale(${0.5 + q * 0.7})`, opacity: 1 - q * 0.3 }}>
        <svg width={200} height={160} viewBox="0 0 50 40"><path d="M2 8 h16 l4 4 h26 v26 h-46z" fill="#FBBF24" stroke="#B45309" strokeWidth={1.5} /></svg>
        <div style={{ fontSize: 42, fontWeight: 800, color: COL.ink, background: "#fff", borderRadius: 14, padding: "4px 10px" }}>{f}</div></div>; }))}
  </AbsoluteFill>;
};
const BossCall: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const { ep } = useEpisode(), ring = Math.sin((t - t0) * 30) * 4;
  return <AbsoluteFill>
    <SetView crop={[200, 700, 680, 1209]}><Office t={t} look={ep.hero.look} expression="horrified" time={ep.time} /></SetView>
    <div style={{ position: "absolute", left: 600, top: 980, width: 400, height: 760, background: "#0F172A", borderRadius: 60, border: "14px solid #334155", transform: `rotate(${-8 + ring}deg)`, boxShadow: `0 0 60px ${COL.red}`, fontFamily: FONT, textAlign: "center", color: "#fff" }}>
      <div style={{ marginTop: 130, width: 170, height: 170, borderRadius: 85, background: "#475569", marginLeft: "auto", marginRight: "auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, fontWeight: 800 }}>B</div>
      <div style={{ fontSize: 46, fontWeight: 800, marginTop: 40 }}>{ep.nightmare.phone}</div>
      <div style={{ display: "flex", justifyContent: "space-around", marginTop: 150 }}><span style={{ width: 110, height: 110, borderRadius: 55, background: COL.red }} /><span style={{ width: 110, height: 110, borderRadius: 55, background: COL.green }} /></div>
    </div>
  </AbsoluteFill>;
};
export const NightmareContent: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), [a, b] = T.montage, L = (b - a) / 6, i = clamp(Math.floor((t - a) / L), 0, 5), t0 = a + i * L, u = t - t0;
  const shake = [Math.sin(t * 47) * 8, Math.cos(t * 39) * 6];
  const cut = (() => {
    switch (i) {
      case 0: { const click = t0 + 0.35 * L, flash = t > click ? Math.max(0, 1 - (t - click) / (0.5 * L)) : 0;
        return <AbsoluteFill style={{ background: "#E5E7EB" }}>
          <div style={{ position: "absolute", left: 60, top: 360, transform: "scale(1.0)" }}><EmailCard email={ep.emails[0]} width={960} scale={1.1}
            buttonSlot={<div style={{ position: "absolute", left: "50%", top: "50%" }}><Cursor x={lerp(80, 0, prog(t, t0, click))} y={lerp(70, 0, prog(t, t0, click))} t={t} clicks={[click]} ripple={COL.red} /></div>} /></div>
          <AbsoluteFill style={{ background: COL.red, opacity: flash * 0.75 }} /></AbsoluteFill>; }
      case 1: return <Browser t={t} t0={t0} L={L} />;
      case 2: return <AbsoluteFill><SetView><Den t={t} expression="dancing" /></SetView>
        <SpeechBubble text={ep.lines.buntyNightmare} t={t} from={t0} to={t0 + 0.01} full x={110} y={420} w={860} variant="den" tail="down" size={70} /></AbsoluteFill>;
      case 3: return <Outbox t={t} t0={t0} L={L} />;
      case 4: return <Folders t={t} t0={t0} L={L} />;
      default: return <BossCall t={t} t0={t0} />;
    }
  })();
  const glitch = u < 0.12 ? 1 - u / 0.12 : 0;
  return <AbsoluteFill style={{ transform: `translate(${shake[0]}px, ${shake[1]}px) scale(1.03)` }}>
    <AbsoluteFill style={{ filter: glitch > 0 ? `url(#glitch) hue-rotate(${glitch * 90}deg)` : undefined }}>{cut}</AbsoluteFill>
    <AbsoluteFill style={{ background: COL.red, mixBlendMode: "multiply", opacity: 0.35 }} />
    {glitch > 0 && [0, 1, 2, 3].map((k) => <div key={k} style={{ position: "absolute", left: 0, top: rand(i * 10 + k) * 1800, width: 1080, height: 30 + rand(k + i) * 80, background: k % 2 ? COL.cyan : COL.red, opacity: 0.45 * glitch, transform: `translateX(${(rand(k * 3 + i) - 0.5) * 200}px)` }} />)}
  </AbsoluteFill>;
};
export const Nightmare: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode();
  return <AbsoluteFill>
    <NightmareContent t={t} />
    <Caption text={ep.lines.nightmareCaption} k={prog(t, T.nightmare, T.nightmare + 0.3)} y={110} size={60} bg="rgba(127,29,29,0.92)" />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 6 REWIND
export const Rewind: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), p = prog(t, T.rewind, T.rewindSnap), on = 1 - prog(t, T.rewindSnap, T.rewindSnap + 0.05);
  const rt = lerp(T.montage[1] - 0.01, T.temptation + 0.5, ease(p));
  return <AbsoluteFill>
    {on > 0 ? <AbsoluteFill style={{ filter: "url(#rgbsplit) saturate(1.4) contrast(1.1)", transform: `skewX(${Math.sin(t * 50) * 2}deg)` }}>{rt > T.montage[0] ? <NightmareContent t={rt} /> : <Temptation t={rt} />}</AbsoluteFill>
      : <AbsoluteFill><SetView><Office t={t} look={ep.hero.look} expression="neutral" time={ep.time} /></SetView>
        <Caption text={ep.lines.rewind} k={prog(t, T.rewindText, T.rewindText + 0.3)} y={1520} size={62} /></AbsoluteFill>}
    <VHSOverlay t={t} on={on} />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 7 SPOTTING THE CLUES
export const Clues: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), A = ep.emails.find((e) => e.fake) ?? ep.emails[0];
  const active = clamp(Math.floor((t - T.clueTimes[0]) / T.clueSeconds), -1, ep.clues.length - 1);
  const marks: CardMarks = {};
  ep.clues.forEach((c, ci) => {
    const s = t - T.clueTimes[ci]; if (s < 0) return; const own = ci === active;
    c.fields.forEach((f, fi) => {
      if (f === "button") { marks.button = { match: [], m: { n: ci + 1, p: s, label: own ? c.label : undefined, labelSide: "below", labelAlign: "left" } }; return; }
      marks[f] = { match: c.match, m: { n: ci + 1, p: s, label: own && fi === 0 ? c.label : undefined, labelSide: f === "greeting" ? "below" : "above", labelAlign: "left", magnify: own && c.magnify ? c.magnify : undefined } };
    });
  });
  // clue 3: the cursor glides onto the button and rests; the tooltip reveals the real link
  const hi = ep.clues.findIndex((c) => c.hover), hs = hi >= 0 ? t - T.clueTimes[hi] : -1;
  const cp = prog(hs, T.clue3Hover[0], T.clue3Hover[1]), [cx, cy] = along([[420, 420], [260, 160], [20, 10]], cp);
  const hover = hs >= 0 && hi === active ? spring(hs - T.clue3Hover[1], 12, 7) : 0;
  const clue = active >= 0 ? ep.clues[active] : null, cs = active >= 0 ? t - T.clueTimes[active] : 0;
  const k = spring(t - T.clues, 9, 6);
  return <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(12px) brightness(0.75)" }}><SetView><Office t={t} look={ep.hero.look} expression="focused" time={ep.time} /></SetView></AbsoluteFill>
    <div style={{ position: "absolute", left: 50, top: 330, transform: `scale(${lerp(0.9, 1, k)})`, opacity: clamp(k * 2), transformOrigin: "50% 0" }}>
      <EmailCard email={A} width={980} scale={1.05} marks={marks} hover={hover}
        buttonSlot={hs >= 0 && hi === active ? <div style={{ position: "absolute", left: "50%", top: "50%" }}><Cursor x={cx} y={cy} t={t} /></div> : null} />
    </div>
    <PiP x={30} y={1560} d={300} border={COL.cyan} k={spring(t - T.clues - 0.2, 11, 7)}><SetView crop={FACE_CROP}><Office t={t} look={ep.hero.look} expression="focused" time={ep.time} lean={1} /></SetView></PiP>
    <div style={{ position: "absolute", left: 350, top: 1660, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "#fff", textShadow: "0 3px 10px rgba(0,0,0,0.5)" }}>{ep.hero.name} spots it…</div>
    <PiP x={800} y={30} d={250} k={spring(t - T.clues - 0.35, 11, 7)}><SetView crop={FACE_CROP}><Den t={t} expression={clue?.expression ?? "smug"} /></SetView></PiP>
    {clue && clue.bunty && <SpeechBubble key={active} text={clue.bunty} t={t} from={T.clueTimes[active] + 0.35} to={T.clueTimes[active] + 1.3} out={T.clueTimes[active] + T.clueSeconds - 0.25} x={40} y={60} w={720} variant="den" tail="right" />}
    {/* clue counter */}
    {active >= 0 && <div style={{ position: "absolute", left: 40, top: cs < 0.3 ? 250 : 250, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff", background: COL.red, borderRadius: 26, padding: "6px 22px", opacity: clue?.bunty ? 0 : 1 }}>Clue {active + 1}/{ep.clues.length}</div>}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 8 REPORT (+ Bunty's den) and 9 CHAI
export const Report: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), A = ep.emails.find((e) => e.fake) ?? ep.emails[0];
  if (t >= T.den) {
    const s = t - T.blocked, th = t - T.throwHeadphones;
    return <AbsoluteFill>
      <AbsoluteFill style={{ transform: s > 0 && s < 0.5 ? `translate(${Math.sin(s * 70) * 12}px, 0)` : undefined }}><SetView><Den t={t} expression="furious" blocked={s > 0 ? s : 0} headphonesOn={th < 0} /></SetView></AbsoluteFill>
      {th > 0 && <div style={{ position: "absolute", left: lerp(540, 1250, th / 1.2), top: 1060 - 900 * th + 900 * th * th, transform: `rotate(${th * 720}deg)` }}>
        <svg width={220} height={170} viewBox="0 0 110 85"><path d="M15 60 Q15 8 55 8 Q95 8 95 60" stroke="#0F172A" strokeWidth={10} fill="none" /><rect x={2} y={48} width={26} height={34} rx={9} fill="#0F172A" stroke={COL.neon} strokeWidth={3} /><rect x={82} y={48} width={26} height={34} rx={9} fill="#0F172A" stroke={COL.neon} strokeWidth={3} /></svg></div>}
      {th > 0 && Array.from({ length: 24 }, (_, i) => { const a = -Math.PI / 2 + (rand(i) - 0.5) * 2.4, v = 900 + rand(i + 30) * 700, q = Math.min(th, 1.6);
        return <div key={i} style={{ position: "absolute", left: 640 + Math.cos(a) * v * q, top: 1300 + Math.sin(a) * v * q + 700 * q * q, width: 34, height: 26, borderRadius: "40% 60% 50% 40%", background: i % 3 ? "#FBBF24" : "#F97316", transform: `rotate(${i * 40 + q * 400}deg)` }} />; })}
      <SpeechBubble text={ep.lines.buntyFinal} t={t} from={T.buntyFinal[0]} to={T.buntyFinal[1]} x={70} y={1500} w={940} variant="den" tail="up" tailAt={0.5} size={46} />
    </AbsoluteFill>;
  }
  const fp = prog(t, T.report, T.forwardClick), [fx, fy] = along([[260, 520], [140, 200], [10, 10]], fp);
  const compose = spring(t - T.composeOpen, 10, 7), sent = ease(prog(t, T.sendClick + 0.1, T.sendClick + 0.45));
  const [sx, sy] = along([[-200, -300], [0, 0]], prog(t, T.typeTo[1], T.sendClick));
  return <AbsoluteFill>
    <AbsoluteFill style={{ filter: "blur(12px) brightness(0.8)" }}><SetView><Office t={t} look={ep.hero.look} expression="smirk" time={ep.time} /></SetView></AbsoluteFill>
    <div style={{ position: "absolute", left: 50, top: 300 }}>
      <EmailCard email={A} width={980} scale={0.95} toolbar forwardSlot={t < T.composeOpen + 0.1 ? <div style={{ position: "absolute", left: "50%", top: "50%" }}><Cursor x={fx} y={fy} t={t} clicks={[T.forwardClick]} /></div> : null} />
    </div>
    <ComposeBox k={compose} to={typed(ep.report.to, t, T.typeTo[0], T.typeTo[1])} subject={A.subject} sent={sent}
      sendSlot={t >= T.typeTo[1] && sent < 0.2 ? <div style={{ position: "absolute", left: "50%", top: "50%" }}><Cursor x={sx} y={sy} t={t} clicks={[T.sendClick]} ripple={COL.green} /></div> : null} />
    <Toast t={t} at={T.toast} text={ep.report.toast} />
    <PiP x={30} y={1560} d={300} border={COL.green} k={1}><SetView crop={FACE_CROP}><Office t={t} look={ep.hero.look} expression="smirk" time={ep.time} /></SetView></PiP>
  </AbsoluteFill>;
};
export const Chai: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode(), u = prog(t, T.sip, T.endCard), sip = Math.sin(clamp(u * 1.25) * Math.PI);
  return <AbsoluteFill><SetView><Office t={t} look={ep.hero.look} expression="satisfied" time={ep.time} sip={sip} /></SetView></AbsoluteFill>;
};

// ---------------------------------------------------------------- 10 END CARD (shared by every episode)
/** lines: the smaller lines above the address (any number); email: the largest line; times in seconds */
export const EndCardView: React.FC<{ t: number; start: number; lines: string[]; email: string; teaser: string; linesAt: number; emailAt: number; buntyAt: number; lineTimes?: number[] }> =
  ({ t, start, lines, email, teaser, linesAt, emailAt, buntyAt, lineTimes }) => {
  const s = t - start, k = spring(s, 8, 5.5);
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #12305A 0%, ${COL.navy} 62%)`, fontFamily: FONT, color: "#fff", alignItems: "center" }}>
    {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: rand(i) * 1080, top: ((rand(i + 50) * 1920 - t * (30 + rand(i + 9) * 40)) % 1920 + 1920) % 1920, width: 6, height: 6, borderRadius: 3, background: i % 2 ? COL.cyan : COL.neon, opacity: 0.35 }} />)}
    <div style={{ marginTop: lines.length > 1 ? 220 : 300, transform: `scale(${k})` }}>
      <svg width={360} height={420} viewBox="0 0 120 140" style={{ filter: `drop-shadow(0 0 ${30 + 10 * Math.sin(t * 3)}px ${COL.cyan})` }}>
        <path d="M60 6 L110 24 L110 64 Q110 112 60 134 Q10 112 10 64 L10 24Z" fill={COL.cyan} /><path d="M60 18 L98 32 L98 64 Q98 102 60 120 Q22 102 22 64 L22 32Z" fill={COL.navy} />
        <path d="M40 68 L55 83 L82 52" fill="none" stroke={COL.cyan} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
    {lines.map((l, i) => { const a = clamp((t - (lineTimes?.[i] ?? linesAt + i * 0.5)) * 3);
      return <div key={i} style={{ width: 960, textAlign: "center", fontWeight: 700, fontSize: 56, lineHeight: 1.3, marginTop: i ? 26 : 50, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>{l}</div>; })}
    <div style={{ width: 1040, textAlign: "center", fontWeight: 800, fontSize: 62, color: COL.cyan, whiteSpace: "nowrap", marginTop: 50, transform: `scale(${spring(t - emailAt, 10, 6)})`, textShadow: `0 0 24px ${COL.cyan}88` }}>{email}</div>
    {/* grumpy Bunty peeking from the corner */}
    <div style={{ position: "absolute", right: -40, bottom: lerp(-420, -150, ease(prog(t, buntyAt, buntyAt + 0.6))), width: 420, height: 546, transform: "rotate(-14deg)" }}>
      <svg viewBox="0 0 400 520" width={420} height={546}><g opacity={0.95}><Bunty expression="grumpy" t={t} /></g></svg></div>
    <div style={{ position: "absolute", left: 50, bottom: 110, width: 640, fontWeight: 600, fontSize: 42, lineHeight: 1.3, color: "#CBD5E1", opacity: clamp((t - buntyAt - 0.4) * 3) }}>{teaser}</div>
  </AbsoluteFill>;
};
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode();
  return <EndCardView t={t} start={T.endCard} lines={[ep.endCard.line1]} email={ep.endCard.email} teaser={ep.endCard.teaser} linesAt={T.endLine1} emailAt={T.endEmail} buntyAt={T.endBunty} />;
};

export { Hero, Monitors, CursorIcon };
