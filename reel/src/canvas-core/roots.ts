// ROOTS MANKIND — "Ek sawaal. Do jawab." A 60 s vertical training reel: the same doctor, the same
// question, two medical reps. Left half = the wrong way (ingredient dump, patience drains to zero);
// right half = the right way (one-line difference tied to the patient's condition, doctor says yes).
// Every scene time comes from src/timings.ts. The voice-over is baked into rootsVoice.ts by tools/prepare.mjs.
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { mixSfx, type SfxCue } from "./music/sfxMix";
import { decodePcm16, resample, mixNarration } from "./voice";
import { VO_PCM, VO_SAMPLE_RATE } from "./rootsVoice";
import { PACKS } from "./rootsPacks";
import { T, FPS, DURATION_FRAMES } from "../timings";
import {
  C, font, registerFont, clamp, lerp, prog, ease, easeOut, spring, layer, rr, wrap, typeText, logo, clinic,
  doctor, rahul, meter, tag, bubble, toothNerve, toothSeal, pack, type DocState, type RahulState,
} from "./rootsKit";

registerFont();
const W = 1080, H = 1920, HALF = 540;

// ---------------------------------------------------------------- script
const ASK = "Thermokind-F aur Advance mein fark kya hai?";
const INGREDIENTS = ["Potassium nitrate 5%…", "Sodium monofluoro- phosphate…", "Triclosan…", "CSPS…", "Bio-active glass…", "SLS-free…", "Vegan…", "Foaming…", "dono sensitivity ke liye hain sir…"];
const NEXT = "Table par rakh do. Next.";
const PART1 = "Sir, Thermokind-F nerve ko shaant karta hai — nayi sensitivity ke liye, jaise scaling ke baad.";
const PART2 = "Thermokind-Advance tubules ko seal karta hai — purani sensitivity ke liye.";
const PART3 = "Agle paanch mareezon par try karenge, sir?";
const YES = "Ye saaf samajh aaya. Try karta hoon.";
const RULES = ["Fark ek line mein batao", "Mareez ki haalat se jodo", "Hamesha doctor se poochho"];
const HI = ["nayi", "purani", "seal", "shaant", "calm"];

// ---------------------------------------------------------------- voice envelope (drives the talking mouths)
let envCache: Float32Array | null = null;
const voiceEnv = () => {
  if (envCache) return envCache;
  const x = decodePcm16(VO_PCM), per = VO_SAMPLE_RATE / FPS, out = new Float32Array(DURATION_FRAMES);
  for (let f = 0; f < DURATION_FRAMES; f++) { let s = 0; const a = Math.floor(f * per), b = Math.min(x.length, Math.floor((f + 1) * per));
    for (let i = a; i < b; i++) s += x[i] * x[i]; out[f] = b > a ? Math.sqrt(s / (b - a)) : 0; }
  let mx = 0; for (const v of out) mx = Math.max(mx, v); for (let f = 0; f < out.length; f++) out[f] = clamp(out[f] / (mx * 0.6));
  return (envCache = out);
};
const talkAt = (t: number, windows: number[][]) => {
  if (!windows.some(([a, b]) => t >= a && t <= b + 0.2)) return 0;
  const f = Math.round(t * FPS), e = voiceEnv(); return e[Math.max(0, Math.min(e.length - 1, f))] > 0.12 ? 0.35 + 0.65 * ((f % 4) / 3) : 0;
};

// ---------------------------------------------------------------- typewriters
const typed = (text: string, t: number, [a, b]: number[]) => text.length * prog(t, a, b);
const ingText = INGREDIENTS.join(" ");
const ingShown = (t: number) => INGREDIENTS.reduce((n, g, i) => n + clamp((t - T.wrongIngredients[i]) * T.wrongTypeCharsPerSec, 0, g.length + 1), 0);
const popScale = (t: number, from: number, to: number) => (t < from ? 0 : t < to ? spring(t - from, 12, 7) : 1 - ease(prog(t, to, to + 0.3)));

// ---------------------------------------------------------------- one half, as a state at time t
type Half = { doc: DocState; rah: RahulState; meter: number; flash: number; sparkle: number; meterLabel: string;
  tagKind?: "wrong" | "right"; tagA: number; docBubble?: { text: string; shown: number; scale: number }; rahBubble?: { text: string; shown: number; scale: number; overload?: boolean; hi?: string[] };
  caption: number; t: number };

const ramp = (t: number, [a, b]: number[], r = 0.4) => Math.min(prog(t, a, a + r), 1 - prog(t, b - r, b));

const leftState = (t: number): Half => {
  const docWin = [T.doctorAsk, T.doctorNext];
  const flashP = prog(t, T.meterEmpty, T.meterEmpty + 0.9), flash = t >= T.meterEmpty && flashP < 1 ? Math.max(0, Math.sin(flashP * Math.PI * 4)) : 0;
  const m = t < T.meterDrain[0] ? 1 : t < T.meterDrain[1] ? lerp(1, 0.1, prog(t, T.meterDrain[0], T.meterDrain[1])) : lerp(0.1, 0, prog(t, T.meterDrain[1], T.meterEmpty));
  const s: Half = {
    t, meter: m, flash, sparkle: 0, meterLabel: "Patience", tagKind: "wrong", tagA: t >= T.wrong ? t - T.wrong : 0, caption: prog(t, T.wrongCaption, T.wrongCaption + 0.4) * (1 - prog(t, T.callEnds, T.callEnds + 0.4)),
    doc: { expr: t >= T.doctorImpatient ? "impatient" : "neutral", watch: ramp(t, T.doctorWatch), chair: ramp(t, T.doctorLooksAtChair), nod: 0, talk: talkAt(t, docWin), t },
    rah: { pose: t >= T.wrong && t < T.leftDesaturate[0] ? "nervous" : "idle", talk: talkAt(t, [[T.wrongIngredients[0], T.meterDrain[1]]]), t },
  };
  if (t >= T.doctorAsk[0] && t < T.wrong + 0.3) s.docBubble = { text: ASK, shown: typed(ASK, t, T.doctorAsk), scale: popScale(t, T.doctorAsk[0], T.wrong) };
  if (t >= T.doctorNext[0]) s.docBubble = { text: NEXT, shown: typed(NEXT, t, T.doctorNext), scale: popScale(t, T.doctorNext[0], T.leftDesaturate[1] - 0.6) };
  if (t >= T.wrongIngredients[0] - 0.2 && t < T.rahulBubbleShrink[1]) s.rahBubble = { text: ingText, shown: ingShown(t), overload: true,
    scale: t < T.rahulBubbleShrink[0] ? spring(t - T.wrongIngredients[0] + 0.2, 12, 7) : 1 - ease(prog(t, T.rahulBubbleShrink[0], T.rahulBubbleShrink[1])) };
  return s;
};
const rightState = (t: number): Half => {
  // frozen while the wrong way plays
  if (t >= T.wrong && t < T.right) return rightState(T.wrong - 0.04);
  const s: Half = {
    t, meter: 1, flash: 0, sparkle: t >= T.right ? clamp((t - T.right) * 2) : 0, meterLabel: t >= T.yes ? "Patience: 100%" : "Patience",
    tagKind: "right", tagA: t >= T.right ? t - T.right : 0, caption: 0,
    doc: { expr: t >= T.yes ? "pleased" : "neutral", watch: 0, chair: 0, nod: t >= T.doctorYes[0] ? prog(t, T.doctorYes[0], T.doctorYes[0] + 1.6) : 0,
      talk: talkAt(t, [T.doctorAsk, T.doctorYes]), t },
    rah: { pose: t >= T.right ? "confident" : "idle", talk: talkAt(t, [[T.rightPart1[0], T.rightPart3[1]]]), t },
  };
  if (t >= T.doctorAsk[0] && t < T.wrong + 0.3) s.docBubble = { text: ASK, shown: typed(ASK, t, T.doctorAsk), scale: popScale(t, T.doctorAsk[0], T.wrong) };
  if (t >= T.doctorYes[0]) s.docBubble = { text: YES, shown: typed(YES, t, T.doctorYes), scale: popScale(t, T.doctorYes[0], T.rules + 0.1) };
  const parts: [string, number[], number][] = [[PART1, T.rightPart1, T.rightPart2[0] - 0.15], [PART2, T.rightPart2, T.rightPart3[0] - 0.15], [PART3, T.rightPart3, T.yes]];
  for (const [text, win, end] of parts) if (t >= win[0] - 0.15 && t < end + 0.3) s.rahBubble = { text, shown: typed(text, t, win), scale: popScale(t, win[0] - 0.15, end), hi: HI };
  return s;
};

// ---------------------------------------------------------------- draw a half (in half coords)
const drawHalf = (ctx: Ctx, h: Half) => {
  // a slow camera drift (push-in and a little pan) keeps the live half breathing; a frozen half has a fixed t
  ctx.fillStyle = "#BCD6D6"; ctx.fillRect(0, 0, HALF, H);
  const z = 1.035 + 0.03 * Math.sin(h.t * 1.1), px = Math.sin(h.t * 0.8) * 16;
  ctx.save(); ctx.translate(270 + px, 1000); ctx.scale(z, z); ctx.translate(-270, -1000);
  clinic(ctx, h.t);
  doctor(ctx, h.doc);
  rahul(ctx, h.rah);
  ctx.restore();
  meter(ctx, h.meter, h.flash, h.sparkle, h.meterLabel, h.t);
  if (h.tagKind) tag(ctx, h.tagKind, h.tagA);
  if (h.docBubble) bubble(ctx, { text: h.docBubble.text, shown: h.docBubble.shown, pop: 1, x: 22, y: 380, w: 496, tailTo: [190, 668], minLines: 1 }, h.docBubble.scale);
  if (h.rahBubble) bubble(ctx, { text: h.rahBubble.text, shown: h.rahBubble.shown, pop: 1, x: 14, y: 1450, w: 512, tailTo: [300, 1410], border: h.rahBubble.overload ? C.wrong : C.teal,
    hi: h.rahBubble.hi, maxH: h.rahBubble.overload ? 300 : undefined, t: h.t, px: 42 }, h.rahBubble.scale);
  if (h.caption > 0) { ctx.save(); ctx.globalAlpha = h.caption; rr(ctx, 16, 1786, 508, 124, 24); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.white; ctx.font = font(42); ctx.textAlign = "center"; ctx.fillText("Ingredients ki list", 270, 1840); ctx.fillStyle = "#FF9A9D"; ctx.fillText("≠ answer", 270, 1892); ctx.restore(); }
};

const dimLeft = (t: number) => (t < T.leftDesaturate[0] ? 0 : t < T.right ? prog(t, T.leftDesaturate[0], T.leftDesaturate[1]) : 1);
const dimRight = (t: number) => (t < T.wrong ? 0 : t < T.right ? prog(t, T.wrong, T.wrong + 0.5) : 1 - prog(t, T.right, T.right + 0.5));

/** both halves + the divider into ctx (logical 1080 x 1920 coordinates) */
const drawSplit = (ctx: Ctx, env: Env, t: number) => {
  const s = env.scale;
  for (const side of ["L", "R"] as const) {
    const st = side === "L" ? leftState(t >= T.right ? Math.min(t, T.right) : t) : rightState(t);
    const dim = side === "L" ? dimLeft(t) : dimRight(t), x0 = side === "L" ? 0 : HALF;
    const L = layer(env, "half", HALF * s, H * s); L.ctx.scale(s, s); drawHalf(L.ctx, st);
    if (dim > 0) { L.ctx.setTransform(1, 0, 0, 1, 0, 0); L.ctx.globalCompositeOperation = "saturation"; L.ctx.globalAlpha = dim; L.ctx.fillStyle = "#808080"; L.ctx.fillRect(0, 0, HALF * s, H * s); }
    ctx.save(); ctx.fillStyle = "#2A3133"; ctx.fillRect(x0, 0, HALF, H); ctx.globalAlpha = 1 - 0.6 * dim; ctx.drawImage(L.canvas, x0, 0, HALF, H); ctx.restore();
  }
  ctx.fillStyle = C.white; ctx.fillRect(HALF - 3, 0, 6, H);
};

// ---------------------------------------------------------------- scene overlays
const hook = (ctx: Ctx, t: number) => {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  const tint = ease(prog(t, T.hookLineDrawEnd * 0.7, T.hookTintEnd));
  ctx.fillStyle = `rgba(229,72,77,${0.42 * tint})`; ctx.fillRect(0, 0, HALF, H);
  ctx.fillStyle = `rgba(34,160,107,${0.42 * tint})`; ctx.fillRect(HALF, 0, HALF, H);
  const ld = easeOut(prog(t, 0, T.hookLineDrawEnd)); ctx.fillStyle = C.white; ctx.fillRect(HALF - 3, 0, 6, H * ld);
  // a slow breathing glow along the line so the frame is never still
  ctx.save(); ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 3); ctx.shadowColor = C.white; ctx.shadowBlur = 30; ctx.fillRect(HALF - 3, 0, 6, H * ld); ctx.restore();
  const word = (txt: string, x: number, y: number, at: number, px: number, col = C.white) => {
    const k = spring(t - at, 11, 6.5); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = clamp((t - at) * 5);
    ctx.font = font(px); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 0); ctx.restore(); };
  // line 1: "Ek sawaal. Do jawab." — the question on the red side, the two answers across the line
  ctx.font = font(84); const w1 = ["Ek", "sawaal."].map((w) => ctx.measureText(w).width + 30), w2 = ["Do", "jawab."].map((w) => ctx.measureText(w).width + 30);
  const y1 = 820, y2 = 930; let x = W / 2 - (w1[0] + w1[1]) / 2;
  word("Ek", x + w1[0] / 2, y1, T.hookWords1[0], 84); word("sawaal.", x + w1[0] + w1[1] / 2, y1, T.hookWords1[1], 84);
  x = W / 2 - (w2[0] + w2[1]) / 2; word("Do", x + w2[0] / 2, y2, T.hookWords1[2], 84, "#7BE3B1"); word("jawab.", x + w2[0] + w2[1] / 2, y2, T.hookWords1[3], 84, "#7BE3B1");
  // line 2: "Prescription sirf ek ko milega."
  const l2 = [["Prescription", "sirf"], ["ek", "ko", "milega."]]; let k = 0; const n = 5;
  l2.forEach((row, ri) => { ctx.font = font(64); const ws = row.map((w) => ctx.measureText(w).width + 24), tot = ws.reduce((a, b) => a + b, 0); let xx = W / 2 - tot / 2;
    row.forEach((w, i) => { word(w, xx + ws[i] / 2, 1110 + ri * 86, lerp(T.hookLine2From, T.hookLine2To, k++ / (n - 1)), 64, w === "ek" ? "#FFD966" : C.white); xx += ws[i]; }); });
};

const banner = (ctx: Ctx, t: number) => {
  if (t < T.bannerIn || t > T.wrong + 0.4) return;
  const yIn = lerp(-200, 96, spring(t - T.bannerIn, 9, 6)), yOut = lerp(0, -300, ease(prog(t, T.wrong - 0.25, T.wrong + 0.35))), y = yIn + yOut;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; rr(ctx, 30, y, 1020, 168, 30); ctx.fillStyle = C.teal; ctx.fill(); ctx.restore();
  ctx.font = font(54); ctx.fillStyle = C.white; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("Thermokind-F aur Advance", W / 2, y + 56); ctx.fillStyle = "#BFF0EE"; ctx.fillText("mein fark kya hai?", W / 2, y + 118); ctx.textAlign = "left";
};

const toothPanel = (ctx: Ctx, t: number) => {
  const a = Math.min(prog(t, T.toothNerve[0] - 0.1, T.toothNerve[0] + 0.4), 1 - prog(t, T.toothSeal[1] - 0.2, T.toothSeal[1] + 0.3)); if (a <= 0) return;
  const k = spring(t - T.toothNerve[0] + 0.1, 10, 6.5);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(270, 1180); ctx.scale(lerp(0.85, 1, clamp(k)), lerp(0.85, 1, clamp(k))); ctx.translate(-270, -1180);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 30; rr(ctx, 22, 600, 496, 1190, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  rr(ctx, 22, 600, 496, 1190, 40); ctx.lineWidth = 6; ctx.strokeStyle = C.right; ctx.stroke();
  // pointer toward Rahul (across the divider)
  ctx.fillStyle = C.right; ctx.beginPath(); ctx.moveTo(518, 1180); ctx.lineTo(560, 1210); ctx.lineTo(518, 1240); ctx.closePath(); ctx.fill();
  const b = prog(t, T.toothSeal[0] - 0.15, T.toothSeal[0] + 0.25);
  const chip = (txt: string, al: number) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha = a * al; ctx.font = font(46); const w = ctx.measureText(txt).width + 60;
    rr(ctx, 270 - w / 2, 630, w, 76, 38); ctx.fillStyle = C.teal; ctx.fill(); ctx.fillStyle = C.white; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 270, 670); ctx.restore(); };
  const label = (l1: string, l2: string, al: number, split = false) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha = a * al; ctx.textAlign = "center"; ctx.font = font(44);
    const rows = split ? [l1.split(" → ")[0] + " →", l1.split(" → ").slice(1).join(" → ")] : [l1];
    rows.forEach((r, i) => { ctx.fillStyle = C.teal; ctx.fillText(r, 270, 1700 - (rows.length - i) * 58); }); ctx.fillStyle = C.ink; ctx.fillText(l2, 270, 1720); ctx.restore(); };
  if (b < 1) { ctx.save(); ctx.globalAlpha = a * (1 - b);
    ctx.save(); ctx.translate(270, 1160); ctx.scale(0.92, 0.92); toothNerve(ctx, 0, 0, prog(t, T.toothNerve[0], T.toothNerve[1]), t); ctx.restore(); ctx.restore();
    chip("NAYI  →  CALM", 1 - b); label("F → Nerve calm →", "Nayi sensitivity", 1 - b); }
  if (b > 0) { ctx.save(); ctx.globalAlpha = a * b;
    ctx.save(); ctx.translate(270, 1200); ctx.scale(0.95, 0.95); toothSeal(ctx, 0, 0, prog(t, T.toothSeal[0], T.toothSeal[1]), t); ctx.restore(); ctx.restore();
    chip("PURANI  →  SEAL", b); label("Advance → Tubules seal →", "Purani sensitivity", b, true); }
  ctx.restore();
};

const rules = (ctx: Ctx, t: number) => {
  const a = ease(prog(t, T.rules + 0.2, T.rules + 0.8)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; rr(ctx, 40, 1250, 1000, 600, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.teal; ctx.stroke();
  ctx.font = font(64); ctx.fillStyle = C.teal; ctx.textAlign = "center"; ctx.fillText("3 Rules", W / 2, 1345); ctx.textAlign = "left";
  RULES.forEach((r, i) => {
    const at = T.ruleTimes[i]; if (t < at) return; const y = 1460 + i * 130, k = spring(t - at, 12, 7);
    ctx.save(); ctx.translate(120, y - 16); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fillStyle = C.right; ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-14, 1); ctx.lineTo(-4, 12); ctx.lineTo(16, -10); ctx.stroke(); ctx.restore();
    typeText(ctx, `${i + 1}. ${r}`, (r.length + 3) * prog(t, at, at + T.ruleTypeSeconds), 180, y, 840, 50, 64, C.ink);
  });
  ctx.restore();
};

const endCard = (ctx: Ctx, env: Env, t: number) => {
  const a = ease(prog(t, T.endCard, T.endCard + 0.6)); if (a <= 0) return; const s = t - T.endCard;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.teal; ctx.fillRect(0, 0, W, H);
  // soft drifting circles so the card is alive
  for (let i = 0; i < 5; i++) { ctx.globalAlpha = a * 0.07; ctx.beginPath(); ctx.arc(200 + i * 190 + Math.sin(t * 0.6 + i) * 30, 300 + ((i * 337) % 1300) + Math.cos(t * 0.5 + i) * 30, 120 + i * 20, 0, Math.PI * 2); ctx.fillStyle = C.white; ctx.fill(); }
  ctx.globalAlpha = a;
  const k1 = spring(s - 0.1, 9, 6); ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k1, k1); ctx.font = font(104);
  const lw = ctx.measureText("Roots Mankind").width + 104 * 1.2; logo(ctx, -lw / 2, 36, 104, C.white); ctx.restore();
  ctx.globalAlpha = a * clamp((s - 0.4) * 3); ctx.font = font(48); ctx.fillStyle = "#D8F3F2"; ctx.textAlign = "center";
  ctx.fillText("Rooted in Science.", W / 2, 720); ctx.fillText("Dedicated to Dentistry.", W / 2, 784);
  ctx.globalAlpha = a;
  const packs: [string, string, string, number][] = [["thermokind-f", "F", "Acute", 300], ["thermokind-advance", "Advance", "Chronic", 780]];
  packs.forEach(([key, name, kind, x], i) => { const k = spring(s - 0.6 - i * 0.2, 10, 6.5); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 1200); ctx.scale(k, k); ctx.translate(-x, -1200); pack(ctx, env.image?.(key), x, 1180, name, i ? C.tealDark : "#14878C", t + i); ctx.restore();
    ctx.save(); ctx.globalAlpha = a * clamp((s - 0.9 - i * 0.2) * 3); ctx.textAlign = "center"; ctx.font = font(44); ctx.fillStyle = C.white;
    ctx.fillText(`Thermokind-${name}:`, x, 1560); ctx.fillStyle = "#FFD966"; ctx.fillText(kind, x, 1620); ctx.restore(); });
  ctx.globalAlpha = a * clamp((s - 1.2) * 3); ctx.font = font(30); ctx.fillStyle = "#BFE3E2"; ctx.fillText("For internal training only", W / 2, 1860);
  ctx.restore();
};

// ---------------------------------------------------------------- the frame
const draw = (ctx: Ctx, frame: number, env: Env) => {
  const t = frame / FPS, s = env.scale; ctx.save(); ctx.scale(s, s);
  if (t < T.question + 0.4) hook(ctx, t);
  const clinicA = ease(prog(t, T.question - 0.1, T.question + 0.4));
  if (clinicA > 0 && t < T.endCard + 0.7) {
    const k = ease(prog(t, T.rules, T.rules + 0.7)), sc = lerp(1, 0.58 + 0.012 * Math.sin(t * 1.3), k), ox = lerp(0, (W - W * sc) / 2, k), oy = lerp(0, 112 + Math.sin(t * 1.7) * 10, k);
    ctx.save(); ctx.globalAlpha = clinicA;
    if (k > 0) { ctx.fillStyle = C.tealLight; ctx.fillRect(0, 0, W, H);
      const F = layer(env, "full", W * s, H * s); F.ctx.scale(s, s); drawSplit(F.ctx, env, t); toothPanel(F.ctx, t);
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.25)"; ctx.shadowBlur = 30; ctx.drawImage(F.canvas, ox, oy, W * sc, H * sc); ctx.restore(); }
    else { drawSplit(ctx, env, t); toothPanel(ctx, t); banner(ctx, t); }
    ctx.restore();
    rules(ctx, t);
  }
  if (t < T.endCard + 0.6) logo(ctx, 44, 74, 38, C.teal, "rgba(255,255,255,0.94)");
  endCard(ctx, env, t);
  ctx.restore();
};

// ---------------------------------------------------------------- sound: voice-over + effects built in code
const cues = (): SfxCue[] => {
  const out: SfxCue[] = [], seen = new Set<string>(), fr = (s: number) => Math.max(0, Math.min(DURATION_FRAMES - 1, Math.round(s * FPS)));
  const add = (s: number, kind: SfxCue["kind"], variant?: string, gainDb?: number) => { const f = fr(s), k = `${kind}${f}`; if (seen.has(k)) return; seen.add(k); out.push({ frame: f, kind, variant, gainDb }); };
  const typing = (len: number, from: number, to: number, every = 3) => { for (let i = 0; i < len; i += every) add(from + ((to - from) * i) / len, "tick", "key", -2); };
  add(0.55, "whoosh", "soft");
  T.hookWords1.forEach((s) => add(s, "pop", "tiny"));
  add(T.hookLine2From, "pop", "tiny");
  add(T.bannerIn + 0.25, "swish", "in");
  add(T.doctorAsk[0], "pop", "pop"); typing(ASK.length, T.doctorAsk[0], T.doctorAsk[1]);
  add(T.wrong + 0.1, "swish", "out");
  add(T.wrongIngredients[0] - 0.15, "pop", "pop");
  INGREDIENTS.forEach((g, i) => { add(T.wrongIngredients[i], "pop", "tiny", -3); typing(g.length, T.wrongIngredients[i], T.wrongIngredients[i] + g.length / T.wrongTypeCharsPerSec, 2); });
  add(T.meterEmpty, "tap", "thump"); add(T.meterEmpty + 0.22, "tap", "tock"); add(T.meterEmpty + 0.67, "tap", "tock");
  add(T.doctorNext[0], "pop", "pop"); typing(NEXT.length, T.doctorNext[0], T.doctorNext[1]);
  add(T.right, "whoosh", "soft");
  ([[PART1, T.rightPart1], [PART2, T.rightPart2], [PART3, T.rightPart3]] as [string, number[]][]).forEach(([txt, w]) => { add(w[0] - 0.15, "pop", "pop"); typing(txt.length, w[0], w[1], 4); });
  add(lerp(T.toothNerve[0], T.toothNerve[1], 0.8), "chime", "glint"); add(lerp(T.toothSeal[0], T.toothSeal[1], 0.7), "chime", "glint");
  add(T.doctorYes[0], "pop", "pop"); typing(YES.length, T.doctorYes[0], T.doctorYes[1]); add(T.doctorYes[1] + 0.2, "chime", "sparkle");
  add(T.rules + 0.3, "swish", "in");
  T.ruleTimes.forEach((s, i) => { add(s, "pop", "tiny"); typing(RULES[i].length, s, s + T.ruleTypeSeconds, 2); });
  add(T.endCard + 0.1, "whoosh", "soft"); add(T.endCard + 0.7, "chime", "bell");
  return out.sort((a, b) => a.frame - b.frame);
};

const audio = (sr: number): [Float32Array, Float32Array] => {
  const n = Math.round((DURATION_FRAMES / FPS) * sr);
  const fx = mixSfx(null, { fps: FPS, frames: DURATION_FRAMES, cues: cues(), key: "C", bed: false, master: "none" }, sr);
  const L = new Float32Array(n), R = new Float32Array(n); L.set(fx.L.subarray(0, n)); R.set(fx.R.subarray(0, n));
  const v = resample(decodePcm16(VO_PCM), VO_SAMPLE_RATE, sr), voice = new Float32Array(n); voice.set(v.subarray(0, n));
  const m = mixNarration([L, R], voice, sr, { musicDb: -3, depthDb: -4 });
  return [m.L, m.R];
};

export const roots: Film = {
  meta: { title: "Roots Mankind — Ek sawaal, do jawab", W, H, fps: FPS, bpm: 120, durationFrames: DURATION_FRAMES, kind: "explainer", holds: [[Math.round(T.rightPart1[1] * FPS) - 30, Math.round(T.rightPart2[0] * FPS), "the first answer is read before the second starts"]], poster: Math.round(31 * FPS) },
  assets: { images: PACKS },
  shots: [{ id: "reel", start: 0, end: DURATION_FRAMES, draw }],
  audio,
};
