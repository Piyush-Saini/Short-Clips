// Shared building blocks for "Rapport Builds Recognition": global clock, parallax camera with handheld drift,
// colour grade, film finish (grain, vignette, light leaks), bokeh, particles, speech bubbles and kinetic type.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig, random } from "remotion";
import { noise2D } from "@remotion/noise";
import { loadFont } from "@remotion/google-fonts/Poppins";

export const { fontFamily: FONT } = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin", "latin-ext"] });
export const W = 1080, H = 1920;

// ── time ─────────────────────────────────────────────────────────────
// Every scene reads the GLOBAL VO clock (seconds). A segment map lets a test render splice pieces of the film.
export type Segment = [number, number];
export const ClockCtx = createContext<{ segments?: Segment[] }>({});
export const useG = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const { segments } = useContext(ClockCtx);
  const s = f / fps;
  if (!segments) return s;
  let acc = 0;
  for (const [a, b] of segments) { if (s < acc + (b - a)) return a + (s - acc); acc += b - a; }
  const last = segments[segments.length - 1]; return last[1] + (s - acc);
};
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = Easing.inOut(Easing.cubic)) =>
  b <= a ? (t >= a ? 1 : 0) : ease(clamp01((t - a) / (b - a)));
export const lin = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const win = (t: number, a: number, b: number, fin = 0.25, fout = 0.25) => Math.min(ramp(t, a, a + fin), 1 - ramp(t, b - fout, b));
/** damped spring 0→1 starting at a (overshoots ~8 %) */
export const spring01 = (t: number, a: number, freq = 2.2, damp = 6) => {
  if (t <= a) return 0; const x = t - a; return 1 - Math.exp(-damp * x) * Math.cos(2 * Math.PI * freq * x);
};
/** pop-in scale used by bubbles and badges */
export const popScale = (t: number, a: number) => (t <= a ? 0 : 0.55 + 0.45 * spring01(t, a, 2.4, 7));

// keyframed value: [[t, v], ...] with eased segments
export const keys = (t: number, k: [number, number][], ease: (x: number) => number = Easing.inOut(Easing.cubic)) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [ta, va] = k[i], [tb, vb] = k[i + 1];
    if (t <= tb) return mix(va, vb, ease(clamp01((t - ta) / (tb - ta))));
  }
  return k[k.length - 1][1];
};

// ── camera + parallax ────────────────────────────────────────────────
export type Cam = { x: number; y: number; z: number; r?: number };
const CamCtx = createContext<Cam>({ x: 0, y: 0, z: 1 });
/** Scene camera. Children are <Layer>s. Adds slow handheld drift from @remotion/noise. */
export const Camera: React.FC<{ cam: Cam; t: number; drift?: number; seed?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ cam, t, drift = 1, seed = "cam", children, style }) => {
  const dx = noise2D(seed + "x", t * 0.35, 0) * 10 * drift, dy = noise2D(seed + "y", 0, t * 0.3) * 8 * drift;
  const dr = noise2D(seed + "r", t * 0.25, 3) * 0.35 * drift + (cam.r ?? 0);
  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{ overflow: "hidden", ...style }}>
        <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) rotate(${dr}deg) scale(1.04)`, transformOrigin: "50% 50%" }}>{children}</AbsoluteFill>
      </AbsoluteFill>
    </CamCtx.Provider>
  );
};
/** depth 0 = fixed to screen, 1 = moves with the camera, >1 = foreground (moves more). blur = rack focus. */
export const Layer: React.FC<{ depth: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ depth, blur = 0, children, style }) => {
  const c = useContext(CamCtx);
  const s = 1 + (c.z - 1) * depth;
  return (
    <AbsoluteFill style={{ transform: `scale(${s}) translate(${-c.x * depth}px, ${-c.y * depth}px)`, transformOrigin: "50% 50%", filter: blur > 0.05 ? `blur(${blur}px)` : undefined, ...style }}>
      {children}
    </AbsoluteFill>
  );
};
export const Svg: React.FC<{ children: React.ReactNode; w?: number; h?: number; x?: number; y?: number; style?: React.CSSProperties }> = ({ children, w = W, h = H, x = 0, y = 0, style }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: x, top: y, overflow: "visible", ...style }}>{children}</svg>
);

// ── grade + finish ───────────────────────────────────────────────────
/** k = 0 cool clinic (blue-grey, desaturated) … 1 warm clinic (golden). Wraps the picture. */
export const Grade: React.FC<{ k: number; children: React.ReactNode; strength?: number }> = ({ k, children, strength = 1 }) => {
  const sat = mix(0.72, 1.08, k), bri = mix(0.97, 1.03, k), con = mix(1.04, 1.02, k);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `saturate(${mix(1, sat, strength)}) brightness(${bri}) contrast(${con})` }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(90,130,170,0.55), rgba(60,90,130,0.45))", mixBlendMode: "soft-light", opacity: (1 - k) * 0.75 * strength }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 30% 25%, rgba(255,196,110,0.75), rgba(255,140,60,0.35) 60%, rgba(180,90,40,0.3))", mixBlendMode: "soft-light", opacity: k * 0.8 * strength }} />
    </AbsoluteFill>
  );
};
export const Vignette: React.FC<{ o?: number; color?: string }> = ({ o = 0.55, color = "20,14,10" }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(${color},0) 55%, rgba(${color},${o}) 100%)`, pointerEvents: "none" }} />
);
export const Grain: React.FC<{ t: number; o?: number }> = ({ t, o = 0.5 }) => {
  const f = Math.floor(t * 24);
  return <AbsoluteFill style={{ opacity: o, mixBlendMode: "overlay", backgroundImage: `url(${staticFile("rapport/grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${Math.floor(random("gx" + f) * 512)}px ${Math.floor(random("gy" + f) * 512)}px` }} />;
};
/** animated light-leak overlay (screen blend) */
export const LightLeak: React.FC<{ t: number; o?: number; hue?: "warm" | "gold" | "cool"; seed?: string }> = ({ t, o = 0.5, hue = "warm", seed = "lk" }) => {
  const c = hue === "cool" ? ["120,180,255", "160,210,255"] : hue === "gold" ? ["255,200,90", "255,150,60"] : ["255,150,80", "255,210,140"];
  const x1 = 15 + noise2D(seed + "a", t * 0.2, 0) * 30, y1 = 20 + noise2D(seed + "b", 0, t * 0.17) * 25;
  const x2 = 85 + noise2D(seed + "c", t * 0.15, 1) * 25, y2 = 70 + noise2D(seed + "d", 1, t * 0.2) * 25;
  const pulse = 0.75 + 0.25 * noise2D(seed + "p", t * 0.6, 2);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o * pulse, pointerEvents: "none",
      background: `radial-gradient(ellipse 55% 35% at ${x1}% ${y1}%, rgba(${c[0]},0.75), rgba(${c[0]},0) 70%), radial-gradient(ellipse 45% 40% at ${x2}% ${y2}%, rgba(${c[1]},0.55), rgba(${c[1]},0) 70%)` }} />
  );
};
/** soft out-of-focus light discs */
export const Bokeh: React.FC<{ t: number; n?: number; seed: string; colors?: string[]; o?: number; area?: [number, number, number, number]; size?: [number, number] }> = ({ t, n = 18, seed, colors = ["255,214,140", "255,180,100", "255,240,200"], o = 0.55, area = [-100, -100, 1280, 2120], size = [30, 110] }) => (
  <Svg>
    <defs>
      {colors.map((c, i) => (
        <radialGradient key={i} id={`${seed}bk${i}`}><stop offset="0" stopColor={`rgb(${c})`} stopOpacity={0.9} /><stop offset="0.65" stopColor={`rgb(${c})`} stopOpacity={0.45} /><stop offset="1" stopColor={`rgb(${c})`} stopOpacity={0} /></radialGradient>
      ))}
    </defs>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: string) => random(seed + i + k);
      const x = area[0] + r("x") * (area[2] - area[0]) + Math.sin(t * (0.2 + r("s") * 0.3) + r("p") * 6) * 30;
      const y = area[1] + r("y") * (area[3] - area[1]) + Math.cos(t * (0.15 + r("q") * 0.25) + r("p") * 6) * 24 - t * 6 * r("v");
      const rad = size[0] + r("r") * (size[1] - size[0]);
      const tw = 0.6 + 0.4 * Math.sin(t * (0.8 + r("w")) + r("p") * 9);
      return <circle key={i} cx={x} cy={y} r={rad} fill={`url(#${seed}bk${i % colors.length})`} opacity={o * tw} />;
    })}
  </Svg>
);
/** volumetric light beams from a window */
export const GodRays: React.FC<{ t: number; x: number; y: number; angle: number; o?: number; color?: string }> = ({ t, x, y, angle, o = 0.35, color = "255,220,150" }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const w = 90 + i * 40, flick = 0.7 + 0.3 * noise2D("ray" + i, t * 0.4, i);
      return <div key={i} style={{ position: "absolute", left: x + i * 70 - 40, top: y, width: w, height: 2200, transformOrigin: "50% 0", transform: `rotate(${angle + i * 3}deg)`,
        background: `linear-gradient(180deg, rgba(${color},${0.55 * o * flick}), rgba(${color},0) 85%)`, filter: "blur(18px)" }} />;
    })}
  </AbsoluteFill>
);

// ── particles ────────────────────────────────────────────────────────
/** golden confetti burst from (x,y) at time a */
export const Confetti: React.FC<{ t: number; a: number; x: number; y: number; n?: number; seed?: string; spread?: number }> = ({ t, a, x, y, n = 110, seed = "cf", spread = 1 }) => {
  const dt = t - a; if (dt < 0 || dt > 4.5) return null;
  const pal = ["#f7c548", "#ffd978", "#e8a530", "#fff2c4", "#f29e4c", "#ffffff", "#e6b450"];
  return (
    <Svg>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(seed + i + k);
        const aim = x < 300 ? 0.45 : x > 780 ? -0.45 : 0; const ang = -Math.PI / 2 + aim + (r("a") - 0.5) * Math.PI * 1.5 * spread, sp = 1100 + r("v") * 1700;
        const drag = 2.2, vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp;
        const k = (1 - Math.exp(-drag * dt)) / drag;
        const px = x + vx * k + Math.sin(dt * (3 + r("f") * 4) + r("p") * 6) * 40 * Math.min(1, dt);
        const py = y + vy * k + 260 * dt * dt * 0.9 + 120 * dt;
        const spin = dt * (6 + r("s") * 10) + r("p") * 6, w = 16 + r("w") * 18, h = 9 + r("h") * 11;
        const o = 1 - lin(dt, 3.2, 4.5);
        return r("t") < 0.28
          ? <circle key={i} cx={px} cy={py} r={5 + r("w") * 5} fill={pal[i % pal.length]} opacity={o} />
          : <rect key={i} x={-w / 2} y={-h / 2} width={w} height={h} rx={2} fill={pal[i % pal.length]} opacity={o}
              transform={`translate(${px} ${py}) rotate(${spin * 57}) scale(${Math.cos(spin * 1.3)} 1)`} />;
      })}
    </Svg>
  );
};
export const Star4: React.FC<{ x: number; y: number; s: number; o: number; color?: string }> = ({ x, y, s, o, color = "#fff6d8" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={color}
    d="M0,-20 C2,-6 6,-2 20,0 C6,2 2,6 0,20 C-2,6 -6,2 -20,0 C-6,-2 -2,-6 0,-20 Z" style={{ filter: "drop-shadow(0 0 6px rgba(255,220,140,0.9))" }} />
);
export const Sparkles: React.FC<{ t: number; a: number; dur?: number; n?: number; seed: string; box: [number, number, number, number] }> = ({ t, a, dur = 1.6, n = 14, seed, box }) => (
  <Svg>
    {Array.from({ length: n }, (_, i) => {
      const r = (k: string) => random(seed + i + k);
      const st = a + r("d") * dur * 0.6, life = 0.5 + r("l") * 0.5, k = lin(t, st, st + life);
      if (k <= 0 || k >= 1) return null;
      return <Star4 key={i} x={box[0] + r("x") * (box[2] - box[0])} y={box[1] + r("y") * (box[3] - box[1]) - k * 30} s={(0.5 + r("s") * 0.9) * Math.sin(Math.PI * k)} o={Math.sin(Math.PI * k)} />;
    })}
  </Svg>
);

// ── text ─────────────────────────────────────────────────────────────
const graphemes = (s: string): string[] => {
  const Seg = (Intl as any).Segmenter; if (!Seg) return Array.from(s);
  return Array.from(new Seg("en", { granularity: "grapheme" }).segment(s) as Iterable<{ segment: string }>, (x) => x.segment);
};
/** typewriter: untyped characters stay in layout but transparent */
export const Typed: React.FC<{ text: string; t: number; a: number; b: number }> = ({ text, t, a, b }) => {
  const g = graphemes(text); const n = b <= a ? g.length : Math.round(g.length * clamp01((t - a) / (b - a)));
  return (<>{g.slice(0, n).join("")}<span style={{ color: "transparent" }}>{g.slice(n).join("")}</span></>);
};
export const typingNow = (t: number, a: number, b: number) => t >= a && t < b;

/** speech bubble with spring pop, typewriter text, name chip and a tail toward the speaker */
export const Bubble: React.FC<{
  t: number; a: number; b: number; typeEnd: number; text: string; who: string; x: number; y: number; w: number;
  tail: { x: number; side: "bottom" | "top" }; tone?: "light" | "warm" | "cool"; size?: number; out?: number;
}> = ({ t, a, b, typeEnd, text, who, x, y, w, tail, tone = "light", size = 42, out = 0.25 }) => {
  if (t < a || t > b) return null;
  const s = popScale(t, a), o = Math.min(ramp(t, a, a + 0.12), 1 - ramp(t, b - out, b));
  const bg = tone === "warm" ? "linear-gradient(160deg, #fffaf0 0%, #fff1da 100%)" : tone === "cool" ? "linear-gradient(160deg, #f6f9fc 0%, #e6edf4 100%)" : "linear-gradient(160deg, #ffffff 0%, #f3f5f8 100%)";
  const chip = tone === "warm" ? "#d98a2b" : tone === "cool" ? "#51697f" : "#0e6d71";
  const lift = (1 - ramp(t, a, a + 0.35)) * 24;
  return (
    <div style={{ position: "absolute", left: x, top: y + lift, width: w, opacity: o, transform: `scale(${s})`, transformOrigin: `${tail.x}px ${tail.side === "bottom" ? "100%" : "0%"}` }}>
      <div style={{ position: "relative", background: bg, borderRadius: 34, padding: "34px 38px 32px", boxShadow: "0 22px 50px rgba(20,25,40,0.28), 0 3px 0 rgba(255,255,255,0.7) inset", fontFamily: FONT, fontSize: size, fontWeight: 600, lineHeight: 1.3, color: "#1d2433" }}>
        <div style={{ position: "absolute", top: -22, left: 30, background: chip, color: "#fff", fontSize: 26, fontWeight: 700, letterSpacing: 1, padding: "6px 18px", borderRadius: 20, boxShadow: "0 6px 14px rgba(0,0,0,0.2)" }}>{who}</div>
        <Typed text={text} t={t} a={a + 0.15} b={typeEnd} />
        <svg width={60} height={40} style={{ position: "absolute", left: tail.x - 30, [tail.side === "bottom" ? "bottom" : "top"]: -36, transform: tail.side === "top" ? "scaleY(-1)" : undefined }}>
          <path d="M8,0 L52,0 L22,38 Z" fill={tone === "warm" ? "#fff1da" : tone === "cool" ? "#e6edf4" : "#f3f5f8"} />
        </svg>
      </div>
    </div>
  );
};
/** thought bubble (cloud) for memories */
export const Thought: React.FC<{ t: number; a: number; b: number; x: number; y: number; w: number; h: number; tailTo: [number, number]; children: React.ReactNode; tone?: "cool" | "warm" }> = ({ t, a, b, x, y, w, h, tailTo, children, tone = "warm" }) => {
  if (t < a || t > b) return null;
  const o = Math.min(ramp(t, a, a + 0.2), 1 - ramp(t, b - 0.3, b)), s = popScale(t, a);
  const fill = tone === "warm" ? "#fffaf0" : "#eef2f6";
  const bumps = 9;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, opacity: o, pointerEvents: "none" }}>
      <Svg>
        {[0.25, 0.5, 0.72].map((k, i) => (
          <circle key={i} cx={mix(tailTo[0], x + w / 2, k)} cy={mix(tailTo[1], y + h, k)} r={8 + i * 7} fill={fill} opacity={ramp(t, a + i * 0.06, a + i * 0.06 + 0.12)} style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.18))" }} />
        ))}
        <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-(x + w / 2)} ${-(y + h / 2)})`} style={{ filter: "drop-shadow(0 16px 30px rgba(0,0,0,0.22))" }}>
          <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill={fill} />
          {Array.from({ length: bumps }, (_, i) => {
            const ang = (i / bumps) * Math.PI * 2;
            return <circle key={i} cx={x + w / 2 + Math.cos(ang) * w * 0.43} cy={y + h / 2 + Math.sin(ang) * h * 0.4} r={Math.min(w, h) * 0.22} fill={fill} />;
          })}
        </g>
      </Svg>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};

/** kinetic headline: words rise + de-blur one by one; words wrapped in *stars* glow gold */
export const Kinetic: React.FC<{ t: number; a: number; b?: number; text: string; y: number; size?: number; color?: string; per?: number; glow?: string; weight?: number; align?: "center" | "left"; x?: number; w?: number; out?: number; shadow?: boolean; plate?: boolean }> = ({ t, a, b = 1e9, text, y, size = 72, color = "#fff", per = 0.11, glow = "#ffcf6b", weight = 800, align = "center", x = 60, w = 960, out = 0.3, shadow = true, plate = true }) => {
  if (t < a - 0.01 || t > b) return null;
  const words = text.split(" ");
  const oAll = 1 - ramp(t, b - out, b);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.16, color, opacity: oAll, letterSpacing: -0.5 }}>
      <div style={{ display: "inline-block", padding: plate ? `${size * 0.28}px ${size * 0.42}px ${size * 0.22}px` : 0, borderRadius: size * 0.42, background: plate ? `rgba(12,18,30,${0.5 * ramp(t, a, a + 0.3)})` : undefined, boxShadow: plate ? `0 18px 40px rgba(0,0,0,${0.25 * ramp(t, a, a + 0.3)})` : undefined }}>
      {words.map((wd, i) => {
        const key = wd.startsWith("*"); const clean = wd.replace(/\*/g, "");
        const st = a + i * per, k = spring01(t, st, 1.6, 6), e = ramp(t, st, st + 0.35);
        const glowK = key ? ramp(t, st + 0.15, st + 0.5) : 0;
        return (
          <span key={i} style={{ display: "inline-block", marginRight: size * (key ? 0.34 : 0.26), opacity: e, transform: `translateY(${(1 - k) * size * 0.7}px) scale(${1 + glowK * 0.08 * (1 + 0.15 * Math.sin(t * 4))})`, filter: e < 1 ? `blur(${(1 - e) * 10}px)` : undefined,
            color: key ? glow : color, textShadow: key ? `0 0 ${24 * glowK}px rgba(255,190,80,${0.9 * glowK}), 0 4px 18px rgba(0,0,0,0.35)` : shadow ? "0 4px 22px rgba(0,0,0,0.38)" : undefined }}>{clean}</span>
        );
      })}
      </div>
    </div>
  );
};

export const Footer: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1862, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 22, color: dark ? "rgba(30,30,40,0.75)" : "rgba(255,255,255,0.88)", background: dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.22)", borderRadius: 14, padding: "6px 18px" }}>For internal training only</div>
  </div>
);
export { Img, interpolate, Easing };
