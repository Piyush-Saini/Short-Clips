// SEVEN VISITS — new components for the second Roots Mankind reel, built on rootsKit (same brand,
// fonts, bubble, characters). Pure functions of their arguments: no clock, no Math.random.
import type { Ctx, Env } from "./core";
import { rng } from "./core";
import { C, font, clamp, lerp, prog, ease, easeOut, spring, layer, rr } from "./rootsKit";

const ell = (ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); };
const poly = (ctx: Ctx, pts: number[][], col: string) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
const easeIn = (x: number) => clamp(x) ** 3;

// ---------------------------------------------------------------- 1. VisitCounter: "VISIT n/7", the number rolls like a slot reel
/** n = current number, prev = the one before, p = 0..1 progress of the roll into n */
export const visitCounter = (ctx: Ctx, cx: number, y: number, px: number, n: number, prev: number, p: number, col: string, accent: string) => {
  ctx.save(); ctx.font = font(px); ctx.textBaseline = "alphabetic";
  const a = "VISIT ", b = "/7", wa = ctx.measureText(a).width, wd = ctx.measureText("0").width * 1.05, wb = ctx.measureText(b).width;
  const x0 = cx - (wa + wd + wb) / 2;
  ctx.fillStyle = col; ctx.fillText(a, x0, y); ctx.fillText(b, x0 + wa + wd, y);
  // the reel window
  const top = y - px * 0.95, h = px * 1.15;
  ctx.save(); ctx.beginPath(); ctx.rect(x0 + wa - 4, top, wd + 8, h); ctx.clip();
  const q = clamp(p), k = q < 1 ? 1 - Math.pow(1 - q, 3) * Math.cos(q * 3) : 1;  // fast with a tiny settle
  ctx.fillStyle = accent; ctx.textAlign = "center";
  if (q < 1) { ctx.globalAlpha = 1 - q; ctx.fillText(String(prev), x0 + wa + wd / 2, y - h * k); ctx.globalAlpha = 1; }
  ctx.fillText(String(n), x0 + wa + wd / 2, y + h * (1 - k));
  // motion streaks while rolling
  if (q > 0 && q < 0.8) { ctx.globalAlpha = 0.25 * (1 - q); ctx.fillRect(x0 + wa + wd * 0.3, top, wd * 0.4, h); }
  ctx.restore(); ctx.restore();
};

// ---------------------------------------------------------------- 2. MoodMeter: a round face badge (drawn, so it looks the same on every machine)
export type Mood = "neutral" | "thinking" | "smile" | "happy";
const face = (ctx: Ctx, r: number, m: Mood) => {
  ell(ctx, 0, 0, r, r); ctx.fillStyle = "#FFD54A"; ctx.fill(); ctx.lineWidth = r * 0.06; ctx.strokeStyle = "#E0A800"; ctx.stroke();
  ctx.fillStyle = "#5B3A1A"; ctx.strokeStyle = "#5B3A1A"; ctx.lineCap = "round"; ctx.lineWidth = r * 0.09;
  const ey = -r * 0.15, ex = r * 0.33;
  if (m === "happy") { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * ex, ey + r * 0.05, r * 0.14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
  else for (const s of [-1, 1]) { ell(ctx, s * ex, ey, r * 0.08, r * (m === "thinking" && s > 0 ? 0.08 : 0.12)); ctx.fill(); }
  if (m === "thinking") { ctx.beginPath(); ctx.moveTo(ex - r * 0.15, ey - r * 0.32); ctx.lineTo(ex + r * 0.15, ey - r * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.38); ctx.lineTo(r * 0.2, r * 0.3); ctx.stroke();
    ell(ctx, r * 0.42, r * 0.62, r * 0.2, r * 0.16); ctx.fillStyle = "#F5B82E"; ctx.fill(); ctx.strokeStyle = "#E0A800"; ctx.lineWidth = r * 0.05; ctx.stroke(); }
  else if (m === "neutral") { ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.35); ctx.lineTo(r * 0.3, r * 0.35); ctx.stroke(); }
  else if (m === "smile") { ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.38, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.18); ctx.quadraticCurveTo(0, r * 0.85, r * 0.45, r * 0.18); ctx.closePath(); ctx.fillStyle = "#7A2E1A"; ctx.fill();
    ctx.fillStyle = "rgba(255,120,120,0.5)"; ell(ctx, -r * 0.6, r * 0.18, r * 0.16, r * 0.1); ctx.fill(); ell(ctx, r * 0.6, r * 0.18, r * 0.16, r * 0.1); ctx.fill(); }
};
/** from -> to cross-fade, p = 0..1, appear = 0..1 for the badge's own entrance */
export const moodMeter = (ctx: Ctx, x: number, y: number, r: number, from: Mood, to: Mood, p: number, appear: number, t: number) => {
  if (appear <= 0) return; const s = spring(appear * 0.6, 11, 6) * (1 + 0.04 * Math.sin(t * 3));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(ctx, 0, 0, r + 12, r + 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.teal; ctx.stroke();
  const q = clamp(p); if (q < 1) { ctx.save(); ctx.globalAlpha = 1 - q; face(ctx, r, from); ctx.restore(); }
  if (q > 0) { ctx.save(); ctx.globalAlpha = q; const b = 1 + 0.15 * Math.sin(q * Math.PI); ctx.scale(b, b); face(ctx, r, to); ctx.restore(); }
  ctx.restore();
};

// ---------------------------------------------------------------- 3. Stamp: a rubber stamp that slams down and shakes
export const STAMP = { NAHI: C.wrong, "DEKHTE HAIN": C.warn, "LIKH DIYA": C.right } as const;
export type StampWord = keyof typeof STAMP;
/** s = seconds since the slam started (impact at 0.14 s); returns the screen-shake offset to apply to the whole frame */
export const stampShake = (s: number) => (s < 0.14 || s > 0.6 ? [0, 0] : [Math.sin(s * 70) * 16 * Math.exp(-(s - 0.14) * 9), Math.cos(s * 55) * 10 * Math.exp(-(s - 0.14) * 9)]);
export const stamp = (ctx: Ctx, env: Env, word: StampWord, cx: number, cy: number, s: number, out = 0) => {
  if (s <= 0 || out >= 1) return; const col = STAMP[word], sc = env.scale;
  const k = s < 0.14 ? lerp(2.6, 1, easeIn(s / 0.14)) : 1 + 0.06 * Math.exp(-(s - 0.14) * 12) * Math.sin((s - 0.14) * 40);
  const px = word.length > 6 ? 104 : 140;
  const L = layer(env, "stamp", 1080 * sc, 600 * sc), c = L.ctx; c.scale(sc, sc); c.translate(540, 300); c.rotate(-0.17);
  c.font = font(px); const w = c.measureText(word).width + 90, h = px * 1.45;
  c.strokeStyle = col; c.lineWidth = 14; rr(c, -w / 2, -h / 2, w, h, 22); c.stroke(); c.lineWidth = 5; rr(c, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 14); c.stroke();
  c.fillStyle = col; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(word, 0, px * 0.06);
  // worn ink: knock out small specks so it reads as a rubber stamp
  c.globalCompositeOperation = "destination-out"; const r = rng(word.length * 7 + 3);
  for (let i = 0; i < 150; i++) { const x = (r() - 0.5) * w, y = (r() - 0.5) * h, rad = 1 + r() * 3; c.globalAlpha = 0.25 + r() * 0.5; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill(); }
  ctx.save(); ctx.globalAlpha = clamp(s / 0.08) * (1 - out) * 0.94; ctx.translate(cx, cy); ctx.scale(k, k); ctx.drawImage(L.canvas, -540, -300, 1080, 600); ctx.restore();
};

// ---------------------------------------------------------------- 4. ChangeCard: slides up, holds ~2.5 s, slides away
export const changeCard = (ctx: Ctx, text: string, s: number, hold = 2.5) => {
  if (s <= 0 || s > hold + 0.8) return;
  const up = spring(s, 10, 7), down = ease(prog(s, hold + 0.35, hold + 0.75)), y = lerp(1940, 1652, up) + down * 300;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.22)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 6; rr(ctx, 40, y, 1000, 228, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  rr(ctx, 40, y, 22, 228, 11); ctx.fillStyle = C.teal; ctx.fill();
  ctx.save(); ctx.font = font(38); const lw = ctx.measureText("What changed?").width + 40; rr(ctx, 96, y + 26, lw, 58, 29); ctx.fillStyle = C.tealLight; ctx.fill();
  ctx.fillStyle = C.teal; ctx.textBaseline = "middle"; ctx.fillText("What changed?", 116, y + 57);
  let px = 54; ctx.font = font(px); while (ctx.measureText(text).width > 900 && px > 42) { px -= 2; ctx.font = font(px); }
  ctx.fillStyle = C.ink; ctx.fillText(text, 100, y + 152); ctx.restore();
};

// ---------------------------------------------------------------- 5. Confetti: one burst in brand teal and white
export const confetti = (ctx: Ctx, cx: number, cy: number, s: number) => {
  if (s <= 0 || s > 2.6) return; const r = rng(77), cols = [C.teal, C.white, "#14878C", C.tealLight, "#7FD1CC"];
  for (let i = 0; i < 110; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5, v = 700 + r() * 1100, spin = (r() - 0.5) * 14, w = 14 + r() * 16, h = 8 + r() * 10, c = cols[i % cols.length], drag = 0.9 + r() * 0.5;
    const x = cx + Math.cos(a) * v * (1 - Math.exp(-s * 2.2 * drag)) / (2.2 * drag) + Math.sin(s * 4 + i) * 20, y = cy + Math.sin(a) * v * (1 - Math.exp(-s * 2.2 * drag)) / (2.2 * drag) + 520 * s * s * 0.5;
    ctx.save(); ctx.globalAlpha = 1 - prog(s, 1.8, 2.6); ctx.translate(x, y); ctx.rotate(spin * s + i); ctx.scale(1, Math.cos(s * 9 + i)); ctx.fillStyle = c;
    if (c === C.white) { ctx.strokeStyle = "#B9DADA"; ctx.lineWidth = 2; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h); } else ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
};

// ---------------------------------------------------------------- full-width clinic (1080 wide)
export const clinicWide = (ctx: Ctx, t: number) => {
  const FLOOR = 1320;
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, "#F2FAFA"); g.addColorStop(1, C.tealLight); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, FLOOR);
  ctx.fillStyle = "#D3ECEC"; ctx.fillRect(0, 1110, 1080, 30);
  // window with blinds, and a certificate frame
  rr(ctx, 60, 560, 170, 210, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#B9DADA"; ctx.stroke();
  ctx.fillStyle = "#CFE8E8"; for (let i = 0; i < 6; i++) ctx.fillRect(72, 576 + i * 32, 146, 14);
  const f = ctx.createLinearGradient(0, FLOOR, 0, 1920); f.addColorStop(0, "#CFE3E3"); f.addColorStop(1, "#BCD6D6"); ctx.fillStyle = f; ctx.fillRect(0, FLOOR, 1080, 600);
  ctx.fillStyle = "#A9C9C9"; ctx.fillRect(0, FLOOR - 6, 1080, 10);
  // dental chair, centre back
  ctx.fillStyle = "#C8D3D6"; rr(ctx, 560, 1200, 40, 120, 8); ctx.fill(); rr(ctx, 480, 1306, 200, 22, 11); ctx.fill();
  poly(ctx, [[420, 1170], [700, 1140], [712, 1196], [432, 1222]], C.teal); poly(ctx, [[660, 1146], [760, 930], [786, 944], [712, 1170]], C.tealDark);
  rr(ctx, 752, 896, 66, 50, 20); ctx.fillStyle = C.teal; ctx.fill();
  // overhead light on an arm
  const sway = Math.sin(t * 0.8) * 3; ctx.lineCap = "round"; ctx.lineWidth = 14; ctx.strokeStyle = "#B4C2C6";
  ctx.beginPath(); ctx.moveTo(1080, 640); ctx.lineTo(920, 700); ctx.lineTo(640 + sway, 790); ctx.stroke();
  ctx.save(); ctx.translate(620 + sway, 805); ctx.rotate(-0.2); rr(ctx, -70, -26, 140, 52, 24); ctx.fillStyle = "#E9EFF1"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "#B4C2C6"; ctx.stroke();
  ell(ctx, 0, 16, 52, 12); ctx.fillStyle = "#FFF6CC"; ctx.fill(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.16; poly(ctx, [[580, 830], [660, 830], [760, 1150], [450, 1170]], "#FFF6CC"); ctx.restore();
};

// ---------------------------------------------------------------- assistant / receptionist (behind a desk), head centre (hx, hy)
export const assistant = (ctx: Ctx, hx: number, hy: number, talk: number, reach: number, t: number) => {
  const sk = "#C4865C", skd = "#A86E48";
  // body (uniform top)
  poly(ctx, [[hx - 80, hy + 110], [hx + 80, hy + 110], [hx + 96, hy + 260], [hx - 96, hy + 260]], "#3E9C9C");
  poly(ctx, [[hx - 20, hy + 104], [hx + 20, hy + 104], [hx, hy + 140]], sk);
  // arms; the right one reaches out to take the note
  ctx.lineCap = "round"; ctx.lineWidth = 30; ctx.strokeStyle = "#3E9C9C"; ctx.beginPath(); ctx.moveTo(hx - 74, hy + 124); ctx.lineTo(hx - 96, hy + 210); ctx.stroke();
  const rx = lerp(hx + 70, hx + 150, reach), ry = lerp(hy + 220, hy + 150, reach);
  ctx.beginPath(); ctx.moveTo(hx + 74, hy + 124); ctx.lineTo(rx, ry); ctx.stroke(); ell(ctx, rx + 6, ry, 15, 13); ctx.fillStyle = sk; ctx.fill();
  ctx.fillStyle = skd; rr(ctx, hx - 16, hy + 56, 32, 50, 10); ctx.fill();
  // hair behind, face, bun
  ctx.fillStyle = C.hair; ell(ctx, hx, hy - 6, 62, 76); ctx.fill(); ell(ctx, hx - 6, hy - 78, 30, 24); ctx.fill();
  ell(ctx, hx, hy + 6, 50, 62); ctx.fillStyle = sk; ctx.fill();
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(hx, hy - 30, 54, 40, 0, Math.PI, Math.PI * 2); ctx.fill();
  for (const s of [-1, 1]) { ell(ctx, hx + s * 18, hy + 2, 8, 9); ctx.fillStyle = C.white; ctx.fill(); ell(ctx, hx + s * 18 + 2, hy + 3, 4.5, 5.5); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.strokeStyle = C.hair; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + s * 8, hy - 14); ctx.lineTo(hx + s * 28, hy - 16); ctx.stroke(); }
  ell(ctx, hx - 50, hy + 22, 4, 4); ctx.fillStyle = "#F2C94C"; ctx.fill(); ell(ctx, hx + 50, hy + 22, 4, 4); ctx.fill();
  ell(ctx, hx, hy + 6, 3, 3); ctx.fillStyle = "#B8434E"; ctx.fill();                               // bindi
  if (talk > 0.05) { ell(ctx, hx, hy + 36, 9, 2 + talk * 7); ctx.fillStyle = "#6A2B2B"; ctx.fill(); }
  else { ctx.strokeStyle = "#8C3A3A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy + 28, 12, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
};
export const desk = (ctx: Ctx, x: number, y: number, w: number, h: number) => {
  rr(ctx, x - 10, y - 18, w + 20, 30, 10); ctx.fillStyle = "#E9EFF1"; ctx.fill();
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = C.teal; ctx.fill(); ctx.fillStyle = C.tealDark; ctx.fillRect(x, y + h - 30, w, 30);
  ctx.save(); ctx.font = font(34); ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.textAlign = "center"; ctx.fillText("RECEPTION", x + w / 2, y + h / 2 + 4); ctx.restore();
};

// ---------------------------------------------------------------- a seated waiting patient (small, background)
export const patient = (ctx: Ctx, x: number, y: number, shirt: string, skin: string, t: number, i: number) => {
  const b = Math.sin(t * 1.2 + i * 1.7) * 2;
  rr(ctx, x - 50, y + 110, 100, 18, 6); ctx.fillStyle = "#9AA9AD"; ctx.fill(); ctx.fillRect(x - 44, y + 128, 8, 70); ctx.fillRect(x + 36, y + 128, 8, 70);
  rr(ctx, x - 36, y + 30 + b, 72, 96, 22); ctx.fillStyle = shirt; ctx.fill();
  ctx.lineCap = "round"; ctx.lineWidth = 22; ctx.strokeStyle = "#3D4A5C"; ctx.beginPath(); ctx.moveTo(x - 14, y + 118); ctx.lineTo(x + 30, y + 124); ctx.lineTo(x + 34, y + 190); ctx.stroke();
  ell(ctx, x, y + b, 30, 36); ctx.fillStyle = skin; ctx.fill(); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(x, y - 12 + b, 32, 24, 0, Math.PI, Math.PI * 2); ctx.fill();
  if (i % 2) { ctx.fillStyle = "#E9EFF1"; rr(ctx, x - 22, y + 50 + b, 44, 30, 4); ctx.fill(); } // someone reading
};

// ---------------------------------------------------------------- the waiting room set
export const waitingRoom = (ctx: Ctx, t: number) => {
  const g = ctx.createLinearGradient(0, 0, 0, 1320); g.addColorStop(0, "#F6FBFB"); g.addColorStop(1, "#E3F1F1"); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1320);
  ctx.fillStyle = "#CFE3E3"; ctx.fillRect(0, 1320, 1080, 600); ctx.fillStyle = "#A9C9C9"; ctx.fillRect(0, 1314, 1080, 10);
  // the surgery door with its lit sign and a round window (the doctor's cap behind it)
  rr(ctx, 720, 520, 300, 800, 10); ctx.fillStyle = "#5F7E83"; ctx.fill(); rr(ctx, 740, 540, 260, 780, 8); ctx.fillStyle = "#7C9BA0"; ctx.fill();
  ell(ctx, 870, 700, 62, 62); ctx.fillStyle = "#DDEFF1"; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = "#5F7E83"; ctx.stroke();
  ctx.save(); ell(ctx, 870, 700, 58, 58); ctx.clip(); ell(ctx, 880, 740, 34, 40); ctx.fillStyle = "#A86E4C"; ctx.fill(); ctx.fillStyle = "#3E8A66"; ctx.beginPath(); ctx.ellipse(880, 722, 36, 28, 0, Math.PI, Math.PI * 2); ctx.fill(); ctx.restore();
  ell(ctx, 760, 960, 12, 12); ctx.fillStyle = "#E9EFF1"; ctx.fill();
  const glow = 0.75 + 0.25 * Math.sin(t * 5);
  ctx.save(); ctx.shadowColor = C.wrong; ctx.shadowBlur = 30 * glow; rr(ctx, 560, 400, 500, 92, 18); ctx.fillStyle = "#2B1416"; ctx.fill(); ctx.restore();
  ctx.save(); ctx.font = font(42); ctx.fillStyle = `rgba(255,120,120,${glow})`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Surgery in progress", 810, 448); ctx.restore();
  // a full row of waiting patients
  const P: [string, string][] = [["#E07A5F", "#C68B62"], ["#81B29A", "#A86E4C"], ["#F2CC8F", "#B57A52"], ["#6D9DC5", "#C98B62"], ["#B388EB", "#9E6446"]];
  P.forEach(([s, k], i) => patient(ctx, 90 + i * 125, 760, s, k, t, i));
};

// ---------------------------------------------------------------- clock icon (time passing)
export const clock = (ctx: Ctx, x: number, y: number, r: number, t: number) => {
  ell(ctx, x, y, r, r); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.teal; ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineCap = "round"; const a = t * 4, b = t * 0.33;
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(b) * r * 0.5, y - Math.cos(b) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(a) * r * 0.75, y - Math.cos(a) * r * 0.75); ctx.stroke();
  ell(ctx, x, y, 6, 6); ctx.fillStyle = C.teal; ctx.fill();
};

// ---------------------------------------------------------------- dosing chart
export const dosingChart = (ctx: Ctx, x: number, y: number, w: number, s: number) => {
  if (s <= 0) return; const k = spring(s, 10, 6.5);
  const rows = ["20 mg pehle", "10 mg har 4–6 ghante", "Max 40 mg/din", "Max 5 din"], h = 110 + rows.length * 72;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.2)"; ctx.shadowBlur = 24; rr(ctx, x, y, w, h, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  rr(ctx, x, y, w, 86, 30); ctx.fillStyle = C.teal; ctx.fill(); ctx.fillRect(x, y + 50, w, 36);
  ctx.font = font(44); ctx.fillStyle = C.white; ctx.textBaseline = "middle"; ctx.fillText("Dosing", x + 34, y + 46);
  rows.forEach((r, i) => { const a = clamp((s - 0.35 - i * 0.45) * 4); if (a <= 0) return; const ry = y + 130 + i * 72;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - a) * 30, 0);
    ell(ctx, x + 46, ry, 20, 20); ctx.fillStyle = i < 2 ? C.teal : C.warn; ctx.fill(); ctx.fillStyle = C.white; ctx.font = font(26); ctx.textAlign = "center"; ctx.fillText(String(i + 1), x + 46, ry + 2);
    ctx.textAlign = "left"; ctx.font = font(42); ctx.fillStyle = C.ink; ctx.fillText(r, x + 82, ry + 2);
    if (i < rows.length - 1) { ctx.strokeStyle = "#B9DADA"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 46, ry + 24); ctx.lineTo(x + 46, ry + 48); ctx.stroke(); }
    ctx.restore(); });
  ctx.restore();
};

// ---------------------------------------------------------------- tooth-shaped tablet + the dissolve demo
const toothTab = (ctx: Ctx, x: number, y: number, s: number, col = C.white) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  ctx.moveTo(-20, -12); ctx.bezierCurveTo(-24, -26, -6, -26, 0, -20); ctx.bezierCurveTo(6, -26, 24, -26, 20, -12); ctx.lineTo(15, 6); ctx.lineTo(11, 22); ctx.lineTo(5, 22);
  ctx.lineTo(0, 8); ctx.lineTo(-5, 22); ctx.lineTo(-11, 22); ctx.lineTo(-15, 6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#B9C8CC"; ctx.stroke(); ctx.restore();
};
export const dissolveDemo = (ctx: Ctx, s: number, drop: number, dis: [number, number], t: number) => {
  if (s <= 0) return; const a = clamp(s * 3);
  ctx.save(); ctx.globalAlpha = a; ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.18)"; ctx.shadowBlur = 24; rr(ctx, 40, 340, 1000, 430, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  // glass
  const gx = 240, top = 400, bot = 720, wl = 448;
  const fizz = clamp((t - dis[0]) / (dis[1] - dis[0])), cloud = Math.sin(fizz * Math.PI) * 0.35;
  ctx.beginPath(); ctx.moveTo(gx - 110, wl); ctx.lineTo(gx + 110, wl); ctx.lineTo(gx + 90, bot); ctx.lineTo(gx - 90, bot); ctx.closePath();
  ctx.fillStyle = `rgba(${Math.round(lerp(150, 230, cloud))},${Math.round(lerp(205, 236, cloud))},245,0.85)`; ctx.fill();
  ctx.strokeStyle = "#9FB6BE"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(gx - 118, top); ctx.lineTo(gx - 92, bot + 4); ctx.lineTo(gx + 92, bot + 4); ctx.lineTo(gx + 118, top); ctx.stroke();
  ctx.save(); ctx.globalAlpha = a * 0.6; ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const x = gx - 110 + i * 11; ctx.lineTo(x, wl + Math.sin(t * 5 + i) * 3); } ctx.stroke(); ctx.restore();
  // the tablet: falls in, then fizzes away with rising bubbles
  const fall = easeIn(prog(t, drop, drop + 0.35)), ty = lerp(260, 690, fall), ts = 1.5 * (1 - fizz);
  if (t >= drop - 0.3 && ts > 0.05) toothTab(ctx, gx + Math.sin(t * 20) * 2 * fizz, ty, ts);
  if (t > drop + 0.35 && fizz < 1) { const r = rng(9); for (let i = 0; i < 26; i++) { const ph = (t * (0.8 + r() * 0.8) + r()) % 1, bx = gx + (r() - 0.5) * 140, by = lerp(700, wl + 6, ph);
      ell(ctx, bx, by, 4 + r() * 6, 4 + r() * 6); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.5; ctx.stroke(); } }
  // the timer: counts, then stops under 30 s
  const secs = Math.min(28, Math.floor(28 * prog(t, dis[0], dis[1]))), done = t >= dis[1];
  ctx.font = font(120); ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = done ? C.right : C.ink; ctx.fillText(`00:${String(secs).padStart(2, "0")}`, 720, 520);
  if (done) { const k = spring(t - dis[1], 12, 7); ctx.save(); ctx.translate(720, 578); ctx.scale(k, k); rr(ctx, -170, -34, 340, 68, 34); ctx.fillStyle = C.right; ctx.fill();
    ctx.fillStyle = C.white; ctx.font = font(42); ctx.textBaseline = "middle"; ctx.fillText("< 30 sec", 0, 3); ctx.restore(); }
  // the tooth-shaped tablet strip
  rr(ctx, 520, 630, 400, 110, 18); ctx.fillStyle = "#DCE6EA"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#B9C8CC"; ctx.stroke();
  for (let i = 0; i < 4; i++) { ell(ctx, 575 + i * 96, 685, 38, 38); ctx.fillStyle = "rgba(255,255,255,0.7)"; ctx.fill(); toothTab(ctx, 575 + i * 96, 687, 1.25); }
  ctx.textAlign = "left"; ctx.restore();
};

// ---------------------------------------------------------------- Dentaforce-DT pack (placeholder box, or the user's image)
export const dentaforcePack = (ctx: Ctx, img: CanvasImageSource | undefined, cx: number, cy: number, t: number) => {
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 2) * 6);
  if (img) { ctx.drawImage(img, -230, -280, 460, 560); ctx.restore(); return; }
  // a carton seen in 3/4: front face + a side face
  poly(ctx, [[150, -250], [210, -290], [210, 230], [150, 270]], "#D5E3E6");
  poly(ctx, [[-150, -250], [150, -250], [210, -290], [-90, -290]], "#EEF4F5");
  const g = ctx.createLinearGradient(-150, 0, 150, 0); g.addColorStop(0, "#F3F7F8"); g.addColorStop(1, C.white); ctx.fillStyle = g; ctx.fillRect(-150, -250, 300, 520);
  ctx.fillStyle = C.teal; ctx.fillRect(-150, -120, 300, 150); ctx.fillStyle = C.warn; ctx.fillRect(-150, 30, 300, 12);
  ctx.fillStyle = C.white; ctx.font = font(46); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Dentaforce", 0, -66); ctx.font = font(40); ctx.fillText("DT", 0, -12);
  toothTab(ctx, 0, 140, 2.2); ctx.fillStyle = C.teal; ctx.font = font(24); ctx.fillText("Roots Mankind", 0, -200); ctx.fillStyle = C.grey; ctx.font = font(22); ctx.fillText("Mouth-dissolving tablets", 0, 220);
  const sx = ((t * 0.5) % 1) * 460 - 230; ctx.save(); ctx.beginPath(); ctx.rect(-150, -250, 300, 520); ctx.clip(); ctx.globalAlpha = 0.3;
  poly(ctx, [[sx - 20, -260], [sx + 20, -260], [sx - 50, 280], [sx - 90, 280]], C.white); ctx.restore();
  ctx.restore();
};
