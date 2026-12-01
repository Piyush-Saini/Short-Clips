// ROOTS MANKIND — "SevenVisits". Seven visits, one prescription: Rahul brings something new to Dr. Kapoor
// on every visit (a question, a dosing chart, proof, respect for his time, memory) and the doctor writes it.
// The twist: a second MR makes the same seven visits asking the same thing and never gets past reception.
// Every time comes from src/timings-seven-visits.ts; the voice-over is baked into sevenVisitsVoice.ts by tools/prepare.mjs.
// Reuses rootsKit (brand colours, font, SpeechBubble, characters, logo, end-card style).
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { mixSfx, type SfxCue } from "./music/sfxMix";
import { decodePcm16, resample, mixNarration } from "./voice";
import { VO_PCM, VO_SAMPLE_RATE } from "./sevenVisitsVoice";
import { PACKS } from "./rootsPacks";
import { T, FPS, DURATION_FRAMES } from "../timings-seven-visits";
import { C, font, registerFont, clamp, lerp, prog, ease, spring, layer, rr, typeText, logo, doctor, rahul, bubble, KAPOOR, OTHER_MR, type DocState, type RahulState } from "./rootsKit";
import { visitCounter, moodMeter, stamp, stampShake, changeCard, confetti, clinicWide, assistant, desk, waitingRoom, clock, dosingChart, dissolveDemo, dentaforcePack, type Mood, type StampWord } from "./sevenKit";

registerFont();
const W = 1080, H = 1920, HALF = 540;

// ---------------------------------------------------------------- script
const S = {
  v1Rahul: "Sir, Dentaforce-DT bahut achha hai…",
  v1Doc: "Nahi, main Ketorol likhta hoon.",
  v2Rahul: "Sir, extraction ke baad patients ki sabse badi problem kya hoti hai?",
  v2Doc: "Raat ko dard.",
  v3Doc: "Hmm, dosing clear hai.",
  v6Rahul: "Sir, aapne pichhli baar poochha tha… yeh raha jawab.",
  v6Doc: "Achha, tumhe yaad tha?",
  v7Doc: "Likh diya. Agli baar aur batana.",
  other: "Sir, likh dijiye na…",
  recep: "Doctor sahab ne mana kiya hai.",
  rules: ["1. Har visit mein kuch naya lao", "2. Doctor ki baat yaad rakho", "3. Unke time ki izzat karo"],
};
const CARDS: [number, string][] = [[T.v2Card, "Pitch nahi, sawaal poochha"], [T.v3Card, "Doctor ki problem ka solution laya"], [T.v4Card, "Proof dikhaya, sirf bola nahi"], [T.v5Card, "Doctor ke time ki izzat ki"], [T.v6Card, "Pichhli baat yaad rakhi"]];
const STAMPS: [number, StampWord, number][] = [[T.v1Stamp, "NAHI", T.visit2 - 0.1], [T.v4Stamp, "DEKHTE HAIN", T.visit5], [T.v7Stamp, "LIKH DIYA", T.twist - 0.1]];
const VISITS = [T.visit1, T.visit2, T.visit3, T.visit4, T.visit5, T.visit6, T.visit7];
const MOODS: [number, Mood][] = [[T.visit1, "neutral"], [T.v2Mood, "thinking"], [T.v4Mood, "smile"], [T.v7Mood, "happy"]];

// ---------------------------------------------------------------- voice envelope -> talking mouths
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
const typed = (text: string, t: number, [a, b]: number[]) => text.length * prog(t, a, b);
const pop = (t: number, from: number, to: number) => (t < from ? 0 : t < to ? spring(t - from, 12, 7) : 1 - ease(prog(t, to, to + 0.3)));

// ---------------------------------------------------------------- characters placed in the 1080-wide clinic
const DOC_AT = { s: 1.25, x: 88, y: -31 };   // head lands at ~(300, 900)
const MR_AT = { s: 1.15, x: 330, y: -404 };   // head lands at ~(790, 930)
const placed = (ctx: Ctx, at: { s: number; x: number; y: number }, draw: () => void) => { ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s); draw(); ctx.restore(); };

const docState = (t: number): DocState => ({
  expr: t >= T.v4Mood ? "pleased" : "neutral", watch: 0, chair: 0, t,
  nod: t >= T.v7DoctorLikh[0] ? prog(t, T.v7DoctorLikh[0], T.v7DoctorLikh[0] + 1.6) : t >= T.v6DoctorAchha[0] && t < T.visit7 ? prog(t, T.v6DoctorAchha[0], T.v6DoctorAchha[0] + 1.4) : 0,
  talk: talkAt(t, [T.v1DoctorNahi, T.v2DoctorAnswer, T.v3DoctorHmm, T.v6DoctorAchha, T.v7DoctorLikh]),
});
const mrState = (t: number): RahulState => ({ pose: "confident", t, talk: talkAt(t, [T.v1RahulTalk, T.v2RahulAsk, [T.v3Chart, T.v3DoctorHmm[0] - 0.4], [T.visit4 + 0.2, T.v4Dissolve[1]], T.v6RahulRecall]) });

const moodAt = (t: number): [Mood, Mood, number] => {
  let i = 0; for (let k = 0; k < MOODS.length; k++) if (t >= MOODS[k][0]) i = k;
  return [MOODS[Math.max(0, i - 1)][1], MOODS[i][1], i === 0 ? 1 : prog(t, MOODS[i][0], MOODS[i][0] + 0.35)];
};

/** a slow camera drift that keeps the set alive */
const drift = (ctx: Ctx, t: number, cx = 540, cy = 1100) => { const z = 1.03 + 0.025 * Math.sin(t * 1.0), px = Math.sin(t * 0.7) * 14; ctx.translate(cx + px, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); };

// ---------------------------------------------------------------- SET: the clinic (visits 1–4, 6–7, and the right half of the twist)
const clinicSet = (ctx: Ctx, env: Env, t: number, overlays = true) => {
  ctx.save(); drift(ctx, t);
  clinicWide(ctx, t);
  placed(ctx, DOC_AT, () => doctor(ctx, docState(t), KAPOOR));
  placed(ctx, MR_AT, () => rahul(ctx, mrState(t)));
  ctx.restore();
  if (!overlays) return;
  const [from, to, p] = moodAt(t); moodMeter(ctx, 520, 880, 58, from, to, p, prog(t, T.visit1, T.visit1 + 0.6), t);
  const dB = (text: string, win: number[], until: number, w = 500, x = 30) => { if (t >= win[0] - 0.1) bubble(ctx, { text, shown: typed(text, t, win), pop: 1, x, y: 430, w, tailTo: [300, 792] }, pop(t, win[0] - 0.1, until)); };
  const rB = (text: string, win: number[], until: number) => { if (t >= win[0] - 0.1) bubble(ctx, { text, shown: typed(text, t, win), pop: 1, x: 550, y: 430, w: 500, tailTo: [780, 820] }, pop(t, win[0] - 0.1, until)); };
  if (t < T.visit2 + 0.3) { rB(S.v1Rahul, T.v1RahulTalk, T.v1DoctorNahi[0]); dB(S.v1Doc, T.v1DoctorNahi, T.visit2); }
  else if (t < T.visit3 + 0.3) { rB(S.v2Rahul, T.v2RahulAsk, T.visit3); dB(S.v2Doc, T.v2DoctorAnswer, T.visit3); }
  else if (t < T.visit4 + 0.3) { dosingChart(ctx, 470, 360, 590, t - T.v3Chart); dB(S.v3Doc, T.v3DoctorHmm, T.visit4, 420, 24); }
  else if (t < T.visit5 + 0.3) dissolveDemo(ctx, t - T.visit4 - 0.1, T.v4TabletDrop, [T.v4Dissolve[0], T.v4Dissolve[1]], t);
  else if (t >= T.visit6 - 0.3 && t < T.visit7 + 0.3) { rB(S.v6Rahul, T.v6RahulRecall, T.visit7); dB(S.v6Doc, T.v6DoctorAchha, T.visit7); }
  else if (t >= T.visit7 - 0.3) dB(S.v7Doc, T.v7DoctorLikh, T.twist);
};

// ---------------------------------------------------------------- SET: the waiting room (visit 5)
const waitingSet = (ctx: Ctx, t: number) => {
  ctx.save(); drift(ctx, t, 540, 1000);
  waitingRoom(ctx, t);
  const hand = prog(t, T.v5Handover[0], T.v5Handover[1]), back = prog(t, T.v5Handover[1] + 0.4, T.v5Handover[1] + 1.0);
  const reach = Math.min(ease(prog(t, T.v5Handover[0] + 0.2, T.v5Handover[1])), 1 - ease(back));
  assistant(ctx, 300, 1040, 0, reach, t);
  desk(ctx, 40, 1190, 520, 270);
  // Rahul: hands the note over, then turns and walks out (with a step bob)
  const walk = ease(prog(t, T.v5WalkOut[0], T.v5WalkOut[1])), walking = t >= T.v5WalkOut[0] - 0.05;
  ctx.save(); ctx.translate(walk * 640, walking && walk < 1 ? -Math.abs(Math.sin(t * 9)) * 12 : 0);
  if (walking) { ctx.translate(790, 0); ctx.scale(-1, 1); ctx.translate(-790, 0); }
  placed(ctx, MR_AT, () => rahul(ctx, { pose: "confident", talk: 0, t }));
  ctx.restore();
  // the note
  if (t >= T.v5Handover[0] - 0.2 && back < 1) {
    const a = [712, 1125], b = [450, 1192], q = ease(hand), x = lerp(a[0], b[0], q), y = lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * 120, fade = 1 - back;
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(x, y); ctx.rotate(-0.2 + q * 0.4); rr(ctx, -34, -24, 68, 48, 4); ctx.fillStyle = "#FFF7D6"; ctx.fill(); ctx.strokeStyle = "#E0C77A"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "#B9A35A"; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-22, -10 + i * 11); ctx.lineTo(18 - i * 8, -10 + i * 11); ctx.stroke(); } ctx.restore();
  }
  ctx.restore();
  clock(ctx, 975, 240, 62, t);
};

// ---------------------------------------------------------------- SET: the twist (split screen)
const twistSet = (ctx: Ctx, env: Env, t: number) => {
  const s = env.scale;
  // LEFT: the second MR at reception, seven times, greyscale
  const L = layer(env, "half", HALF * s, H * s), c = L.ctx; c.scale(s, s);
  const g = c.createLinearGradient(0, 0, 0, 1320); g.addColorStop(0, "#F6FBFB"); g.addColorStop(1, "#E3F1F1"); c.fillStyle = g; c.fillRect(0, 0, HALF, H);
  c.fillStyle = "#CFE3E3"; c.fillRect(0, 1320, HALF, 600);
  const m = prog(t, T.twMontage[0], T.twMontage[1]), slot = Math.min(6, Math.floor(m * 7)), slotT = T.twMontage[0] + (slot * (T.twMontage[1] - T.twMontage[0])) / 7, u = t - slotT;
  const after = t >= T.twMontage[1];
  assistant(c, 140, 980, talkAt(t, [T.twReceptionist]), 0, t); desk(c, 0, 1130, 300, 260);
  c.save(); c.translate(after ? 0 : ((slot * 37) % 40) - 20, 0);
  c.translate(60, 130); c.scale(0.75, 0.75); rahul(c, { pose: slot % 2 ? "nervous" : "idle", talk: !after && u > 0.1 && u < 0.5 ? 0.5 + 0.5 * Math.sin(t * 30) : 0, t }, OTHER_MR); c.restore();
  if (t >= T.twMontage[0] && !after) bubble(c, { text: S.other, shown: S.other.length, pop: 1, x: 20, y: 330, w: 500, tailTo: [360, 880], border: C.grey }, spring(u, 14, 8));
  if (t >= T.twReceptionist[0]) bubble(c, { text: S.recep, shown: typed(S.recep, t, T.twReceptionist), pop: 1, x: 20, y: 330, w: 500, tailTo: [150, 880], border: C.wrong }, spring(t - T.twReceptionist[0], 12, 7));
  // mini counter for the montage
  const n = after ? 7 : slot + 1; visitCounter(c, 270, 250, 70, n, Math.max(1, n - 1), after ? 1 : u / 0.18, C.ink, C.ink);
  // greyscale, then a montage flash at each new visit
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "saturation"; c.fillStyle = "#808080"; c.fillRect(0, 0, HALF * s, H * s);
  c.globalCompositeOperation = "source-over"; if (t >= T.twMontage[0] && !after && u < 0.14) { c.globalAlpha = (1 - u / 0.14) * 0.7; c.fillStyle = C.white; c.fillRect(0, 0, HALF * s, H * s); }
  const pz = 1 + 0.05 * prog(t, T.twMontage[1], T.rules);   // a slow push-in on the left once the montage ends
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, HALF, H); ctx.clip(); ctx.translate(270, 900); ctx.scale(pz, pz); ctx.translate(-270, -900); ctx.drawImage(L.canvas, 0, 0, HALF, H); ctx.restore();
  // RIGHT: Rahul with the doctor, full colour (the clinic scaled into the half)
  const R = layer(env, "full", W * s, H * s); R.ctx.scale(s, s); clinicSet(R.ctx, env, t, false);
  moodMeter(R.ctx, 520, 880, 58, "happy", "happy", 1, 1, t);
  ctx.save(); ctx.beginPath(); ctx.rect(HALF, 0, HALF, H); ctx.clip(); ctx.fillStyle = C.tealLight; ctx.fillRect(HALF, 0, HALF, H);
  ctx.drawImage(R.canvas, HALF - 54, 380, W * 0.6, H * 0.6); ctx.fillStyle = "#BCD6D6"; ctx.fillRect(HALF, 380 + H * 0.6 - 1, HALF, H); ctx.restore();
  ctx.fillStyle = C.white; ctx.fillRect(HALF - 3, 0, 6, H);
  // ❌ and ✅
  const mk = (x: number, ok: boolean) => { const k = spring(t - T.twMarks - (ok ? 0.25 : 0), 11, 6.5); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 1560); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fillStyle = ok ? C.right : C.wrong; ctx.fill();
    ctx.lineWidth = 7; ctx.strokeStyle = C.white; ctx.stroke(); ctx.lineWidth = 18; ctx.lineCap = "round"; ctx.beginPath();
    if (ok) { ctx.moveTo(-36, 2); ctx.lineTo(-10, 30); ctx.lineTo(40, -28); } else { ctx.moveTo(-32, -32); ctx.lineTo(32, 32); ctx.moveTo(32, -32); ctx.lineTo(-32, 32); } ctx.stroke(); ctx.restore(); };
  mk(270, false); mk(810, true);
  // caption
  const ca = ease(prog(t, T.twCaption, T.twCaption + 0.5)); if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; ctx.translate(0, (1 - ca) * 40); rr(ctx, 60, 1720, 960, 150, 40); ctx.fillStyle = C.ink; ctx.fill();
    ctx.font = font(68); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.textAlign = "left"; const w1 = ctx.measureText("Same visits. ").width, w2 = ctx.measureText("Alag result.").width, x0 = W / 2 - (w1 + w2) / 2;
    ctx.fillStyle = C.white; ctx.fillText("Same visits. ", x0, 1797); ctx.fillStyle = "#7BE3B1"; ctx.fillText("Alag result.", x0 + w1, 1797); ctx.restore(); }
};

// ---------------------------------------------------------------- SET: the three rules
const rulesSet = (ctx: Ctx, t: number) => {
  ctx.fillStyle = C.tealLight; ctx.fillRect(0, 0, W, H); ctx.save(); drift(ctx, t * 1.3, 540, 900);
  for (let i = 0; i < 6; i++) { ctx.save(); ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(120 + i * 170 + Math.sin(t * 1.4 + i) * 60, 300 + ((i * 431) % 1300) + Math.cos(t * 1.2 + i) * 60, 90 + i * 14, 0, Math.PI * 2); ctx.fillStyle = "#D3ECEC"; ctx.fill(); ctx.restore(); }
  ctx.font = font(76); ctx.fillStyle = C.teal; ctx.textAlign = "center"; ctx.fillText("3 Rules", W / 2, 440); ctx.textAlign = "left";
  S.rules.forEach((r, i) => {
    const at = T.ruleTimes[i]; if (t < at - 0.15) return; const y = 560 + i * 170, k = spring(t - at + 0.15, 12, 7);
    ctx.save(); ctx.globalAlpha = clamp(k); ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.12)"; ctx.shadowBlur = 18; rr(ctx, 50, y, 980, 140, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
    ctx.translate(122, y + 70); ctx.scale(k, k); ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fillStyle = C.right; ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-16, 1); ctx.lineTo(-5, 14); ctx.lineTo(18, -12); ctx.stroke(); ctx.restore();
    typeText(ctx, r, r.length * prog(t, at, at + T.ruleTypeSeconds), 190, y + 88, 820, 46, 58, C.ink);
  });
  const f = ease(prog(t, T.rulesFinalLine, T.rulesFinalLine + 0.8));
  if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.translate(0, (1 - f) * 30); ctx.textAlign = "center"; ctx.font = font(64); ctx.fillStyle = C.teal; ctx.fillText("Persistence = Value,", W / 2, 1170);
    ctx.font = font(56); ctx.fillStyle = C.ink; ctx.fillText("pichhe padna nahi", W / 2, 1250); ctx.restore(); }
  ctx.save(); ctx.translate(580, 560); ctx.scale(0.7, 0.7); rahul(ctx, { pose: "confident", talk: 0, t }); ctx.restore();
  ctx.restore();
};

// ---------------------------------------------------------------- SET: end card (same style as the first reel)
const endSet = (ctx: Ctx, env: Env, t: number) => {
  const s = t - T.endCard; ctx.fillStyle = C.teal; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = 0.1; ctx.beginPath(); ctx.arc(200 + i * 190 + Math.sin(t * 1.3 + i) * 70, 300 + ((i * 337) % 1300) + Math.cos(t * 1.1 + i) * 70, 120 + i * 20, 0, Math.PI * 2); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
  const k1 = spring(s - 0.1, 9, 6); ctx.save(); ctx.translate(W / 2, 520); ctx.scale(k1, k1); ctx.font = font(104);
  const lw = ctx.measureText("Roots Mankind").width + 104 * 1.2; logo(ctx, -lw / 2, 36, 104, C.white); ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp((s - 0.4) * 3); ctx.font = font(48); ctx.fillStyle = "#D8F3F2"; ctx.textAlign = "center"; ctx.fillText("Rooted in Science.", W / 2, 680); ctx.fillText("Dedicated to Dentistry.", W / 2, 744); ctx.restore();
  const k = spring(s - 0.6, 10, 6.5); if (k > 0) { ctx.save(); ctx.translate(540, 1180); ctx.scale(k, k); ctx.translate(-540, -1180); dentaforcePack(ctx, env.image?.("dentaforce-dt"), 540, 1170, t); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = clamp((s - 0.9) * 3); ctx.textAlign = "center"; ctx.font = font(52); ctx.fillStyle = C.white; ctx.fillText("Dentaforce-DT", W / 2, 1560); ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp((s - 1.2) * 3); ctx.font = font(30); ctx.fillStyle = "#BFE3E2"; ctx.textAlign = "center"; ctx.fillText("For internal training only", W / 2, 1860); ctx.restore();
};

// ---------------------------------------------------------------- SET: intro
const introSet = (ctx: Ctx, t: number) => {
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  // a slow teal glow that breathes behind the counter, and a gentle push-in
  const gl = ctx.createRadialGradient(W / 2, 900, 40, W / 2, 900, 700 + 80 * Math.sin(t * 2.4)); gl.addColorStop(0, `rgba(14,110,114,${0.55 + 0.2 * Math.sin(t * 3)})`); gl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); ctx.translate(W / 2, 960); ctx.scale(1 + t * 0.03, 1 + t * 0.03); ctx.translate(-W / 2, -960);
  const [a, b] = T.introRoll, step = (b - a) / 6, i = clamp(Math.floor((t - a) / step), 0, 6), n = t < a ? 1 : i + 1, p = t < a ? 1 : t > b ? 1 : ((t - a) - i * step) / Math.min(step, 0.2);
  ctx.save(); ctx.globalAlpha = clamp(t * 4); visitCounter(ctx, W / 2, 760, 140, n, Math.max(1, n - 1), p, C.white, "#7BE3B1"); ctx.restore();
  const word = (txt: string, y: number, at: number, px: number, col: string) => { const k = spring(t - at, 11, 6.5); if (k <= 0) return;
    ctx.save(); ctx.translate(W / 2, y); ctx.scale(k, k); ctx.globalAlpha = clamp((t - at) * 5); ctx.font = font(px); ctx.fillStyle = col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, 0, 0); ctx.restore(); };
  word("7 visits.", 1000, T.introWords[0], 84, C.white); word("1 prescription.", 1110, T.introWords[1], 84, C.white); word("Kaise?", 1270, T.introWords[2], 120, "#FFD966");
};

// ---------------------------------------------------------------- the frame
const fadeIn = (t: number, at: number, d = 0.4) => ease(prog(t, at - d / 2, at + d / 2));
const draw = (ctx: Ctx, frame: number, env: Env) => {
  const t = frame / FPS, s = env.scale;
  let sx = 0, sy = 0; for (const [at] of STAMPS) { const [a, b] = stampShake(t - at); sx += a; sy += b; }
  ctx.save(); ctx.scale(s, s); ctx.translate(sx, sy);
  // which sets are on screen, with soft cross-fades between them
  const sets: [number, (c: Ctx) => void][] = [];
  const aIntro = 1 - fadeIn(t, T.visit1), aWait = Math.min(fadeIn(t, T.visit5), 1 - fadeIn(t, T.visit6)), aTwist = Math.min(fadeIn(t, T.twist), 1 - fadeIn(t, T.rules));
  const aClinic = Math.min(fadeIn(t, T.visit1), 1 - aWait, 1 - fadeIn(t, T.twist)), aRules = Math.min(fadeIn(t, T.rules), 1 - fadeIn(t, T.endCard)), aEnd = fadeIn(t, T.endCard);
  if (aIntro > 0) sets.push([aIntro, (c) => introSet(c, t)]);
  if (aClinic > 0 && (t < T.visit5 + 0.3 || t > T.visit6 - 0.3)) sets.push([aClinic, (c) => clinicSet(c, env, t)]);
  if (aWait > 0) sets.push([aWait, (c) => waitingSet(c, t)]);
  if (aTwist > 0) sets.push([aTwist, (c) => twistSet(c, env, t)]);
  if (aRules > 0) sets.push([aRules, (c) => rulesSet(c, t)]);
  if (aEnd > 0) sets.push([aEnd, (c) => endSet(c, env, t)]);
  ctx.fillStyle = "#000"; ctx.fillRect(-40, -40, W + 80, H + 80);
  for (const [a, fn] of sets) {
    if (a >= 0.999) { fn(ctx); continue; }
    const F = layer(env, "xfade", W * s, H * s); F.ctx.scale(s, s); fn(F.ctx); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(F.canvas, 0, 0, W, H); ctx.restore();
  }
  // overlays that live above the sets
  if (t >= T.visit1 - 0.2 && t < T.twist) { const n = VISITS.filter((v) => t >= v).length || 1, at = VISITS[n - 1];
    ctx.save(); ctx.globalAlpha = Math.min(fadeIn(t, T.visit1), 1 - fadeIn(t, T.twist)); rr(ctx, 250, 150, 580, 140, 70); ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.fill();
    visitCounter(ctx, W / 2, 262, 104, n, Math.max(1, n - 1), n === 1 ? 1 : (t - at) / 0.35, C.teal, C.teal); ctx.restore(); }
  for (const [at, word, until] of STAMPS) stamp(ctx, env, word, 540, 1430, t - at, prog(t, until - 0.3, until));
  for (const [at, text] of CARDS) changeCard(ctx, text, t - at);
  confetti(ctx, 540, 1150, t - T.v7Stamp - 0.12);
  if (t < T.endCard + 0.3) logo(ctx, 44, 74, 38, C.teal, "rgba(255,255,255,0.94)");
  ctx.restore();
};

// ---------------------------------------------------------------- sound: voice-over + effects built in code
const cues = (): SfxCue[] => {
  const out: SfxCue[] = [], seen = new Set<string>(), fr = (x: number) => Math.max(0, Math.min(DURATION_FRAMES - 1, Math.round(x * FPS)));
  const add = (x: number, kind: SfxCue["kind"], variant?: string, gainDb?: number) => { const f = fr(x), k = `${kind}${f}`; if (seen.has(k)) return; seen.add(k); out.push({ frame: f, kind, variant, gainDb }); };
  const typing = (len: number, a: number, b: number, every = 3) => { for (let i = 0; i < len; i += every) add(a + ((b - a) * i) / len, "tick", "key", -2); };
  const bub = (text: string, win: number[]) => { add(win[0] - 0.1, "pop", "pop"); typing(text.length, win[0], win[1]); };
  const [ra, rb] = T.introRoll; for (let i = 0; i <= 6; i++) add(ra + ((rb - ra) * i) / 6, "tick", "ui");
  T.introWords.forEach((x) => add(x, "pop", "tiny"));
  VISITS.forEach((v) => { add(v + 0.05, "swish", "soft", -2); add(v + 0.2, "tick", "ui"); });
  bub(S.v1Rahul, T.v1RahulTalk); bub(S.v1Doc, T.v1DoctorNahi); bub(S.v2Rahul, T.v2RahulAsk); bub(S.v2Doc, T.v2DoctorAnswer);
  add(T.v3Chart + 0.05, "paper", "slide"); bub(S.v3Doc, T.v3DoctorHmm); bub(S.v6Rahul, T.v6RahulRecall); bub(S.v6Doc, T.v6DoctorAchha); bub(S.v7Doc, T.v7DoctorLikh);
  [T.v2Mood, T.v4Mood, T.v7Mood].forEach((x) => add(x, "pop", "tiny"));
  STAMPS.forEach(([at]) => { add(at + 0.14, "impact", "soft"); add(at + 0.15, "tap", "thump"); });
  CARDS.forEach(([at]) => { add(at + 0.15, "swish", "in"); add(at + 2.95, "swish", "out"); });
  add(T.v4TabletDrop + 0.36, "bubble", "splash"); add(T.v4Dissolve[0] + 0.6, "bubble", "bubbles"); add(T.v4Dissolve[0] + 1.4, "bubble", "bubbles"); add(T.v4Dissolve[1], "press", "confirm");
  add(T.v5Handover[0] + 0.1, "paper", "slide"); for (let x = T.visit5 + 0.4; x < T.visit6 - 0.3; x += 1) add(x, "tick", "soft", -6);
  add(T.v7Stamp + 0.2, "chime", "sparkle");
  add(T.twist + 0.05, "whoosh", "soft");
  for (let i = 0; i < 7; i++) add(T.twMontage[0] + (i * (T.twMontage[1] - T.twMontage[0])) / 7, "pop", "cork", -2);
  bub(S.recep, T.twReceptionist); add(T.twMarks, "tap", "thump"); add(T.twMarks + 0.25, "chime", "glint");
  add(T.rules + 0.05, "whoosh", "soft");
  T.ruleTimes.forEach((x, i) => { add(x - 0.1, "pop", "tiny"); typing(S.rules[i].length, x, x + T.ruleTypeSeconds, 2); });
  add(T.rulesFinalLine, "chime", "bell");
  add(T.endCard + 0.05, "whoosh", "soft"); add(T.endCard + 0.7, "chime", "sparkle");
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

export const sevenVisits: Film = {
  meta: { title: "Roots Mankind — Seven Visits", W, H, fps: FPS, bpm: 120, durationFrames: DURATION_FRAMES, kind: "explainer", poster: Math.round(T.v7Stamp * FPS) + 20 },
  assets: { images: PACKS },
  shots: [{ id: "seven", start: 0, end: DURATION_FRAMES, draw }],
  audio,
};
