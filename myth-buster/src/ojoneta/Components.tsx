// OJONETA-specific components: MoodCloud, SuccessMeter, DoctorFunnel, Checklist (ProfileChecklist / StepsChecklist),
// VisitTracker, MergeToFactory, PriceBars, DoubtCard, AnswerCard, VisionTimeline, ColdChainJourney, ChillerBox,
// Lightbulb, InfinityBadge, ProductCard. All times in seconds (global clock), all text passed in from the JSON.
import React from "react";
import { C, FONT, W, backOut, clamp, easeInOut, easeOut, lerp, mix, prog, rand } from "../theme";
import { PackFront } from "../components/Evidence";
import type { Pack } from "../episodes/types";

export const OJ = { ice: "#8ECAE6", pink: "#F4A6B8", gold: "#F2C14E" };

const card = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  background: C.white, borderRadius: 30, boxShadow: `0 14px 32px ${C.shadow}`, ...extra,
});

// ------------------------------------------------------------------ MoodCloud (rain cloud → sun)
export const MoodCloud: React.FC<{ x: number; y: number; t: number; clear: number; scale?: number }> = ({ x, y, t, clear, scale = 1 }) => {
  const c = easeInOut(clear);
  return (
    <svg width={360 * scale} height={320 * scale} viewBox="-180 -160 360 320" style={{ position: "absolute", left: x - 180 * scale, top: y - 160 * scale, overflow: "visible" }}>
      {/* sun behind */}
      <g opacity={c} transform={`scale(${0.5 + 0.5 * c}) rotate(${t * 20})`}>
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-6} y={-130} width={12} height={36} rx={6} fill={OJ.gold} transform={`rotate(${i * 30})`} />)}
        <circle r={78} fill={OJ.gold} />
        <circle r={60} fill="#F7D774" />
      </g>
      {/* rain cloud drifting away */}
      <g opacity={1 - c} transform={`translate(${c * 160} ${-c * 40})`}>
        {Array.from({ length: 9 }, (_, i) => {
          const ph = ((t * 1.6 + rand(i) * 2) % 1);
          return <line key={i} x1={-90 + i * 22} y1={40 + ph * 90} x2={-96 + i * 22} y2={60 + ph * 90} stroke="#6FA8DC" strokeWidth={6} strokeLinecap="round" opacity={1 - ph} />;
        })}
        <g fill={mix("#7D8794", "#E6EBF1", c)}>
          <circle cx={-60} cy={0} r={52} /><circle cx={0} cy={-30} r={70} /><circle cx={66} cy={0} r={54} />
          <rect x={-110} y={0} width={230} height={52} rx={26} />
        </g>
      </g>
    </svg>
  );
};

// ------------------------------------------------------------------ SuccessMeter (deflating gauge on a tablet)
export const SuccessMeter: React.FC<{ x: number; y: number; start: number; t: number; label: string }> = ({ x, y, start, t, label }) => {
  if (t < start) return null;
  const a = backOut(prog(t, start, start + 0.4), 1.6);
  const k = easeInOut(prog(t, start + 0.4, start + 1.8));
  const val = 0.8 - 0.68 * k; // 0..1
  const ang = -90 + val * 180;
  const col = mix("#13A89E", C.red, k);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 380, height: 300, transform: `scale(${a})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", inset: 0, background: "#1E2430", borderRadius: 34, boxShadow: "0 16px 30px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 18, top: 18, right: 18, bottom: 18, background: "#F5F7FA", borderRadius: 20 }} />
      <svg width={380} height={300} viewBox="0 0 380 300" style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 80 200 A 110 110 0 0 1 300 200" stroke="#DCE3EC" strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d="M 80 200 A 110 110 0 0 1 300 200" stroke={col} strokeWidth={26} fill="none" strokeLinecap="round" strokeDasharray={346} strokeDashoffset={346 * (1 - val)} />
        <line x1={190} y1={200} x2={190 + Math.sin((ang * Math.PI) / 180) * 92} y2={200 - Math.cos((ang * Math.PI) / 180) * 92} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <circle cx={190} cy={200} r={12} fill={C.ink} />
        <path d={`M 316 92 l 0 ${30 * k} l -12 -12 m 12 12 l 12 -12`} stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" opacity={k} />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 222, textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize: 40, color: C.ink }}>{label}</div>
    </div>
  );
};

// ------------------------------------------------------------------ DoctorFunnel (20 icons, most fade, 3 glow)
const DocIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={80} height={90} viewBox="0 0 80 90">
    <circle cx={40} cy={26} r={18} fill={color} />
    <path d="M 10 86 Q 10 52 40 50 Q 70 52 70 86 Z" fill={color} />
    <rect x={36} y={60} width={8} height={20} fill="#fff" /><rect x={30} y={66} width={20} height={8} fill="#fff" />
  </svg>
);
export const DoctorFunnel: React.FC<{ x: number; y: number; start: number; fade: number; glow: number; t: number }> = ({ x, y, start, fade, glow, t }) => {
  if (t < start) return null;
  const chosen = [6, 12, 17];
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 600, height: 470 }}>
      {Array.from({ length: 20 }, (_, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        const appear = backOut(prog(t, start + i * 0.03, start + i * 0.03 + 0.3), 2);
        const isC = chosen.includes(i);
        const f = easeOut(prog(t, fade + (i % 7) * 0.05, fade + 0.5 + (i % 7) * 0.05));
        const g = isC ? easeOut(prog(t, glow, glow + 0.4)) : 0;
        const opacity = isC ? 1 : 1 - 0.85 * f;
        return (
          <div key={i} style={{ position: "absolute", left: col * 120 + 20, top: row * 115, transform: `scale(${appear * (1 + 0.25 * g)})`, opacity }}>
            {g > 0 && <div style={{ position: "absolute", left: -14, top: -12, width: 108, height: 112, borderRadius: "50%", background: `radial-gradient(circle, ${OJ.gold}cc 0%, ${OJ.gold}00 70%)`, opacity: g }} />}
            <DocIcon color={isC && g > 0 ? C.teal : mix(C.primary, "#B8C2CE", f * (isC ? 0 : 1))} />
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ Checklist icons
export const Icon: React.FC<{ k: string; color?: string }> = ({ k, color = C.primary }) => {
  const s = { stroke: color, strokeWidth: 6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={62} height={62} viewBox="0 0 62 62">
      {k === "gauge" && <><path d="M 8 44 A 23 23 0 0 1 54 44" {...s} /><line x1={31} y1={44} x2={20} y2={30} {...s} /></>}
      {k === "eye" && <><path d="M 4 31 Q 31 6 58 31 Q 31 56 4 31 Z" {...s} /><circle cx={31} cy={31} r={8} fill={color} /></>}
      {k === "rx" && <text x={31} y={44} textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" fontWeight={700} fontSize={36} fill={color}>Rx</text>}
      {k === "people" && <><circle cx={22} cy={20} r={9} {...s} /><circle cx={42} cy={20} r={9} {...s} /><path d="M 6 52 Q 22 32 38 52 M 26 52 Q 42 32 58 52" {...s} /></>}
      {k === "chart" && <><path d="M 8 54 L 54 54" {...s} /><rect x={14} y={34} width={8} height={18} fill={color} /><rect x={28} y={22} width={8} height={30} fill={color} /><rect x={42} y={12} width={8} height={40} fill={color} /></>}
      {k === "calendar" && <><rect x={8} y={12} width={46} height={42} rx={6} {...s} /><path d="M 8 24 L 54 24 M 20 6 L 20 16 M 42 6 L 42 16" {...s} /></>}
    </svg>
  );
};

const Tick: React.FC<{ k: number; size?: number }> = ({ k, size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 52 52" style={{ transform: `scale(${backOut(k, 2)})`, flex: "none" }}>
    <circle cx={26} cy={26} r={24} fill={C.teal} />
    <path d="M 14 27 L 23 36 L 39 18" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - clamp(k * 1.5))} />
  </svg>
);

/** A card with a title and rows that slide in and tick. `numbers` = first row number (①…), icons optional. */
export const Checklist: React.FC<{
  title: string; rows: { text: string; sub?: string; icon?: string }[]; rowStarts: number[]; subStarts?: number[]; t: number;
  start: number; x: number; y: number; w: number; firstNumber?: number; rowSize?: number; accent?: string;
}> = ({ title, rows, rowStarts, subStarts = [], t, start, x, y, w, firstNumber = 1, rowSize = 42, accent = C.primary }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.4));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, ...card({ overflow: "hidden" }) }}>
      <div style={{ background: accent, color: C.white, fontFamily: FONT, fontWeight: W.heading, fontSize: 52, padding: "22px 34px", lineHeight: 1.2 }}>{title}</div>
      <div style={{ padding: "18px 26px 24px" }}>
        {rows.map((r, i) => {
          const st = rowStarts[i];
          if (t < st) return null;
          const k = easeOut(prog(t, st, st + 0.4));
          const tk = prog(t, st + 0.35, st + 0.75);
          const sk = subStarts[i] !== undefined && r.sub ? easeOut(prog(t, subStarts[i], subStarts[i] + 0.4)) : 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 0", borderTop: i ? `2px solid ${C.line}` : "none", opacity: k, transform: `translateX(${(1 - k) * 80}px)` }}>
              <div style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: C.accent, color: C.white, fontFamily: FONT, fontWeight: 800, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center" }}>{firstNumber + i}</div>
              {r.icon && <div style={{ flex: "none" }}><Icon k={r.icon} /></div>}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: FONT, fontWeight: W.bubble, fontSize: rowSize, lineHeight: 1.25, color: C.ink }}>{r.text}</div>
                {r.sub && <div style={{ fontFamily: FONT, fontWeight: W.body, fontSize: 40, color: C.grey, fontStyle: "italic", opacity: sk, marginTop: 4 }}>({r.sub})</div>}
              </div>
              <Tick k={tk} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
export const ProfileChecklist = Checklist;
export const StepsChecklist = Checklist;

// ------------------------------------------------------------------ VisitTracker (7 dots; dot 7 → gold trophy)
export const VisitTracker: React.FC<{ x: number; y: number; w: number; start: number; fill: number; fillEnd: number; trophyAt: number; t: number; label: string; trophy: string }> = ({ x, y, w, start, fill, fillEnd, trophyAt, t, label, trophy }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.4));
  const n = 7;
  const step = (w - 120) / (n - 1);
  const filled = (fillEnd > fill) ? prog(t, fill, fillEnd) * n : 0;
  const tr = backOut(prog(t, trophyAt, trophyAt + 0.5), 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 300, opacity: a, ...card({ padding: 0 }) }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 18, textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize: 42, color: C.ink }}>{label}</div>
      <svg width={w} height={300} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <line x1={60} y1={150} x2={w - 60} y2={150} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
        <line x1={60} y1={150} x2={60 + clamp((filled - 1) / (n - 1)) * (w - 120)} y2={150} stroke={C.teal} strokeWidth={10} strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => {
          const on = clamp(filled - i);
          const cx = 60 + i * step;
          if (i === n - 1 && tr > 0) return null;
          return (
            <g key={i} transform={`translate(${cx} 150) scale(${1 + 0.25 * Math.sin(Math.PI * on)})`}>
              <circle r={34} fill={on > 0.5 ? C.teal : C.white} stroke={on > 0.5 ? C.teal : "#B8C2CE"} strokeWidth={6} />
              <text y={13} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={on > 0.5 ? C.white : "#8A96A6"}>{i + 1}</text>
            </g>
          );
        })}
        {tr > 0 && (
          <g transform={`translate(${60 + (n - 1) * step} 146) scale(${tr})`}>
            <circle r={62} fill={OJ.gold} opacity={0.3} />
            <path d="M -30 -40 L 30 -40 L 26 -6 Q 0 22 -26 -6 Z" fill={OJ.gold} stroke="#B8891F" strokeWidth={4} />
            <path d="M -30 -32 Q -52 -30 -44 -12 Q -38 -2 -24 -6 M 30 -32 Q 52 -30 44 -12 Q 38 -2 24 -6" stroke="#B8891F" strokeWidth={6} fill="none" />
            <rect x={-8} y={10} width={16} height={18} fill="#B8891F" /><rect x={-24} y={26} width={48} height={12} rx={4} fill="#B8891F" />
          </g>
        )}
      </svg>
      {tr > 0 && <div style={{ position: "absolute", right: 0, width: 200, top: 232, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#B8891F", transform: `scale(${tr})` }}>{trophy}</div>}
    </div>
  );
};

// ------------------------------------------------------------------ MergeToFactory
export const MergeToFactory: React.FC<{ start: number; end: number; t: number; y: number; mankind: string; company: string; caption: string }> = ({ start, end, t, y, mankind, company, caption }) => {
  if (t < start) return null;
  const k = easeInOut(prog(t, start + 0.5, end - 0.5));
  const fac = backOut(prog(t, end - 0.6, end), 1.6);
  const blocks = [mankind, company, company, company, company];
  const from = [[540, 0], [170, 170], [910, 170], [250, 360], [830, 360]];
  return (
    <div style={{ position: "absolute", left: 0, top: y, width: 1080, height: 640 }}>
      {blocks.map((b, i) => {
        const appear = backOut(prog(t, start + i * 0.1, start + i * 0.1 + 0.35), 2);
        const [fx, fy] = from[i];
        const cx = lerp(fx, 540, k), cy = lerp(fy + 60, 330, k);
        const sc = appear * (1 - 0.7 * k);
        return (
          <div key={i} style={{
            position: "absolute", left: cx - 150, top: cy - 50, width: 300, height: 100, borderRadius: 22, transform: `scale(${sc})`, opacity: 1 - prog(t, end - 0.4, end),
            background: i === 0 ? C.primary : "#9AA5B4", color: C.white, fontFamily: FONT, fontWeight: W.heading, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 10px 20px ${C.shadow}`,
          }}>{b}</div>
        );
      })}
      {fac > 0 && (
        <div style={{ position: "absolute", left: 340, top: 160, width: 400, transform: `scale(${fac})`, textAlign: "center" }}>
          <svg width={400} height={300} viewBox="0 0 400 300">
            <rect x={60} y={40} width={44} height={130} fill="#7A8796" /><rect x={130} y={70} width={36} height={100} fill="#7A8796" />
            {[0, 1].map((i) => <circle key={i} cx={82 + i * 66 + Math.sin(t * 2 + i) * 6} cy={24 - i * 10 - ((t * 20) % 20)} r={16 + i * 4} fill="#D5DCE4" opacity={0.8} />)}
            <path d="M 40 290 L 40 160 L 140 110 L 140 160 L 240 110 L 240 160 L 340 110 L 360 110 L 360 290 Z" fill="#5E6B7A" />
            {[80, 160, 240, 310].map((x) => <rect key={x} x={x} y={200} width={36} height={36} rx={4} fill={OJ.gold} opacity={0.85} />)}
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 56, color: C.ink, marginTop: 6 }}>{caption}</div>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ PriceBars (no figures)
export const PriceBars: React.FC<{ start: number; t: number; y: number; competitor: string; product: string }> = ({ start, t, y, competitor, product }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.3));
  const g1 = easeOut(prog(t, start + 0.2, start + 1.0));
  const g2 = easeOut(prog(t, start + 0.9, start + 1.7));
  const bar = (label: string, frac: number, color: string, k: number) => (
    <div style={{ marginTop: 22 }}>
      <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 44, color: C.ink, marginBottom: 8 }}>{label}</div>
      <div style={{ height: 70, borderRadius: 18, background: "#EEF2F6" }}>
        <div style={{ width: `${frac * k * 100}%`, height: "100%", borderRadius: 18, background: color }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: a, padding: "16px 34px 34px", ...card() }}>
      {bar(competitor, 1, "#A7B1BE", g1)}
      {bar(product, 0.5, C.teal, g2)}
    </div>
  );
};

// ------------------------------------------------------------------ InfinityBadge
export const InfinityBadge: React.FC<{ start: number; t: number; x: number; y: number; text: string }> = ({ start, t, x, y, text }) => {
  if (t < start) return null;
  const s = backOut(prog(t, start, start + 0.4), 2);
  const d = 1 - prog(t, start + 0.2, start + 1.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 16, transform: `scale(${s})`, transformOrigin: "left center", padding: "14px 30px 14px 18px", ...card({ borderRadius: 999 }) }}>
      <svg width={110} height={60} viewBox="0 0 110 60">
        <path d="M 55 30 C 40 6 10 6 10 30 C 10 54 40 54 55 30 C 70 6 100 6 100 30 C 100 54 70 54 55 30 Z" stroke={C.teal} strokeWidth={9} fill="none" strokeDasharray={300} strokeDashoffset={300 * d} strokeLinecap="round" />
      </svg>
      <span style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 42, color: C.ink, whiteSpace: "nowrap" }}>{text}</span>
    </div>
  );
};

// ------------------------------------------------------------------ DoubtCard / AnswerCard
const GentleEye: React.FC = () => (
  <svg width={90} height={60} viewBox="0 0 90 60">
    <path d="M 4 30 Q 45 -6 86 30 Q 45 66 4 30 Z" fill="#FFF3F6" stroke={OJ.pink} strokeWidth={5} />
    <path d="M 18 26 q 8 4 14 0 M 60 34 q 6 -4 12 0" stroke={OJ.pink} strokeWidth={3} fill="none" />
    <circle cx={45} cy={30} r={13} fill="#6B4E3D" /><circle cx={45} cy={30} r={6} fill="#1E1A18" /><circle cx={49} cy={26} r={3} fill="#fff" />
  </svg>
);
const Snowflake: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = OJ.ice }) => (
  <svg width={size} height={size} viewBox="-35 -35 70 70">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke={color} strokeWidth={6} strokeLinecap="round">
        <line x1={0} y1={-30} x2={0} y2={30} /><path d="M -9 -21 L 0 -12 L 9 -21 M -9 21 L 0 12 L 9 21" fill="none" />
      </g>
    ))}
  </svg>
);
export { Snowflake };

export const DoubtCard: React.FC<{ text: string; start: number; t: number; y: number; icon: "eye" | "snow" }> = ({ text, start, t, y, icon }) => {
  if (t < start) return null;
  const k = prog(t, start, start + 0.18);
  const shake = t > start + 0.18 && t < start + 0.5 ? Math.sin((t - start) * 70) * 8 * (1 - prog(t, start + 0.18, start + 0.5)) : 0;
  return (
    <div style={{
      position: "absolute", left: 60, right: 60, top: y, display: "flex", alignItems: "center", gap: 22, padding: "22px 30px",
      border: `7px solid ${C.red}`, transform: `translateX(${shake}px) scale(${lerp(1.6, 1, easeOut(k))}) rotate(${lerp(-6, -1.5, k)}deg)`, opacity: clamp(k * 3), ...card(),
    }}>
      {icon === "eye" ? <GentleEye /> : <Snowflake />}
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: C.red, lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};

export const AnswerCard: React.FC<{ text: string; start: number; t: number; y: number }> = ({ text, start, t, y }) => {
  if (t < start) return null;
  const k = easeOut(prog(t, start, start + 0.45));
  return (
    <div style={{
      position: "absolute", left: 60, right: 60, top: y, padding: "24px 32px", border: `7px solid ${C.teal}`, opacity: k, transform: `translateY(${(1 - k) * -60}px)`,
      fontFamily: FONT, fontWeight: W.heading, fontSize: 46, lineHeight: 1.3, color: C.ink, ...card(),
    }}>{text}</div>
  );
};

// ------------------------------------------------------------------ VisionTimeline
export const VisionTimeline: React.FC<{ start: number; t: number; y: number; label: string; note?: string; noteAt?: number }> = ({ start, t, y, label, note, noteAt = 1e9 }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.3));
  const k = easeInOut(prog(t, start + 0.3, start + 2.0));
  const nk = backOut(prog(t, noteAt, noteAt + 0.4), 2);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, opacity: a, padding: "22px 30px 30px", ...card() }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT, fontWeight: W.heading, fontSize: 44, color: C.ink }}>
        <svg width={70} height={44} viewBox="0 0 70 44"><path d="M 3 22 Q 35 -6 67 22 Q 35 50 3 22 Z" fill="#fff" stroke={C.accent} strokeWidth={5} /><circle cx={35} cy={22} r={10} fill={C.accent} /></svg>
        {label}
      </div>
      <div style={{ position: "relative", height: 60, marginTop: 18, borderRadius: 30, background: "#EEF2F6" }}>
        <div style={{ width: `${(0.25 + 0.75 * k) * 100}%`, height: "100%", borderRadius: 30, background: `linear-gradient(90deg, ${OJ.pink}, ${mix(OJ.pink, C.teal, k)})` }} />
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: `${(i + 1) * 10}%`, top: 14, width: 4, height: 32, background: "#fff", opacity: 0.7 }} />)}
        <div style={{ position: "absolute", left: `calc(${(0.25 + 0.75 * k) * 100}% - 34px)`, top: -8, fontSize: 60, lineHeight: "76px", color: C.white }}>›</div>
      </div>
      {note && nk > 0 && (
        <div style={{ display: "inline-block", marginTop: 22, padding: "8px 24px", borderRadius: 999, background: "#FFF3E0", border: `4px solid ${C.amber}`, fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, color: C.ink, transform: `scale(${nk})`, transformOrigin: "left center" }}>{note}</div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ ColdChainJourney
const StopIcon: React.FC<{ i: number }> = ({ i }) => {
  const s = { stroke: C.primary, strokeWidth: 5, fill: "none", strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  return (
    <svg width={70} height={70} viewBox="0 0 70 70">
      {i === 0 && <path d="M 6 62 L 6 30 L 24 20 L 24 30 L 42 20 L 42 30 L 64 18 L 64 62 Z" {...s} />}
      {i === 1 && <><rect x={8} y={14} width={54} height={46} rx={6} {...s} /><circle cx={35} cy={37} r={13} {...s} /><path d="M 35 30 L 35 37 L 41 41" {...s} /></>}
      {i === 2 && <><rect x={8} y={22} width={54} height={38} rx={4} {...s} /><path d="M 8 32 L 62 32" {...s} /><path d="M 26 12 L 35 20 L 44 12" {...s} /></>}
      {i === 3 && <><path d="M 6 30 L 64 30 L 58 14 L 12 14 Z" {...s} /><rect x={10} y={30} width={50} height={30} {...s} /><rect x={28} y={42} width={14} height={18} {...s} /></>}
    </svg>
  );
};
export const ColdChainJourney: React.FC<{ stops: string[]; starts: number[]; t: number; y: number; start: number }> = ({ stops, starts, t, y, start }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.4));
  const rowH = 150;
  // snowflake position: between stops by time
  let pos = 0;
  for (let i = 0; i < starts.length; i++) {
    if (t >= starts[i]) pos = i;
    if (i > 0 && t > starts[i] - 0.6 && t < starts[i]) pos = i - 1 + easeInOut(prog(t, starts[i] - 0.6, starts[i]));
  }
  if (t < starts[0]) pos = -0.6 + 0.6 * easeOut(prog(t, starts[0] - 0.6, starts[0]));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, height: rowH * stops.length + 40, opacity: a, ...card({ background: "#F2FAFD", border: `4px solid ${OJ.ice}` }) }}>
      <div style={{ position: "absolute", left: 82, top: 60, width: 8, height: rowH * (stops.length - 1), background: OJ.ice, borderRadius: 4 }} />
      {stops.map((s, i) => {
        const k = easeOut(prog(t, starts[i], starts[i] + 0.35));
        return (
          <div key={i} style={{ position: "absolute", left: 140, top: 20 + i * rowH, height: rowH - 20, right: 20, display: "flex", alignItems: "center", gap: 18, opacity: 0.35 + 0.65 * k }}>
            <StopIcon i={i} />
            <div style={{ flex: 1, fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, lineHeight: 1.2, color: C.ink }}>{s}</div>
            <Tick k={prog(t, starts[i] + 0.2, starts[i] + 0.6)} size={56} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 86 - 38, top: 60 + pos * rowH - 38, transform: `rotate(${t * 60}deg)` }}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: C.white, boxShadow: `0 0 24px ${OJ.ice}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Snowflake size={60} color="#3A9BC8" /></div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ ChillerBox → pharmacy fridge
export const ChillerBox: React.FC<{ t: number; open: number; slide: number; close: number; pack: Pack }> = ({ t, open, slide, close, pack }) => {
  const o = easeOut(prog(t, open, open + 0.5));
  const fridgeDoor = 1 - easeInOut(prog(t, close, close + 0.5));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {/* fridge (right) */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <rect x={640} y={760} width={380} height={760} rx={22} fill="#E9EEF3" stroke="#B8C2CE" strokeWidth={6} />
        <rect x={662} y={782} width={336} height={716} rx={12} fill="#DFF1F8" />
        {[960, 1140, 1320].map((y) => <rect key={y} x={662} y={y} width={336} height={10} fill="#B8D8E6" />)}
        {/* door swings: drawn as a panel whose width shrinks toward the hinge on the right */}
        <rect x={1020 - 380 * (1 - fridgeDoor * 0.85)} y={760} width={380 * (1 - fridgeDoor * 0.85)} height={760} rx={22} fill="#F4F7FA" stroke="#B8C2CE" strokeWidth={6} />
        <rect x={1020 - 380 * (1 - fridgeDoor * 0.85) + 24} y={1080} width={14} height={120} rx={6} fill="#9AA5B4" opacity={1 - fridgeDoor} />
      </svg>
      {/* chiller box (left, on the floor/counter) */}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {o > 0 && Array.from({ length: 10 }, (_, i) => {
          const ph = ((t * 0.7 + rand(i)) % 1);
          return <circle key={i} cx={150 + rand(i + 3) * 300 + Math.sin(t + i) * 20} cy={1280 - ph * 260} r={30 + rand(i) * 30} fill={OJ.ice} opacity={o * 0.45 * (1 - ph)} />;
        })}
        <rect x={110} y={1300} width={380} height={230} rx={24} fill={OJ.ice} stroke="#5FA8C9" strokeWidth={6} />
        <rect x={110} y={1300} width={380} height={40} rx={14} fill="#B9E0F0" />
        <path d={`M 110 1300 L 490 1300 L ${490 - 0} ${1300 - 40 - 200 * o} L 110 ${1300 - 40 - 40 * (1 - o)} Z`} fill="#BFE3F2" stroke="#5FA8C9" strokeWidth={6} opacity={0.95} />
        <g transform="translate(300 1430)"><Snowflake size={80} color="#fff" /></g>
      </svg>
      {/* two samples slide from the chiller into the fridge */}
      {[0, 1].map((i) => {
        const k = easeInOut(prog(t, slide + i * 0.5, slide + i * 0.5 + 0.9));
        if (t < slide + i * 0.5 - 0.05) return null;
        const x = lerp(240 + i * 90, 720 + i * 120, k);
        const yy = lerp(1230, 1010, k) - Math.sin(k * Math.PI) * 180;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: yy, transform: `rotate(${(1 - k) * -12}deg)`, filter: `drop-shadow(0 8px 12px ${C.shadow})`, opacity: fridgeDoor > 0.2 || k < 1 ? 1 : 0.4 }}>
            <PackFront pack={pack} w={110} />
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ Lightbulb
export const Lightbulb: React.FC<{ x: number; y: number; start: number; t: number }> = ({ x, y, start, t }) => {
  if (t < start) return null;
  const s = backOut(prog(t, start, start + 0.4), 2.2);
  const g = 0.75 + 0.25 * Math.sin((t - start) * 5);
  return (
    <svg width={300} height={340} viewBox="-150 -170 300 340" style={{ position: "absolute", left: x - 150, top: y - 170, overflow: "visible", transform: `scale(${s})` }}>
      <circle r={130} fill={OJ.gold} opacity={0.25 * g} />
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-5} y={-150} width={10} height={34} rx={5} fill={OJ.gold} transform={`rotate(${i * 36 - 90 + 18})`} opacity={g} />)}
      <path d="M -52 -10 C -76 -60 -40 -110 0 -110 C 40 -110 76 -60 52 -10 C 40 10 30 20 28 44 L -28 44 C -30 20 -40 10 -52 -10 Z" fill={OJ.gold} stroke="#C99A1E" strokeWidth={6} />
      <path d="M -14 40 L -14 0 L 0 14 L 14 0 L 14 40" stroke="#fff" strokeWidth={5} fill="none" />
      <rect x={-30} y={48} width={60} height={16} rx={6} fill="#8A96A6" /><rect x={-26} y={68} width={52} height={14} rx={6} fill="#8A96A6" />
      <path d="M -26 -60 Q -20 -86 6 -90" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
    </svg>
  );
};

// ------------------------------------------------------------------ ProductCard (name + molecule + chips)
export const ProductCard: React.FC<{ start: number; chipStarts: number[]; t: number; y: number; pack: Pack; name: string; molecule: string; chips: string[] }> = ({ start, chipStarts, t, y, pack, name, molecule, chips }) => {
  if (t < start) return null;
  const k = backOut(prog(t, start, start + 0.45), 1.5);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", gap: 26, alignItems: "center", padding: "24px 28px", transform: `scale(${k})`, ...card({ border: `5px solid ${C.teal}` }) }}>
      <div style={{ flex: "none" }}><PackFront pack={pack} w={190} /></div>
      <div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 72, color: C.primary, lineHeight: 1.05 }}>{name}</div>
        <div style={{ fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, color: C.ink, lineHeight: 1.25, marginTop: 8 }}>{molecule}</div>
        <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
          {chips.map((c, i) => {
            const s = backOut(prog(t, chipStarts[i], chipStarts[i] + 0.3), 2);
            return t >= chipStarts[i] ? <span key={c} style={{ transform: `scale(${s})`, display: "inline-block", padding: "8px 26px", borderRadius: 999, background: C.teal, color: C.white, fontFamily: FONT, fontWeight: W.bubble, fontSize: 42 }}>{c}</span> : null;
          })}
        </div>
      </div>
    </div>
  );
};
