// Pack fronts, PackCard + badges, EvidenceTag, ClueBoard, PreservativeMeter, RxPad, StatCounter.
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode } from "../context";
import type { Pack } from "../episodes/types";
import { C, FONT, HAND, W, backOut, clamp, easeOut, mix, prog } from "../theme";

// ------------------------------------------------------------------ pack FRONT (image if present, else a flat carton)
export const PackFront: React.FC<{ pack: Pack; w: number }> = ({ pack, w }) => {
  const { has } = useEpisode();
  const h = w * 1.3;
  if (has(pack.image)) {
    return <Img src={staticFile(pack.image)} style={{ width: w, height: h, objectFit: "contain", display: "block" }} />;
  }
  const fs = Math.min(w * 0.2, (w * 1.55) / Math.max(5, pack.name.length));
  return (
    <svg width={w} height={h} viewBox="0 0 200 260" style={{ display: "block", overflow: "visible" }}>
      <path d="M 200 14 L 214 4 L 214 252 L 200 260 Z" fill="#D7DDE5" />
      <path d="M 0 14 L 14 4 L 214 4 L 200 14 Z" fill="#EEF2F6" />
      <rect x={0} y={14} width={200} height={246} rx={6} fill="#fff" stroke="#D5DCE4" strokeWidth={2} />
      <rect x={0} y={150} width={200} height={54} fill={pack.band} />
      <rect x={0} y={204} width={200} height={8} fill={pack.band} opacity={0.45} />
      <text x={100} y={92} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={fs * (200 / w)} fill={C.ink}>{pack.name}</text>
      <text x={100} y={122} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={15} fill={C.grey}>Eye Drops</text>
      {/* dropper bottle icon on the band */}
      <g transform="translate(100 177)">
        <rect x={-12} y={-6} width={24} height={26} rx={6} fill="#fff" />
        <rect x={-6} y={-16} width={12} height={12} rx={2} fill="#fff" />
        <path d="M -3 -16 L 0 -26 L 3 -16 Z" fill="#fff" />
      </g>
      <circle cx={170} cy={40} r={9} fill={pack.band} opacity={0.7} />
    </svg>
  );
};

// ------------------------------------------------------------------ Badge + PackCard
export const Badge: React.FC<{ text: string; start: number; t: number }> = ({ text, start, t }) => {
  if (t < start) return null;
  const s = backOut(prog(t, start, start + 0.3), 2.4);
  const tick = prog(t, start + 0.15, start + 0.4);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12, background: C.white, border: `4px solid ${C.teal}`, borderRadius: 999,
      padding: "8px 22px 8px 10px", transform: `scale(${s})`, transformOrigin: "left center", boxShadow: `0 6px 14px ${C.shadow}`,
      fontFamily: FONT, fontWeight: W.bubble, fontSize: 40, color: C.ink, whiteSpace: "nowrap", marginTop: 14,
    }}>
      <svg width={46} height={46} viewBox="0 0 46 46">
        <circle cx={23} cy={23} r={21} fill={C.teal} />
        <path d="M 12 24 L 20 32 L 35 15" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40 * (1 - tick)} />
      </svg>
      {text}
    </div>
  );
};

export const PackCard: React.FC<{ pack: Pack; x: number; y: number; w: number; start: number; t: number; badges?: number[]; tilt?: number }> = ({ pack, x, y, w, start, t, badges = [], tilt = 0 }) => {
  if (t < start) return null;
  const s = backOut(prog(t, start, start + 0.4), 1.6);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <div style={{ transform: `scale(${s}) rotate(${tilt}deg)`, transformOrigin: "50% 80%", filter: `drop-shadow(0 14px 18px ${C.shadow})` }}>
        <PackFront pack={pack} w={w} />
      </div>
      {(pack.claims ?? []).map((c, i) => (badges[i] !== undefined ? <Badge key={c} text={c} start={badges[i]} t={t} /> : null))}
    </div>
  );
};

// ------------------------------------------------------------------ EvidenceTag
export const EvidenceTag: React.FC<{ text: string; start: number; t: number; scale?: number }> = ({ text, start, t, scale = 1 }) => {
  if (t < start) return null;
  const s = t - start;
  const swing = 46 * Math.exp(-4 * s) * Math.cos(9 * s);
  const drop = easeOut(prog(s, 0, 0.25));
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${scale}) translateY(${(1 - drop) * -60}px) rotate(${swing}deg)`, transformOrigin: "20px 0px", opacity: clamp(drop * 3) }}>
      <svg width={320} height={120} viewBox="0 0 320 120" style={{ overflow: "visible" }}>
        <path d="M 20 0 Q 36 10 46 34" stroke="#7A5A2E" strokeWidth={3} fill="none" />
        <path d="M 40 30 L 300 30 Q 312 30 312 42 L 312 102 Q 312 114 300 114 L 40 114 L 14 72 Z" fill={C.manila} stroke="#B8935A" strokeWidth={3} />
        <circle cx={44} cy={72} r={8} fill="#fff" stroke="#B8935A" strokeWidth={3} />
        <text x={176} y={86} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#5B3A1E">{text}</text>
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ ClueBoard (inside the thought bubble)
export const ClueBoard: React.FC<{
  w: number; h: number; t: number; brands: Pack[]; company: string;
  cards: number[]; companyAt: number; strings: number[]; question: number;
}> = ({ w, h, t, brands, company, cards, companyAt, strings, question }) => {
  const pins: [number, number][] = [[w * 0.2, h * 0.14], [w * 0.8, h * 0.14]];
  const target: [number, number] = [w * 0.5, h * 0.72];
  const stringLen = 420;
  const cardW = 150;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          <pattern id="cork" width="22" height="22" patternUnits="userSpaceOnUse">
            <rect width="22" height="22" fill={C.cork} />
            <circle cx="5" cy="6" r="1.8" fill="#A97B4B" /><circle cx="15" cy="15" r="1.4" fill="#E0B98A" /><circle cx="17" cy="4" r="1.2" fill="#9C6E40" />
          </pattern>
        </defs>
        <rect x={0} y={0} width={w} height={h} rx={18} fill="#7A4E2A" />
        <rect x={14} y={14} width={w - 28} height={h - 28} rx={10} fill="url(#cork)" />
      </svg>
      {brands.map((b, i) => {
        const a = backOut(prog(t, cards[i], cards[i] + 0.35), 1.8);
        if (t < cards[i]) return null;
        return (
          <div key={b.name} style={{ position: "absolute", left: pins[i][0] - cardW / 2, top: pins[i][1] - 10, transform: `scale(${a}) rotate(${i ? 5 : -5}deg)`, transformOrigin: "50% 0%" }}>
            <div style={{ background: "#fff", padding: 8, borderRadius: 6, boxShadow: "0 6px 10px rgba(0,0,0,0.3)" }}><PackFront pack={b} w={cardW - 16} /></div>
          </div>
        );
      })}
      {/* company card */}
      {t >= companyAt && (
        <div style={{
          position: "absolute", left: target[0] - 170, top: target[1] - 10, width: 340, padding: "14px 0", textAlign: "center", background: "#FFF8E1",
          fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink, borderRadius: 6, boxShadow: "0 6px 10px rgba(0,0,0,0.3)",
          transform: `scale(${backOut(prog(t, companyAt, companyAt + 0.35), 1.8)}) rotate(-2deg)`,
        }}>{company}</div>
      )}
      {/* red strings + pins on top */}
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {pins.map((p, i) => {
          const k = prog(t, strings[i], strings[i] + 0.7);
          const d = `M ${p[0]} ${p[1]} Q ${(p[0] + target[0]) / 2} ${(p[1] + target[1]) / 2 + 60} ${target[0]} ${target[1]}`;
          return k > 0 ? <path key={i} d={d} stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={stringLen} strokeDashoffset={stringLen * (1 - k)} /> : null;
        })}
        {pins.map((p, i) => (t >= cards[i] ? <circle key={`p${i}`} cx={p[0]} cy={p[1]} r={11} fill={C.red} stroke="#7A1010" strokeWidth={3} /> : null))}
        {t >= strings[0] && <circle cx={target[0]} cy={target[1]} r={11} fill={C.red} stroke="#7A1010" strokeWidth={3} />}
      </svg>
      {/* "?" card */}
      {t >= question && (() => {
        const s = t - question;
        const y = -200 + 200 * Math.min(1, easeOut(s / 0.3)) - (s > 0.3 ? 30 * Math.exp(-8 * (s - 0.3)) * Math.abs(Math.sin(14 * (s - 0.3))) : 0);
        return (
          <div style={{
            position: "absolute", left: w - 150, top: h - 190 + y, width: 110, height: 130, background: "#fff", borderRadius: 8, textAlign: "center",
            fontFamily: FONT, fontWeight: 800, fontSize: 100, lineHeight: "130px", color: C.red, boxShadow: "0 8px 14px rgba(0,0,0,0.35)", transform: "rotate(8deg)",
          }}>?</div>
        );
      })()}
    </div>
  );
};

// ------------------------------------------------------------------ PreservativeMeter
export const PreservativeMeter: React.FC<{ label: string; start: number; t: number; x: number; y: number; w: number }> = ({ label, start, t, x, y, w }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.3));
  const k = easeOut(prog(t, start + 0.3, start + 1.3));
  const frac = 0.9 - 0.72 * k;
  const col = mix(C.red, C.teal, k);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, opacity: a, background: C.white, borderRadius: 26, padding: "18px 26px", boxShadow: `0 10px 22px ${C.shadow}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, color: C.ink }}>
        <svg width={64} height={40} viewBox="0 0 64 40">
          <path d="M 2 20 Q 32 -8 62 20 Q 32 48 2 20 Z" fill="#fff" stroke={C.ink} strokeWidth={4} />
          <circle cx={32} cy={20} r={10} fill={C.accent} /><circle cx={32} cy={20} r={4} fill={C.ink} />
        </svg>
        {label}
      </div>
      <div style={{ marginTop: 14, height: 34, borderRadius: 17, background: "#E6EBF1", overflow: "hidden" }}>
        <div style={{ width: `${frac * 100}%`, height: "100%", borderRadius: 17, background: col }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT, fontWeight: W.body, fontSize: 30, color: C.grey, marginTop: 6 }}>
        <span>Low</span><span>High</span>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ RxPad
export const RxPad: React.FC<{ header: string; product: string; start: number; write: number; writeEnd: number; tick: number; t: number; x: number; y: number }> = ({ header, product, start, write, writeEnd, tick, t, x, y }) => {
  if (t < start) return null;
  const a = easeOut(prog(t, start, start + 0.4));
  const wk = prog(t, write, writeEnd);
  const tk = prog(t, tick, tick + 0.35);
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: 700, height: 400, background: "#FFFEF8", borderRadius: 18,
      boxShadow: "0 18px 40px rgba(0,0,0,0.35)", transform: `translateY(${(1 - a) * 300}px) rotate(-3deg)`, opacity: a, overflow: "hidden",
    }}>
      <div style={{ height: 22, background: C.primary }} />
      <div style={{ position: "absolute", left: 40, top: 46, fontFamily: "Georgia, serif", fontWeight: 700, fontStyle: "italic", fontSize: 92, color: C.primary }}>{header}</div>
      {[190, 262, 334].map((ly) => <div key={ly} style={{ position: "absolute", left: 40, right: 40, top: ly, height: 3, background: "#DDE4EE" }} />)}
      <div style={{ position: "absolute", left: 60, top: 150, fontFamily: HAND, fontWeight: 700, fontSize: 108, color: "#1B3A8C", whiteSpace: "nowrap", clipPath: `inset(0 ${100 - wk * 100}% 0 0)` }}>{product}</div>
      {tk > 0 && (
        <svg width={120} height={120} viewBox="0 0 120 120" style={{ position: "absolute", right: 34, top: 150, transform: `scale(${backOut(tk, 2)})` }}>
          <circle cx={60} cy={60} r={52} fill={C.teal} />
          <path d="M 32 62 L 52 82 L 90 40" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ StatCounter
export const StatCounter: React.FC<{ value: number; suffix: string; text: string; start: number; end: number; textAt: number; t: number; y: number }> = ({ value, suffix, text, start, end, textAt, t, y }) => {
  if (t < start) return null;
  const n = Math.round(value * easeOut(prog(t, start, end)));
  const a = easeOut(prog(t, start, start + 0.25));
  const b = easeOut(prog(t, textAt, textAt + 0.45));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", opacity: a }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 200, lineHeight: 1, color: C.primary, textShadow: "0 8px 0 rgba(255,255,255,0.8)" }}>
        {n}<span style={{ color: C.accent }}>{suffix}</span>
      </div>
      <div style={{ marginTop: 18, fontFamily: FONT, fontWeight: W.bubble, fontSize: 46, lineHeight: 1.3, color: C.ink, opacity: b, transform: `translateY(${(1 - b) * 30}px)` }}>{text}</div>
    </div>
  );
};
