// Roots Mankind "Same Training" (Moxiforce-CV): regional-language versions.
// Base picture = the Hindi film re-timed to the regional voice-over (tools/regional-retime.py, piecewise-linear
// between anchor pairs). On top of it this composition draws every on-screen line again in the regional language,
// in the same style, position and timing as the original, so the Hindi text is fully covered.
// All element times below are in the ORIGINAL (Hindi) clock; the current frame is mapped back to it, so every
// animation stays locked to the re-timed picture.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadTamil } from "@remotion/google-fonts/NotoSansTamil";
import { loadFont as loadTelugu } from "@remotion/google-fonts/NotoSansTelugu";
import { loadFont as loadMalayalam } from "@remotion/google-fonts/NotoSansMalayalam";
import { loadFont as loadKannada } from "@remotion/google-fonts/NotoSansKannada";
import { loadFont as loadBengali } from "@remotion/google-fonts/NotoSansBengali";
import { STRINGS, type Strings } from "./strings";

const { fontFamily: POPPINS } = loadPoppins("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
const { fontFamily: POPPINS_I } = loadPoppins("italic", { weights: ["600"], subsets: ["latin"] });
const SCRIPT_FONT: Record<string, () => string> = {
  ta: () => loadTamil("normal", { weights: ["500", "600", "700", "800"] }).fontFamily,
  te: () => loadTelugu("normal", { weights: ["500", "600", "700", "800"] }).fontFamily,
  ml: () => loadMalayalam("normal", { weights: ["500", "600", "700", "800"] }).fontFamily,
  kn: () => loadKannada("normal", { weights: ["500", "600", "700", "800"] }).fontFamily,
  bn: () => loadBengali("normal", { weights: ["500", "600", "700", "800"] }).fontFamily,
};

export const FPS = 30;
export type Anchors = { lang: string; vo: string; length: number; hindi: number[]; target: number[] };
export type RegionalProps = { anchors: Anchors };

const INK = "#1d2a33";
const TEAL = "#17706c";
const RED = "#e03a3e";
const GREEN = "#2aa874";

// ---------------------------------------------------------------- time mapping
const lerpMap = (x: number, xs: number[], ys: number[]) => {
  if (x <= xs[0]) return ys[0] + (x - xs[0]);
  for (let i = 0; i < xs.length - 1; i++) if (x <= xs[i + 1]) return ys[i] + ((x - xs[i]) * (ys[i + 1] - ys[i])) / (xs[i + 1] - xs[i]);
  const n = xs.length - 1;
  return ys[n] + (x - xs[n]);
};

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ramp = (h: number, a: number, b: number) => clamp((h - a) / (b - a));
// visible window with fade in/out (seconds, Hindi clock)
const win = (h: number, a: number, b: number, fin = 0.1, fout = 0.15) => Math.min(ramp(h, a, a + fin), 1 - ramp(h, b - fout, b));
// pop-in scale with a small overshoot, like the original bubbles
const pop = (h: number, a: number, dur = 0.28) => {
  const k = ramp(h, a, a + dur);
  if (k <= 0) return 0;
  return k < 0.55 ? interpolate(k, [0, 0.55], [0.6, 1.08]) : interpolate(k, [0.55, 1], [1.08, 1]);
};
// stamp slam: big to normal
const slam = (h: number, a: number) => interpolate(ramp(h, a, a + 0.18), [0, 1], [1.55, 1]);

// typing by grapheme cluster (safe for Indic conjuncts)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const seg = new (Intl as any).Segmenter(undefined, { granularity: "grapheme" });
const typed = (s: string, h: number, a: number, b: number) => {
  const g = Array.from(seg.segment(s) as Iterable<{ segment: string }>, (x) => x.segment);
  const n = b <= a ? (h >= a ? g.length : 0) : Math.round(g.length * ramp(h, a, b));
  return { shown: g.slice(0, n).join(""), rest: g.slice(n).join("") };
};

// typed text keeps its final layout: the untyped part is rendered transparent
const Typed: React.FC<{ s: string; h: number; a: number; b: number }> = ({ s, h, a, b }) => {
  const { shown, rest } = typed(s, h, a, b);
  return (
    <>
      {shown}
      <span style={{ opacity: 0 }}>{rest}</span>
    </>
  );
};

// ---------------------------------------------------------------- elements
type Ctx = { h: number; S: Strings; font: string };

const Pill: React.FC<Ctx & { text: string; a: number; b: number; cy: number | [number[], number[]] }> = ({ h, S, font, text, a, b, cy: cyIn }) => {
  const o = a < 0 ? 1 - ramp(h, b - 0.08, b) : win(h, a, b, 0.08, 0.12);
  if (o <= 0) return null;
  const s = a < 0 ? 1 : pop(h, a, 0.3);
  const dy = a < 0 ? 0 : interpolate(ramp(h, a, a + 0.3), [0, 1], [50, 0]);
  const cy = typeof cyIn === "number" ? cyIn : interpolate(h, cyIn[0], cyIn[1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: cy - 66 + dy, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{
        transform: `scale(${s})`, minWidth: 880, height: 132, boxSizing: "border-box", padding: "0 40px", display: "flex", alignItems: "center", justifyContent: "center",
        background: "#fcfefe", borderRadius: 26, borderBottom: `8px solid ${TEAL}`, boxShadow: "0 8px 22px rgba(20,60,70,0.18)",
        fontFamily: font, fontWeight: 800, fontSize: S.size.pill, color: INK, whiteSpace: "nowrap",
      }}>{text}</div>
    </div>
  );
};

const Stamp: React.FC<Ctx & { text: string; a: number; b: number; cx: number; cy: number; minW: number; rot: number; size: number }> = ({ h, font, text, a, b, cx, cy, minW, rot, size }) => {
  const o = win(h, a, b, 0.04, 0.22);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: cx, top: cy, opacity: o, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${slam(h, a)})` }}>
      <div style={{
        minWidth: minW, height: 190, boxSizing: "border-box", padding: "0 34px", display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
        background: "#ffffff", border: `8px solid ${RED}`, borderRadius: 22, boxShadow: "0 10px 26px rgba(224,58,62,0.22)",
        fontFamily: font, fontWeight: 800, fontSize: size, color: RED, whiteSpace: "nowrap",
      }}>
        <svg width={size * 0.95} height={size * 0.95} viewBox="0 0 40 40" style={{ flex: "none" }}>
          <circle cx="20" cy="20" r="19" fill={RED} />
          <path d="M13 13 L27 27 M27 13 L13 27" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        </svg>
        {text}
      </div>
    </div>
  );
};

// thought cloud drawn as a bumpy outline around a rounded rectangle
const Cloud: React.FC<Ctx & { text: string; a: number; b: number; x: number; y: number; w: number; hgt: number; fill: string; edge: string; ink: string }> = ({ h, S, font, text, a, b, x, y, w, hgt, fill, edge, ink }) => {
  const o = win(h, a, b, 0.06, 0.2);
  if (o <= 0) return null;
  const bumps: React.ReactNode[] = [];
  const nx = 7, ny = 3;
  for (let i = 0; i <= nx; i++) {
    const px = 40 + ((w - 80) * i) / nx;
    bumps.push(<ellipse key={`t${i}`} cx={px} cy={36} rx={(w - 80) / nx / 1.4} ry={34} />);
    bumps.push(<ellipse key={`b${i}`} cx={px} cy={hgt - 36} rx={(w - 80) / nx / 1.4} ry={34} />);
  }
  for (let j = 0; j <= ny; j++) {
    const py = 40 + ((hgt - 80) * j) / ny;
    bumps.push(<ellipse key={`l${j}`} cx={36} cy={py} rx={36} ry={(hgt - 80) / ny / 1.3} />);
    bumps.push(<ellipse key={`r${j}`} cx={w - 36} cy={py} rx={36} ry={(hgt - 80) / ny / 1.3} />);
  }
  const s = pop(h, a, 0.3);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: hgt, opacity: o, transform: `scale(${s})` }}>
      <svg width={w} height={hgt} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g fill={edge} transform={`translate(0,0)`} style={{ filter: "blur(0px)" }}>
          {React.Children.map(bumps, (e) => React.cloneElement(e as React.ReactElement<{ rx: number; ry: number }>, {
            rx: (e as React.ReactElement<{ rx: number }>).props.rx + 4, ry: (e as React.ReactElement<{ ry: number }>).props.ry + 4,
          }))}
          <rect x={28} y={28} width={w - 56} height={hgt - 56} rx={30} />
        </g>
        <g fill={fill}>
          {bumps}
          <rect x={28} y={28} width={w - 56} height={hgt - 56} rx={30} />
        </g>
      </svg>
      <div style={{
        position: "absolute", left: 46, right: 46, top: 30, bottom: 30, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
        fontFamily: `${POPPINS_I}, ${font}`, fontStyle: "italic", fontWeight: 600, fontSize: S.size.cloud, lineHeight: 1.32, color: ink,
      }}>
        <div><Typed s={text} h={h} a={a + 0.15} b={a + Math.min(2.2, (b - a) * 0.55)} /></div>
      </div>
    </div>
  );
};

type Tail = { side: "top" | "bottom" | "left"; at: number };
const Bubble: React.FC<Ctx & {
  text: string; a: number; b: number; x: number; y: number; w: number; hgt: number; size: number; tail?: Tail;
  typeEnd?: number; color?: string; border?: string; align?: "flex-start" | "center"; fout?: number; weight?: number; center?: boolean; quick?: boolean;
}> = ({ h, font, text, a, b, x, y, w, hgt, size, tail, typeEnd, color = INK, border = TEAL, align = "flex-start", fout = 0.12, weight = 500, center, quick }) => {
  const o = win(h, a, b, quick ? 0.04 : 0.05, fout);
  if (o <= 0) return null;
  const s = quick ? 1 : pop(h, a, 0.3);
  const tailEl = tail && (
    <div style={{
      position: "absolute", width: 0, height: 0,
      ...(tail.side === "top" ? { left: tail.at - 18, top: -22, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderBottom: `24px solid ${border}` } : {}),
      ...(tail.side === "bottom" ? { left: tail.at - 18, bottom: -24, borderLeft: "18px solid transparent", borderRight: "18px solid transparent", borderTop: `24px solid ${border}` } : {}),
      ...(tail.side === "left" ? { top: tail.at - 18, left: -24, borderTop: "18px solid transparent", borderBottom: "18px solid transparent", borderRight: `24px solid ${border}` } : {}),
    }} />
  );
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: hgt, opacity: o, transform: `scale(${s})` }}>
      {tailEl}
      <div style={{
        position: "absolute", inset: 0, background: "#ffffff", border: `6px solid ${border}`, borderRadius: 26, boxSizing: "border-box",
        boxShadow: "0 6px 16px rgba(20,60,70,0.14)", padding: "22px 30px", display: "flex", alignItems: align, justifyContent: center ? "center" : "flex-start",
        fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.36, color, textAlign: center ? "center" : "left",
      }}>
        <div><Typed s={text} h={h} a={a + 0.15} b={typeEnd ?? a + (b - a) * 0.7} /></div>
      </div>
    </div>
  );
};

// full-frame card (replaces a text-only scene) with slow drifting circles; the corner chip and the footer of the
// original stay visible because the base video is drawn again on top, clipped to those two areas
const CardBg: React.FC<{ h: number; a: number; b: number; bg: string; dot: string; seed: number; src: string; startFrame: number; ownFooter?: string }> = ({ h, a, b, bg, dot, seed, src, ownFooter }) => {
  const o = Math.min(ramp(h, a, a + 0.22), 1 - ramp(h, b - 0.12, b));
  if (o <= 0) return null;
  const dots = Array.from({ length: 9 }, (_, i) => {
    const r = (k: number) => ((Math.sin((seed + i * 7.3 + k) * 91.7) + 1) / 2);
    return { x: r(1) * 1080, y: 120 + r(2) * 1680, rad: 34 + r(3) * 70, vx: (r(4) - 0.5) * 14, vy: (r(5) - 0.5) * 14 };
  });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: bg }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {dots.map((d, i) => <circle key={i} cx={d.x + d.vx * (h - a)} cy={d.y + d.vy * (h - a)} r={d.rad} fill={dot} />)}
      </svg>
      {ownFooter ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1862, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: ownFooter, fontWeight: 600, fontSize: 22, color: "rgba(255,255,255,0.85)", background: "rgba(0,0,0,0.14)", borderRadius: 14, padding: "6px 18px" }}>For internal training only</div>
        </div>
      ) : (<>
      <AbsoluteFill style={{ clipPath: "inset(26px 702px 1818px 28px round 36px)" }}>
        <OffthreadVideo src={src} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: "inset(1853px 343px 9px 343px round 28px)" }}>
        <OffthreadVideo src={src} muted />
      </AbsoluteFill>
      </>)}
    </AbsoluteFill>
  );
};

const CenterText: React.FC<{ h: number; font: string; text: string; a: number; b: number; top: number; size: number; color: string; dur?: number }> = ({ h, font, text, a, b, top, size, color, dur = 0.9 }) => {
  const o = win(h, a, b, 0.12, 0.12);
  if (o <= 0) return null;
  // word-by-word fade like the original
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, textAlign: "center", fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1.3, color, opacity: o }}>
      {words.map((w, i) => {
        const k = ramp(h, a + (dur * i) / words.length, a + (dur * (i + 1)) / words.length + 0.15);
        return <span key={i} style={{ opacity: k }}>{w}{i < words.length - 1 ? " " : ""}</span>;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- sound cues (Hindi clock)
const SFX: { f: string; at: number; v: number }[] = [
  { f: "pop", at: 0.5, v: 0.35 }, { f: "pop", at: 3.4, v: 0.35 }, { f: "pop", at: 7.9, v: 0.3 }, { f: "pop", at: 8.6, v: 0.3 }, { f: "pop", at: 9.9, v: 0.3 },
  { f: "whoosh", at: 6.95, v: 0.3 }, { f: "whoosh", at: 11.2, v: 0.3 }, { f: "whoosh", at: 15.0, v: 0.3 }, { f: "whoosh", at: 24.75, v: 0.25 },
  { f: "whoosh", at: 29.55, v: 0.25 }, { f: "whoosh", at: 35.2, v: 0.25 }, { f: "whoosh", at: 48.35, v: 0.3 }, { f: "whoosh", at: 57.95, v: 0.25 },
  { f: "whoosh", at: 63.35, v: 0.25 }, { f: "whoosh", at: 72.65, v: 0.3 },
  { f: "stamp", at: 16.2, v: 0.5 }, { f: "stamp", at: 18.1, v: 0.5 }, { f: "stamp", at: 19.9, v: 0.55 }, { f: "stamp", at: 56.8, v: 0.55 },
  { f: "pop", at: 25.3, v: 0.25 }, { f: "pop", at: 26.95, v: 0.25 }, { f: "pop", at: 28.3, v: 0.25 }, { f: "ding", at: 31.05, v: 0.22 },
  { f: "pop", at: 31.6, v: 0.3 }, { f: "pop", at: 40.5, v: 0.25 }, { f: "pop", at: 47.4, v: 0.3 }, { f: "pop", at: 48.9, v: 0.3 },
  { f: "pop", at: 56.0, v: 0.3 }, { f: "pop", at: 58.25, v: 0.3 }, { f: "ding", at: 72.8, v: 0.2 },
];
// soft typing under each typed bubble
const TYPING: [number, number][] = [[25.45, 27.3], [28.45, 29.5], [31.75, 34.3], [40.65, 43.2], [49.05, 54.6], [56.2, 57.0], [58.4, 62.0]];

// ---------------------------------------------------------------- composition
export const RootsRegional: React.FC<RegionalProps> = ({ anchors }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const toH = (x: number) => lerpMap(x, anchors.target, anchors.hindi);
  const toT = (x: number) => lerpMap(x, anchors.hindi, anchors.target);
  const h = toH(t);
  const S = STRINGS[anchors.lang];
  const font = `${POPPINS}, ${SCRIPT_FONT[anchors.lang]()}, sans-serif`;
  const c: Ctx = { h, S, font };
  const base = staticFile(`regional/base-${anchors.lang}.mp4`);
  const total = Math.round(anchors.length * FPS);

  const ticks: number[] = [];
  for (const [a, b] of TYPING) for (let x = toT(a); x < toT(b); x += 0.11) ticks.push(x);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={base} muted />

      {/* S1: training centre pills */}
      <Pill {...c} text={S.t1} a={-1} b={3.08} cy={[[0.5, 2.3], [1707, 1653]]} />
      <Pill {...c} text={S.t2} a={3.4} b={7.12} cy={1650} />

      {/* S2: teal card */}
      <CardBg h={h} a={11.3} b={15.27} bg="#0e6d71" dot="rgba(255,255,255,0.07)" seed={3} src={base} startFrame={0} />
      <CenterText h={h} font={font} text={S.t3a} a={11.5} b={15.2} top={820} size={S.size.card} color="#ffffff" dur={0.7} />
      <CenterText h={h} font={font} text={S.t3b} a={12.85} b={15.2} top={990} size={S.size.card} color="#bdeee9" dur={0.8} />

      {/* S3: three visits, refusal stamps */}
      <Stamp {...c} text={S.stamps[0]} a={16.2} b={17.12} cx={531} cy={557} minW={430} rot={-5} size={S.size.stamp} />
      <Stamp {...c} text={S.stamps[1]} a={18.1} b={19.15} cx={527} cy={553} minW={570} rot={-5} size={S.size.stamp} />
      <Stamp {...c} text={S.stamps[2]} a={19.9} b={21.8} cx={532} cy={535} minW={1010} rot={-4} size={S.size.stampLong} />

      {/* S4: thoughts at the door */}
      <Cloud {...c} text={S.t5} a={25.3} b={30.04} x={8} y={112} w={524} hgt={222} fill="#eef0f5" edge="#c7cbd6" ink="#4c5662" />
      <Cloud {...c} text={S.t6} a={28.3} b={30.04} x={572} y={100} w={500} hgt={222} fill="#eefaf2" edge="#9fd6b7" ink="#2f6b52" />

      {/* S5: the opportunity */}
      <Bubble {...c} text={S.t7} a={31.57} b={35.55} x={20} y={1424} w={742} hgt={266} size={S.size.bubble} tail={{ side: "top", at: 360 }} typeEnd={34.3} fout={0.25} quick />
      <Bubble {...c} text={S.t8} a={40.5} b={44.57} x={318} y={1228} w={524} hgt={176} size={S.size.bubble} typeEnd={43.2} color="#5b666e" border="#9aa6ad" fout={0.05} />
      <Bubble {...c} text={S.caption} a={47.43} b={48.42} x={30} y={1588} w={1020} hgt={186} size={S.size.caption} border="#ffffff" weight={800} center align="center" typeEnd={47.44} />
      {/* caption has a red underline like the original */}
      {win(h, 47.43, 48.42, 0.05, 0.12) > 0 && (
        <div style={{ position: "absolute", left: 44, width: 992, top: 1762, height: 8, borderRadius: 4, background: RED, opacity: win(h, 47.43, 48.42, 0.05, 0.12), transform: `scaleX(${pop(h, 47.43, 0.3)})` }} />
      )}
      <Bubble {...c} text={S.t9} a={48.86} b={55.9} x={502} y={1126} w={574} hgt={584} size={S.size.longBubble} tail={{ side: "left", at: 80 }} typeEnd={54.6} fout={0.06} quick />

      {/* S6: the prescription */}
      <Bubble {...c} text={S.t10} a={56.0} b={58.27} x={278} y={424} w={486} hgt={204} size={S.size.bubble + 6} tail={{ side: "bottom", at: 208 }} typeEnd={57.0} fout={0.2} weight={600} />
      {(() => {
        const o = win(h, 56.8, 58.27, 0.04, 0.2);
        if (o <= 0) return null;
        return (
          <div style={{ position: "absolute", left: 762, top: 1318, opacity: o, transform: `translate(-50%,-50%) rotate(-12deg) scale(${slam(h, 56.8)})` }}>
            <div style={{ padding: 8, border: `6px solid ${GREEN}`, borderRadius: 18, background: "#f1fbf6", boxShadow: "0 8px 20px rgba(42,168,116,0.2)" }}>
              <div style={{
                minWidth: 560, height: 196, boxSizing: "border-box", padding: "0 30px", display: "flex", alignItems: "center", justifyContent: "center",
                border: `4px solid ${GREEN}`, borderRadius: 12, fontFamily: font, fontWeight: 800, fontSize: S.size.likh, color: GREEN, whiteSpace: "nowrap",
              }}>{S.t11}</div>
            </div>
          </div>
        );
      })()}

      {/* S7: on the bench */}
      <Bubble {...c} text={S.t12} a={58.18} b={63.64} x={204} y={504} w={876} hgt={336} size={S.size.bench} tail={{ side: "bottom", at: 541 }} typeEnd={62.0} fout={0.06} quick />

      {/* S8: closing card */}
      <CardBg h={h} a={63.37} b={72.97} bg="#e6f3f3" dot="rgba(160,205,212,0.32)" seed={11} src={base} startFrame={0} />
      <CenterText h={h} font={font} text={S.t13} a={63.85} b={72.97} top={720} size={S.size.end} color="#0e6d71" dur={1.0} />
      <CenterText h={h} font={font} text={S.t14} a={69.25} b={72.97} top={1060} size={S.size.end} color={GREEN} dur={0.9} />

      {/* S9: end card with the Roots Mankind logo (replaces the original tooth icon + wordmark) */}
      <CardBg h={h} a={72.72} b={999} bg="radial-gradient(circle at 50% 42%, #1b8c8e 0%, #0e6d71 55%, #0a5a5e 100%)" dot="rgba(255,255,255,0.06)" seed={5} src={base} startFrame={0} ownFooter={font} />
      {h > 72.8 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", opacity: ramp(h, 72.9, 73.05), transform: `scale(${pop(h, 72.9, 0.35)})` }}>
            <div style={{ background: "#ffffff", borderRadius: 40, padding: "46px 56px", boxShadow: "0 18px 50px rgba(0,0,0,0.28)" }}>
              <Img src={staticFile("regional/roots-mankind-logo.png")} style={{ width: 760, display: "block" }} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1090, textAlign: "center", fontFamily: font, fontWeight: 500, fontSize: 46, lineHeight: 1.4, color: "rgba(255,255,255,0.92)", opacity: ramp(h, 73.9, 74.3) }}>
            Rooted in Science.<br />Dedicated to Dentistry.
          </div>
        </>
      )}

      {/* sound */}
      <Audio src={staticFile(anchors.vo)} volume={1} />
      <Audio src={staticFile(`regional/music-${anchors.lang}.mp3`)} volume={(f) => 0.022 * interpolate(f, [0, 20, total - 45, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(toT(s.at) * FPS))} durationInFrames={45}>
          <Audio src={staticFile(`regional/sfx/${s.f}.wav`)} volume={s.v} />
        </Sequence>
      ))}
      {ticks.map((x, i) => (
        <Sequence key={`k${i}`} from={Math.round(x * FPS)} durationInFrames={3}>
          <Audio src={staticFile("regional/sfx/tick.wav")} volume={0.05 + 0.03 * ((i * 7) % 3) / 2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
