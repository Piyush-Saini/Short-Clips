// Components added for the two-part OJONETA split: TabletScreen (+ RxTrendChart, ClinicMap), SpecialistCard,
// RecapStrip (Part 2 opening) and ToBeContinued (Part 1 ending). Times are seconds on the global clock.
import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, W, backOut, clamp, easeInOut, easeOut, lerp, prog, rand } from "../theme";
import { Badge } from "../components/Evidence";
import { Icon } from "./Components";

// ------------------------------------------------------------------ TabletScreen: big tablet, flips between two screens
export const TabletScreen: React.FC<{
  x: number; y: number; w: number; h: number; start: number; t: number; flipAt?: number; dim?: number; front: React.ReactNode; back?: React.ReactNode;
}> = ({ x, y, w, h, start, t, flipAt = 1e9, dim = 0, front, back }) => {
  if (t < start) return null;
  const a = backOut(prog(t, start, start + 0.45), 1.5);
  const f = prog(t, flipAt - 0.3, flipAt + 0.3);
  const sx = Math.abs(Math.cos(Math.PI * f));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `scale(${a}) scaleX(${Math.max(0.02, sx)})`, transformOrigin: "50% 60%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#1E2430", borderRadius: 40, boxShadow: "0 18px 36px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 22, top: 22, right: 22, bottom: 22, background: "#F7F9FC", borderRadius: 24, overflow: "hidden" }}>
        {f < 0.5 ? front : back}
      </div>
      {dim > 0 && <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "#0B2545", opacity: dim }} />}
    </div>
  );
};

// ------------------------------------------------------------------ RxTrendChart: "OJONETA Rx" line that dips, red down-arrow
export const RxTrendChart: React.FC<{ label: string; start: number; t: number; w: number; h: number }> = ({ label, start, t, w, h }) => {
  const k = easeInOut(prog(t, start + 0.3, start + 1.9));
  const pts = [0.38, 0.32, 0.36, 0.3, 0.42, 0.55, 0.62, 0.78];
  const cw = w - 140, ch = h - 190, ox = 90, oy = 120;
  const P = pts.map((v, i) => [ox + (i / (pts.length - 1)) * cw, oy + v * ch] as const);
  const d = P.map(([px, py], i) => `${i ? "L" : "M"} ${px} ${py}`).join(" ");
  const len = 1400;
  const arrow = easeOut(prog(t, start + 1.9, start + 2.3));
  const [lx, ly] = P[P.length - 1];
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", left: 40, top: 28, fontFamily: FONT, fontWeight: W.heading, fontSize: 48, color: C.ink }}>{label}</div>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={ox} x2={ox + cw} y1={oy + (i / 3) * ch} y2={oy + (i / 3) * ch} stroke="#E1E7EE" strokeWidth={3} />)}
        <line x1={ox} x2={ox} y1={oy - 10} y2={oy + ch} stroke="#B8C2CE" strokeWidth={4} />
        <line x1={ox} x2={ox + cw} y1={oy + ch} y2={oy + ch} stroke="#B8C2CE" strokeWidth={4} />
        <path d={d} stroke={C.primary} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} />
        {k >= 1 && <circle cx={lx} cy={ly} r={12} fill={C.red} />}
        <g opacity={arrow} transform={`translate(${lx - 70} ${ly - 150 + 30 * arrow})`}>
          <rect x={-14} y={0} width={28} height={70} rx={6} fill={C.red} />
          <path d="M -40 60 L 40 60 L 0 110 Z" fill={C.red} />
        </g>
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ ClinicMap: ~12 eye-clinic pins; most turn grey ✗, 3 glow teal
const PINS: [number, number][] = [[0.12, 0.22], [0.3, 0.14], [0.52, 0.2], [0.78, 0.16], [0.2, 0.46], [0.42, 0.4], [0.64, 0.44], [0.88, 0.4], [0.1, 0.72], [0.34, 0.7], [0.58, 0.74], [0.82, 0.7]];
const SPECIALISTS = [2, 4, 11];
export const ClinicMap: React.FC<{
  start: number; t: number; w: number; h: number; greyFrom: number; greyTo: number; glowAt: number; legend: string;
}> = ({ start, t, w, h, greyFrom, greyTo, glowAt, legend }) => {
  const others = PINS.map((_, i) => i).filter((i) => !SPECIALISTS.includes(i));
  const mapH = h - 110;
  const g = easeOut(prog(t, glowAt, glowAt + 0.5));
  return (
    <div style={{ position: "absolute", inset: 0, background: "#EAF2E6" }}>
      <svg width={w} height={mapH} viewBox={`0 0 ${w} ${mapH}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={`M 0 ${mapH * 0.58} Q ${w * 0.5} ${mapH * 0.5} ${w} ${mapH * 0.62}`} stroke="#fff" strokeWidth={34} fill="none" />
        <path d={`M ${w * 0.47} 0 Q ${w * 0.52} ${mapH * 0.5} ${w * 0.44} ${mapH}`} stroke="#fff" strokeWidth={28} fill="none" />
        <path d={`M ${w * 0.75} 0 L ${w * 0.7} ${mapH}`} stroke="#fff" strokeWidth={18} fill="none" />
        <path d={`M 0 ${mapH * 0.3} L ${w} ${mapH * 0.27}`} stroke="#fff" strokeWidth={16} fill="none" />
        <ellipse cx={w * 0.18} cy={mapH * 0.88} rx={110} ry={50} fill="#B9DCEB" />
        <rect x={w * 0.84} y={mapH * 0.82} width={120} height={70} rx={14} fill="#CFE7C6" />
      </svg>
      {PINS.map(([px, py], i) => {
        const appear = backOut(prog(t, start + 0.2 + i * 0.06, start + 0.5 + i * 0.06), 2);
        const oi = others.indexOf(i);
        const grey = oi >= 0 ? prog(t, lerp(greyFrom, greyTo, oi / (others.length - 1)), lerp(greyFrom, greyTo, oi / (others.length - 1)) + 0.25) : 0;
        const spec = SPECIALISTS.includes(i);
        const col = spec && g > 0 ? C.teal : grey > 0.5 ? "#A9B2BC" : C.red;
        const sc = appear * (spec ? 1 + 0.25 * g : 1 - 0.15 * grey);
        return (
          <div key={i} style={{ position: "absolute", left: px * w - 40, top: py * mapH - 80, width: 80, height: 90, transform: `scale(${sc})`, transformOrigin: "50% 100%" }}>
            {spec && g > 0 && <div style={{ position: "absolute", left: -40, top: -30, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle, ${C.teal}88 0%, ${C.teal}00 70%)`, opacity: g }} />}
            <svg width={80} height={90} viewBox="0 0 80 90" style={{ position: "absolute", left: 0, top: 0 }}>
              <path d="M 40 88 Q 8 52 8 34 A 32 32 0 0 1 72 34 Q 72 52 40 88 Z" fill={col} />
              <circle cx={40} cy={34} r={18} fill="#fff" />
              {spec && g > 0
                ? <path d="M 30 35 L 38 43 L 51 27" stroke={C.teal} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                : grey > 0.5
                  ? <path d="M 31 25 L 49 43 M 49 25 L 31 43" stroke="#A9B2BC" strokeWidth={6} strokeLinecap="round" />
                  : <><path d="M 26 34 Q 40 20 54 34 Q 40 48 26 34 Z" fill="none" stroke={C.red} strokeWidth={4} /><circle cx={40} cy={34} r={5} fill={C.red} /></>}
            </svg>
          </div>
        );
      })}
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: C.white, display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
        fontFamily: FONT, fontWeight: W.heading, fontSize: 44, color: C.teal, opacity: g,
      }}>
        <svg width={46} height={46} viewBox="0 0 46 46"><circle cx={23} cy={23} r={21} fill={C.teal} /><path d="M 12 24 L 20 32 L 35 15" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
        {legend}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ SpecialistCard: statement + two badges
export const SpecialistCard: React.FC<{ text: string; badges: string[]; start: number; badgeStarts: number[]; t: number; y: number }> = ({ text, badges, start, badgeStarts, t, y }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.4));
  return (
    <div style={{ position: "absolute", left: 50, width: 980, top: y, opacity: a, transform: `translateY(${(1 - a) * 60}px)` }}>
      <div style={{ background: C.white, borderRadius: 30, boxShadow: `0 14px 32px ${C.shadow}`, borderTop: `14px solid ${C.teal}`, padding: "34px 40px 40px" }}>
        <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 56, lineHeight: 1.25, color: C.ink }}>{text}</div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 10 }}>
          {badges.map((b, i) => <Badge key={b} text={b} start={badgeStarts[i]} t={t} />)}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ RecapStrip: label + 6 criteria icons flash, collapse into a badge
export const RecapStrip: React.FC<{ label: string; icons: string[]; badge: string; start: number; collapse: number; end: number; t: number; y: number }> = ({ label, icons, badge, start, collapse, end, t, y }) => {
  if (t < start || t > end + 0.4) return null;
  const a = easeOut(prog(t, start, start + 0.35));
  const out = prog(t, end, end + 0.4);
  const c = easeInOut(prog(t, collapse, collapse + 0.5));
  const b = backOut(prog(t, collapse + 0.45, collapse + 0.85), 2.2);
  const n = icons.length;
  const step = 150;
  return (
    <div style={{ position: "absolute", left: 40, width: 1000, top: y, opacity: a * (1 - out) }}>
      <div style={{ background: C.primary, color: C.white, borderRadius: 30, padding: "24px 34px", boxShadow: `0 14px 32px ${C.shadow}` }}>
        <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 46 }}>{label}</div>
        <div style={{ position: "relative", height: 150, marginTop: 16 }}>
          {icons.map((k, i) => {
            const pop = backOut(prog(t, start + 0.3 + i * 0.22, start + 0.55 + i * 0.22), 2);
            const flash = prog(t, start + 0.3 + i * 0.22, start + 0.75 + i * 0.22);
            const x0 = (1000 - 68 - n * step) / 2 + i * step + 10;
            const x = lerp(x0, (1000 - 68 - 120) / 2, c);
            return (
              <div key={i} style={{
                position: "absolute", left: x, top: 10, width: 120, height: 120, borderRadius: "50%", background: C.white,
                display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pop * (1 - 0.7 * c)})`, opacity: 1 - c,
                boxShadow: flash > 0 && flash < 1 ? `0 0 0 ${10 * Math.sin(Math.PI * flash)}px ${C.teal}88` : "none",
              }}>
                <Icon k={k} />
              </div>
            );
          })}
          {b > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 22, display: "flex", justifyContent: "center" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 16, background: C.teal, borderRadius: 999, padding: "12px 34px 12px 14px", transform: `scale(${b})`,
                fontFamily: FONT, fontWeight: W.heading, fontSize: 54, color: C.white, border: `5px solid ${C.white}`,
              }}>
                <svg width={62} height={62} viewBox="0 0 46 46"><circle cx={23} cy={23} r={21} fill="#fff" /><path d="M 12 24 L 20 32 L 35 15" stroke={C.teal} strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
                {badge}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ ToBeContinued: frozen frame (children), tilt, grain, typed title
export const ToBeContinued: React.FC<{ start: number; t: number; title: string; teaser: string; children: React.ReactNode }> = ({ start, t, title, teaser, children }) => {
  const frame = useCurrentFrame();
  const k = easeOut(prog(t, start, start + 0.5));
  const typed = Math.floor(clamp((t - start - 0.6) * 14, 0, title.length));
  const teaserK = easeOut(prog(t, start + 0.6 + title.length / 14 + 0.2, start + 0.6 + title.length / 14 + 0.7));
  const seed = frame % 8;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#141821" }}>
      <div style={{
        position: "absolute", inset: 0, transform: `rotate(${-3 * k}deg) scale(${1 - 0.1 * k})`, filter: `sepia(${0.45 * k}) saturate(${1 - 0.35 * k}) contrast(${1 + 0.08 * k})`,
        boxShadow: `0 0 0 ${18 * k}px #FBF7EE, 0 30px 60px rgba(0,0,0,0.5)`, overflow: "hidden",
      }}>
        {children}
      </div>
      {/* film grain + flicker */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: 0.22 * k, mixBlendMode: "overlay" }}>
        <filter id={`grain${seed}`}><feTurbulence type="fractalNoise" baseFrequency={0.85} numOctaves={2} seed={seed} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={1080} height={1920} filter={`url(#grain${seed})`} />
      </svg>
      {Array.from({ length: 3 }, (_, i) => {
        const x = rand(Math.floor(frame / 3) * 7 + i) * 1080;
        return <div key={i} style={{ position: "absolute", left: x, top: 0, width: 2, height: 1920, background: "rgba(255,255,255,0.25)", opacity: k }} />;
      })}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)", opacity: k }} />
      {/* title band */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: k }}>
        <div style={{
          display: "inline-block", background: "rgba(11,37,69,0.88)", padding: "26px 46px", borderRadius: 24, fontFamily: FONT, fontWeight: 800,
          fontSize: 88, letterSpacing: 3, color: C.white, minWidth: 900, textAlign: "left", whiteSpace: "pre",
        }}>
          {title.slice(0, typed)}<span style={{ opacity: typed < title.length && frame % 16 < 8 ? 1 : 0 }}>|</span>
        </div>
        <div style={{
          marginTop: 30, fontFamily: FONT, fontWeight: W.heading, fontSize: 56, color: C.white, opacity: teaserK,
          transform: `translateY(${(1 - teaserK) * 30}px)`, textShadow: "0 4px 14px rgba(0,0,0,0.7)",
        }}>{teaser}</div>
      </div>
    </div>
  );
};
