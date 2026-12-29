// S2 MR 1's visit, S5 contrast, S6 lesson, S7 payoff, Roots Mankind end frame.
import React from "react";
import { AbsoluteFill, Img, staticFile, interpolate } from "remotion";
import {
  Camera, Layer, Svg, Grade, Vignette, LightLeak, Bokeh, Bubble, Thought, Kinetic, Sparkles,
  ramp, lin, keys, mix, spring01, popScale, typingNow, FONT, Easing,
} from "./kit";
import { Person, MR1, DOC1, blinkAt, flap, handPos } from "./people";
import { Cabin1Back, Cabin1Mid, Cabin1Desk, Cabin1Front, WallClock } from "./sets";
import { S4, Polaroids, type SceneProps } from "./scenes-a";

// ── S2: MR 1's visit, cool and transactional ──────────────────────────
const D1 = { x: 430, y: 1905, s: 1.06 }, M1 = { x: 830, y: 2010, s: 1.08 };
export const S2: React.FC<SceneProps> = ({ t, T, X, quiet }) => {
  const a = T.scenes.s2, e = T.scenes.s3, b = T.beats.s2, B = b.b;
  const talkM = [0, 2].some((i) => typingNow(t, B[i][0] + 0.15, B[i][1]));
  const talkD = [1, 3].some((i) => typingNow(t, B[i][0] + 0.15, B[i][1]));
  // MR 1 walks in, stands, then leaves
  const inK = lin(t, a - 0.2, a + 1.0), outK = lin(t, b.leave, b.leave + 1.3);
  const mx = mix(1250, M1.x, Easing.out(Easing.quad)(inK)) + Easing.in(Easing.quad)(outK) * 520;
  const walking = inK < 1 || outK > 0;
  const swipe = ramp(t, b.cards - 0.15, b.cards + 0.1) * (1 - ramp(t, b.cards + 0.9, b.cards + 1.2));
  const mArmR: [number, number] = swipe > 0 ? [mix(12, 48, swipe), mix(105, 55, swipe)] : talkM ? [14 + Math.sin(t * 4) * 3, 100 + Math.sin(t * 3) * 6] : [12, 105];
  const mPose = { t: t + 0.7, blink: blinkAt(t, 1), tilt: 1, turn: outK > 0 ? 0.7 : -0.35, lookX: outK > 0 ? 1 : -1, mouth: flap(t, talkM), smile: 0.25, armR: mArmR, walk: walking ? t * 7.2 : undefined, walkAmt: walking ? 1 : 0 };
  // dentist keeps writing; one short glance up when he answers the first time
  const glance = ramp(t, B[1][0] - 0.1, B[1][0] + 0.2) * (1 - ramp(t, B[1][0] + 0.7, B[1][0] + 1.0));
  const dPose = { t, blink: blinkAt(t, 4), tilt: mix(7, 1, glance), turn: mix(-0.05, 0.25, glance), lookX: mix(0, 1, glance), lookY: mix(1.3, 0, glance), mouth: flap(t, talkD), smile: 0, brow: -0.2,
    armR: [16 + Math.sin(t * 9) * 3, 104 + Math.sin(t * 13) * 7] as [number, number], armL: [10, 112] as [number, number] };
  const ringO = mix(0.6, 0.06, ramp(t, a + 1.0, b.leave)) * ramp(t, a + 0.4, a + 0.9);
  // wall clock: ticking, then fast-forward
  const ff = ramp(t, b.clockFast, b.clockFast + 2.6, Easing.inOut(Easing.quad));
  const minutes = 605 + (t - a) * 0.6 + ff * 140;
  const clockGlow = Math.sin(Math.PI * lin(t, b.clockFast - 0.2, b.clockFast + 2.8));
  const z = keys(t, [[a - 0.3, 1.0], [e, 1.07]]) + clockGlow * 0.03;
  const hM = handPos(1, mArmR), tab = { x: mx + (hM.x - 30) * M1.s, y: M1.y + (hM.y - 70) * M1.s };
  return (
    <AbsoluteFill style={{ background: "#9fadbb" }}>
      <Grade k={0}>
        <Camera cam={{ x: 0, y: 0, z }} t={t} seed="s2" drift={0.35}>
          <Layer depth={0.35} blur={2.5}><Cabin1Back t={t} /></Layer>
          <Layer depth={0.35}><WallClock x={950} y={300} r={68} minutes={minutes} glow={clockGlow} /></Layer>
          <Layer depth={0.6} blur={1.5}><Cabin1Mid t={t} /></Layer>
          <Layer depth={0.9}>
            <Svg>
              <ellipse cx={D1.x} cy={1060} rx={250} ry={340} fill="none" stroke="#e3f1ff" strokeWidth={6} strokeDasharray="22 16" strokeDashoffset={-t * 30} opacity={ringO} style={{ filter: "drop-shadow(0 0 10px rgba(200,230,255,0.9))" }} />
              <Person look={DOC1} pose={dPose} x={D1.x} y={D1.y} s={D1.s} hideLegs />
            </Svg>
          </Layer>
          <Layer depth={0.95}><Svg><Person look={MR1} pose={mPose} x={mx} y={M1.y} s={M1.s} /></Svg></Layer>
          <Layer depth={1}><Cabin1Desk t={t} /></Layer>
          <Layer depth={1.3} blur={10}><Cabin1Front t={t} /></Layer>
        </Camera>
        <LightLeak t={t} o={0.18} hue="cool" seed="s2lk" />
      </Grade>
      {!quiet && <>
        {/* product cards fly out of the tablet and swipe past */}
        {[0, 1].map((i) => {
          const st = b.cards + i * 0.45, k = lin(t, st, st + 0.85);
          if (k <= 0 || k >= 1) return null;
          const ek = Easing.inOut(Easing.cubic)(k);
          const x = mix(tab.x - 190, -520, ek), y = mix(tab.y - 120, 620 + i * 160, ek) - Math.sin(Math.PI * ek) * 160;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: y, width: 400, height: 210, borderRadius: 26, transform: `perspective(900px) rotateY(${mix(-35, 25, ek)}deg) rotate(${mix(-4, -10, ek)}deg) scale(${mix(0.4, 1.05, Math.min(1, k * 3))})`,
              background: "linear-gradient(135deg, rgba(255,255,255,0.78), rgba(220,235,250,0.45))", border: "2px solid rgba(255,255,255,0.9)", boxShadow: "0 20px 40px rgba(20,40,70,0.3)", fontFamily: FONT, padding: "28px 30px", boxSizing: "border-box" }}>
              <div style={{ width: 70, height: 30, borderRadius: 15, background: i ? "linear-gradient(90deg,#2a7bbf 50%,#e7eef5 50%)" : "linear-gradient(90deg,#c0392b 50%,#f3d9d5 50%)", marginBottom: 18 }} />
              <div style={{ fontSize: 46, fontWeight: 800, color: "#1d2c40", whiteSpace: "nowrap" }}>{i ? "Dentaforce DT" : "Moxiforce CV"}</div>
            </div>
          );
        })}
        {/* agenda stamp */}
        <Stamp t={t} a={b.stamp} b={b.cards + 1.3} text={X.s2.stamp} />
        {X.s2.bubbles.map((txt: string, i: number) => {
          const mr = i % 2 === 0;
          return <Bubble key={i} t={t} a={B[i][0]} typeEnd={B[i][1]} b={B[i][2]} text={txt} who={mr ? X.who.mr1 : X.who.doc} tone="cool"
            x={mr ? 270 : 40} y={mr ? 380 : 430} w={mr ? 770 : 600} tail={{ x: mr ? 560 : 390, side: "bottom" }} size={44} out={0.18} />;
        })}
      </>}
      {/* the dentist tries to recall MR 1: a blurred silhouette and a "?" that fade away */}
      <Thought t={t} a={b.recall} b={e + 0.8} x={110} y={330} w={520} h={330} tailTo={[D1.x - 10, 800]} tone="cool">
        <div style={{ position: "relative", width: 300, height: 260, opacity: 1 - lin(t, b.recall + 0.9, b.recall + 2.6) }}>
          <svg width={300} height={260} style={{ position: "absolute", inset: 0, filter: `blur(${4 + lin(t, b.recall, b.recall + 2.4) * 8}px)` }}>
            <circle cx={150} cy={80} r={46} fill="#8d99a6" /><path d="M70,250 C70,170 105,135 150,135 C195,135 230,170 230,250 Z" fill="#8d99a6" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 800, fontSize: 150, color: "#51697f", transform: `scale(${0.9 + 0.08 * Math.sin(t * 5)})`, opacity: 0.9 }}>?</div>
        </div>
      </Thought>
      <Vignette o={0.4} color="10,20,35" />
    </AbsoluteFill>
  );
};
const Stamp: React.FC<{ t: number; a: number; b: number; text: string }> = ({ t, a, b, text }) => {
  if (t < a || t > b) return null;
  const k = lin(t, a, a + 0.18), s = k < 1 ? mix(1.7, 1, Easing.in(Easing.quad)(k)) : 1 + 0.03 * Math.exp(-(t - a - 0.18) * 10) * Math.sin((t - a) * 60);
  const o = Math.min(lin(t, a, a + 0.08), 1 - lin(t, b - 0.25, b));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `rotate(-5deg) scale(${s})`, border: "8px solid #c0392b", borderRadius: 20, padding: "18px 34px", fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#c0392b", background: "rgba(255,248,246,0.92)", letterSpacing: 1, boxShadow: `0 ${mix(40, 10, k)}px ${mix(60, 24, k)}px rgba(0,0,0,0.3)`, maxWidth: 820, textAlign: "center", lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

// ── S5: split screen, the warm side takes over ────────────────────────
export const S5: React.FC<SceneProps> = ({ t, T, X }) => {
  const a = T.scenes.s5, e = T.scenes.s6, b = T.beats.s5;
  const k = ramp(t, b.slide, b.slide + 1.2, Easing.inOut(Easing.cubic));
  const div = mix(540, -80, k);
  const t2 = T.beats.s2.recall + 0.8 + (t - a) * 0.12;
  const t4 = Math.min(T.beats.s4.polaroids + 1.3 + (t - a) * 0.15, T.scenes.s5 + 0.3);
  const push = keys(t, [[a, 1.0], [e, 1.06]]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ clipPath: `inset(0 ${1080 - div}px 0 0)` }}>
        <AbsoluteFill style={{ transform: `translateX(-150px) scale(${push})` }}><S2 t={t2} T={T} X={X} quiet /></AbsoluteFill>
        <Chip text={X.who.mr1} x={Math.max(div - 300, -400)} cool />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${div}px)` }}>
        <AbsoluteFill style={{ transform: `translateX(${mix(390, 0, k)}px) scale(${push})` }}><S4 t={t4} T={T} X={X} quiet /></AbsoluteFill>
        <Chip text={X.who.mr2} x={mix(700, 400, k)} />
      </AbsoluteFill>
      <Svg><line x1={div + 50} y1={0} x2={div - 50} y2={1920} stroke="#fff7e0" strokeWidth={6} style={{ filter: "drop-shadow(0 0 14px rgba(255,220,150,0.95))" }} /></Svg>
      <Kinetic t={t} a={a + 0.35} b={e + 0.4} text={X.s5.text} y={180} size={72} per={0.16} />
    </AbsoluteFill>
  );
};
const Chip: React.FC<{ text: string; x: number; cool?: boolean }> = ({ text, x, cool }) => (
  <div style={{ position: "absolute", left: x, top: 1700, width: 280, display: "flex", justifyContent: "center" }}>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff", background: cool ? "#51697f" : "#d98a2b", borderRadius: 30, padding: "10px 30px", boxShadow: "0 10px 24px rgba(0,0,0,0.3)" }}>{text}</div>
  </div>
);

// ── S6: the lesson, kinetic type on a warm gradient ───────────────────
const WarmBg: React.FC<{ t: number }> = ({ t }) => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 35%, #fff6e6 0%, #ffe3bd 55%, #f5c28c 100%)" }} />
    <Bokeh t={t} seed="s6bk" n={20} o={0.5} />
    <LightLeak t={t} o={0.35} hue="gold" seed="s6lk" />
  </>
);
const Thread: React.FC<{ t: number; a: number; d: string; len: number; w?: number }> = ({ t, a, d, len, w = 1 }) => {
  const draw = ramp(t, a, a + 2.2);
  return (
    <Svg>
      <defs><filter id="s6g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter></defs>
      <path d={d} stroke="#ffbf4d" strokeWidth={16 * w} fill="none" opacity={0.7} filter="url(#s6g)" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" />
      <path d={d} stroke="#ffe7a8" strokeWidth={4 * w} fill="none" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} strokeLinecap="round" />
    </Svg>
  );
};
const Icon: React.FC<{ kind: "hand" | "heart" | "chat"; t: number; a: number; y: number }> = ({ kind, t, a, y }) => {
  const s = popScale(t, a); if (s <= 0) return null;
  const bob = Math.sin((t - a) * 2.2) * 6;
  return (
    <div style={{ position: "absolute", left: 470, top: y + bob, width: 140, height: 140, borderRadius: 70, background: "linear-gradient(145deg,#ffffff,#fff0d6)", boxShadow: "0 16px 34px rgba(150,90,20,0.3)", transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={90} height={90} viewBox="0 0 90 90">
        {kind === "heart" && <path d="M45,78 C20,60 6,46 6,30 C6,18 15,9 27,9 C35,9 41,13 45,20 C49,13 55,9 63,9 C75,9 84,18 84,30 C84,46 70,60 45,78 Z" fill="#e6533f" />}
        {kind === "chat" && <g><path d="M10,14 L80,14 Q86,14 86,20 L86,56 Q86,62 80,62 L36,62 L20,78 L22,62 L10,62 Q4,62 4,56 L4,20 Q4,14 10,14 Z" fill="#2f9c94" /><circle cx={28} cy={38} r={5} fill="#fff" /><circle cx={45} cy={38} r={5} fill="#fff" /><circle cx={62} cy={38} r={5} fill="#fff" /></g>}
        {kind === "hand" && <g fill="none" stroke="#d98a2b" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"><path d="M4,48 L20,34 L40,32 L58,42 L74,36 L86,48" /><path d="M20,34 L34,56 Q40,64 48,58 L60,50" /><path d="M40,32 L52,52" /><path d="M58,42 L68,56 Q72,62 66,66 L56,70" /><path d="M4,48 L12,60 M86,48 L78,60" /></g>}
      </svg>
    </div>
  );
};
export const S6: React.FC<SceneProps> = ({ t, T, X }) => {
  const a = T.scenes.s6, e = T.scenes.s7, L = T.beats.s6.l;
  const ys = [430, 860, 1290];
  const icons: ("hand" | "heart" | "chat")[] = ["hand", "chat", "heart"];
  const d = "M-60,300 C300,260 900,420 760,600 C640,760 140,640 240,860 C330,1060 940,960 850,1180 C770,1380 160,1280 260,1520 C330,1700 900,1640 1160,1760";
  return (
    <AbsoluteFill>
      <Camera cam={{ x: 0, y: keys(t, [[a, -30], [e, 40]]), z: keys(t, [[a, 1.04], [e, 1.0]]) }} t={t} seed="s6" drift={0.6}>
        <Layer depth={0.4}><WarmBg t={t} /></Layer>
        <Layer depth={0.8}><Thread t={t} a={a + 0.1} d={d} len={5200} /></Layer>
        <Layer depth={1}>
          {X.s6.lines.map((line: string, i: number) => {
            const dim = i < 2 && t > L[i + 1] ? 0.55 : 1;
            return (
              <div key={i} style={{ opacity: dim }}>
                <Icon kind={icons[i]} t={t} a={L[i] - 0.15} y={ys[i] - 175} />
                <Kinetic t={t} a={L[i]} b={e + 0.6} text={line} y={ys[i]} size={66} per={0.12} color="#3b2a1c" glow="#d9820f" plate={false} shadow={false} x={50} w={980} />
              </div>
            );
          })}
        </Layer>
        <Layer depth={1}>{L.map((l, i) => <Sparkles key={i} t={t} a={l + 0.3} dur={1} n={8} seed={"s6s" + i} box={[160, ys[i] - 40, 920, ys[i] + 140]} />)}</Layer>
      </Camera>
      <Vignette o={0.25} color="120,60,10" />
    </AbsoluteFill>
  );
};

// ── S7: the thread draws a handshake → tick, then the payoff line ─────
const HANDSHAKE = [
  "M20,300 L140,200 L172,238 L52,338 Z",
  "M580,300 L460,200 L428,238 L548,338 Z",
  "M160,214 C220,168 300,158 362,184 L424,214",
  "M440,222 C392,182 322,176 270,200",
  "M250,204 C260,250 280,270 302,262",
  "M286,196 C298,244 316,262 338,255",
  "M322,193 C335,238 352,254 370,247",
  "M198,252 C238,266 270,260 292,240",
  "M166,252 C222,304 332,322 426,252",
];
export const S7: React.FC<SceneProps> = ({ t, T, X }) => {
  const a = T.scenes.s7, b = T.beats.s7;
  const handDraw = ramp(t, b.hand, b.hand + 1.0);
  const morph = ramp(t, b.check - 0.25, b.check + 0.2);
  const checkDraw = ramp(t, b.check, b.check + 0.5);
  return (
    <AbsoluteFill>
      <Camera cam={{ x: 0, y: 0, z: keys(t, [[a, 1.06], [b.end, 1.0]]) }} t={t} seed="s7" drift={0.5}>
        <Layer depth={0.4}><WarmBg t={t} /></Layer>
        <Layer depth={1}>
          <Svg>
            <defs><filter id="s7g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10" /></filter></defs>
            <g transform={`translate(540 740) scale(${mix(1.25, 0.7, morph)}) translate(-300 -250)`} opacity={1 - morph}>
              {HANDSHAKE.map((d, i) => (
                <g key={i}>
                  <path d={d} stroke="#ffbf4d" strokeWidth={22} fill="none" filter="url(#s7g)" opacity={0.75} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - handDraw} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={d} stroke="#c97a12" strokeWidth={12} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - handDraw} strokeLinecap="round" strokeLinejoin="round" />
                </g>
              ))}
            </g>
            {morph > 0 && (
              <g opacity={morph} transform={`translate(540 740) scale(${0.7 + 0.3 * spring01(t, b.check, 1.6, 6)})`}>
                <circle r={190} fill="#fffaf0" style={{ filter: "drop-shadow(0 20px 40px rgba(160,90,20,0.3))" }} />
                <circle r={190} fill="none" stroke="#ffbf4d" strokeWidth={14} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - checkDraw} transform="rotate(-90)" />
                <path d="M-80,0 L-20,62 L92,-60" stroke="#2fae6a" strokeWidth={30} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - checkDraw} />
              </g>
            )}
          </Svg>
          <Sparkles t={t} a={b.check + 0.2} n={16} seed="s7sp" box={[240, 460, 840, 1020]} />
          <Kinetic t={t} a={b.text} b={b.end + 0.6} text={`Build *${X.s7.a.split(" ")[1]}* →`} y={1080} size={86} per={0.14} color="#3b2a1c" glow="#d9820f" plate={false} shadow={false} />
          <Kinetic t={t} a={b.text + 0.55} b={b.end + 0.6} text={`Build *${X.s7.b.split(" ")[1]}*`} y={1200} size={86} per={0.14} color="#3b2a1c" glow="#d9820f" plate={false} shadow={false} />
        </Layer>
      </Camera>
      <Vignette o={0.25} color="120,60,10" />
    </AbsoluteFill>
  );
};

// ── Roots Mankind end frame: same treatment as the earlier Roots Mankind videos ──
const pop = (h: number, a: number, dur = 0.28) => {
  const k = ramp(h, a, a + dur, (x) => x);
  if (k <= 0) return 0;
  return k < 0.55 ? interpolate(k, [0, 0.55], [0.6, 1.08]) : interpolate(k, [0.55, 1], [1.08, 1]);
};
export const EndFrame: React.FC<SceneProps> = ({ t, T }) => {
  const a = T.beats.s7.end;
  const dots = Array.from({ length: 9 }, (_, i) => {
    const r = (k: number) => (Math.sin((5 + i * 7.3 + k) * 91.7) + 1) / 2;
    return { x: r(1) * 1080, y: 120 + r(2) * 1680, rad: 34 + r(3) * 70, vx: (r(4) - 0.5) * 14, vy: (r(5) - 0.5) * 14 };
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, #1b8c8e 0%, #0e6d71 55%, #0a5a5e 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {dots.map((d, i) => <circle key={i} cx={d.x + d.vx * (t - a)} cy={d.y + d.vy * (t - a)} r={d.rad} fill="rgba(255,255,255,0.06)" />)}
      </svg>
      {t > a + 0.08 && (<>
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: ramp(t, a + 0.18, a + 0.33, (x) => x), transform: `scale(${pop(t, a + 0.18, 0.35)})` }}>
          <div style={{ background: "#ffffff", borderRadius: 40, padding: "46px 56px", boxShadow: "0 18px 50px rgba(0,0,0,0.28)" }}>
            <Img src={staticFile("regional/roots-mankind-logo.png")} style={{ width: 760, display: "block" }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", fontFamily: FONT, fontWeight: 500, fontSize: 46, lineHeight: 1.4, color: "rgba(255,255,255,0.92)", opacity: ramp(t, a + 1.18, a + 1.58, (x) => x) }}>
          Rooted in Science.<br />Dedicated to Dentistry.
        </div>
      </>)}
    </AbsoluteFill>
  );
};
export { Polaroids };
