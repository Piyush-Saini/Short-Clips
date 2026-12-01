// ROOTS MANKIND — reusable drawing kit for the "wrong vs right" training reel.
// Everything is a pure function of its arguments (no clock, no Math.random): same frame, same pixels.
import type { Ctx, Env, Layer } from "./core";
import { POPPINS_BOLD } from "../../assets/fonts/poppinsBold";

// ---------------------------------------------------------------- brand
export const C = {
  teal: "#0E6E72", tealDark: "#0A5457", tealLight: "#E6F4F4", white: "#FFFFFF",
  wrong: "#E5484D", right: "#22A06B", warn: "#F5A524", ink: "#1F2A2E", grey: "#8A9699",
  scrubs: "#A9D2EE", scrubsDark: "#86BBE0", skinDoc: "#B97A57", skinDocDark: "#9E6446",
  skinRahul: "#C98B62", skinRahulDark: "#AE714B", hair: "#1B1616", shirt: "#F4F8FB", shirtShade: "#DCE6EE",
  tie: "#8B2E3C", trousers: "#2B3A55", folder: "#0E6E72", calm: "#4DA3FF",
};
export const FONT = "RootsPoppins";
export const font = (px: number) => `${px}px ${FONT}, Poppins, sans-serif`;

// register the bundled Poppins Bold before frame 0 (the page host waits on document.fonts.ready)
let fontAdded = false;
export const registerFont = () => {
  if (fontAdded) return; fontAdded = true;
  const g = globalThis as unknown as { FontFace?: new (f: string, s: ArrayBuffer, d?: Record<string, string>) => { load(): Promise<unknown> }; document?: { fonts: { add(f: unknown): void } } };
  if (!g.FontFace || !g.document) return;
  const bin = atob(POPPINS_BOLD), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  const face = new g.FontFace(FONT, u8.buffer, { weight: "1 1000", style: "normal" }); g.document.fonts.add(face); void face.load();
};

// ---------------------------------------------------------------- time helpers
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, a: number, b: number) => clamp((t - a) / Math.max(1e-6, b - a));
export const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
/** a soft spring from 0 to 1 with a small overshoot; s = seconds since start */
export const spring = (s: number, k = 9, damp = 5.5) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(k * s));
export const mixHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(t)))).join(",")})`;
};

// ---------------------------------------------------------------- surfaces
export const layer = (env: Env, key: string, w: number, h: number): Layer => {
  const k = `roots:${key}:${w}x${h}`; let l = env.cache.get(k) as Layer | undefined;
  if (!l) { l = env.canvas(w, h); env.cache.set(k, l); }
  const c = l.ctx as Ctx & { reset?: () => void };
  if (typeof c.reset === "function") c.reset(); else { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }
  c.clearRect(0, 0, w, h); return l;
};

// ---------------------------------------------------------------- shapes
export const rr = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
};
const ell = (ctx: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); };
const fillPoly = (ctx: Ctx, pts: number[][], col: string) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
const limb = (ctx: Ctx, pts: number[][], w: number, col: string) => {
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.restore();
};

// ---------------------------------------------------------------- text
export const wrap = (ctx: Ctx, text: string, maxW: number) => {
  const out: string[] = []; let cur = "";
  for (const w of text.split(" ")) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-zÀ-ɏ]/g, "");
/** draw wrapped text, revealing `shown` characters, colouring keyword words */
export const typeText = (ctx: Ctx, full: string, shown: number, x: number, y: number, maxW: number, px: number, lh: number,
  col: string, hi: string[] = [], hiCol = C.teal, align: "left" | "center" = "left") => {
  ctx.font = font(px); ctx.textBaseline = "alphabetic";
  const lines = wrap(ctx, full, maxW); let used = 0;
  lines.forEach((ln, li) => {
    const lineStart = used; used += ln.length + 1;
    const vis = clamp(shown - lineStart, 0, ln.length); if (vis <= 0) return;
    let cx = align === "center" ? x - ctx.measureText(ln).width / 2 : x; let k = 0;
    for (const word of ln.split(" ")) {
      const seg = word.slice(0, Math.max(0, vis - k)); if (!seg) break;
      ctx.fillStyle = hi.includes(norm(word)) ? hiCol : col; ctx.fillText(seg, cx, y + li * lh);
      cx += ctx.measureText(word + " ").width; k += word.length + 1;
    }
  });
  return lines.length;
};
export const lineCount = (ctx: Ctx, text: string, maxW: number, px: number) => { ctx.font = font(px); return wrap(ctx, text, maxW).length; };

// ---------------------------------------------------------------- logo
export const logo = (ctx: Ctx, x: number, y: number, px: number, col: string, bg?: string) => {
  ctx.save(); ctx.font = font(px); const w = ctx.measureText("Roots Mankind").width, icon = px * 0.9;
  if (bg) { rr(ctx, x - px * 0.35, y - px * 0.95, w + icon + px * 1.05, px * 1.45, px * 0.72); ctx.fillStyle = bg; ctx.fill(); }
  // a tooth with roots: the mark
  const s = icon / 40, ix = x + icon / 2, iy = y - px * 0.3; ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(ix - 16 * s, iy - 14 * s); ctx.bezierCurveTo(ix - 18 * s, iy - 24 * s, ix - 6 * s, iy - 24 * s, ix, iy - 19 * s);
  ctx.bezierCurveTo(ix + 6 * s, iy - 24 * s, ix + 18 * s, iy - 24 * s, ix + 16 * s, iy - 14 * s); ctx.lineTo(ix + 11 * s, iy + 4 * s);
  ctx.lineTo(ix + 9 * s, iy + 20 * s); ctx.lineTo(ix + 4 * s, iy + 20 * s); ctx.lineTo(ix, iy + 4 * s); ctx.lineTo(ix - 4 * s, iy + 20 * s);
  ctx.lineTo(ix - 9 * s, iy + 20 * s); ctx.lineTo(ix - 11 * s, iy + 4 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = col; ctx.textBaseline = "alphabetic"; ctx.fillText("Roots Mankind", x + icon + px * 0.3, y); ctx.restore();
  return w + icon + px * 0.3;
};

// ---------------------------------------------------------------- clinic background (one half, 540 wide)
export const clinic = (ctx: Ctx, t: number) => {
  const W = 540, FLOOR = 1080;
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR); g.addColorStop(0, "#F2FAFA"); g.addColorStop(1, C.tealLight);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, FLOOR);
  // wall stripe and a framed tooth chart
  ctx.fillStyle = "#D3ECEC"; ctx.fillRect(0, 880, W, 26);
  rr(ctx, 40, 470, 120, 150, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#B9DADA"; ctx.stroke();
  ctx.fillStyle = "#CFE8E8"; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { rr(ctx, 58 + i * 34, 494 + j * 56, 22, 34, 8); ctx.fill(); }
  // floor
  const f = ctx.createLinearGradient(0, FLOOR, 0, 1920); f.addColorStop(0, "#CFE3E3"); f.addColorStop(1, "#BCD6D6");
  ctx.fillStyle = f; ctx.fillRect(0, FLOOR, W, 1920 - FLOOR); ctx.fillStyle = "#A9C9C9"; ctx.fillRect(0, FLOOR - 6, W, 10);
  // dental chair (reclined), right side
  ctx.fillStyle = "#C8D3D6"; rr(ctx, 400, 1000, 30, 82, 6); ctx.fill(); rr(ctx, 340, 1070, 150, 18, 9); ctx.fill();
  fillPoly(ctx, [[300, 990], [520, 960], [530, 1000], [310, 1025]], C.teal);           // seat
  fillPoly(ctx, [[470, 965], [540, 800], [560, 812], [515, 985]], C.tealDark);         // back
  rr(ctx, 520, 770, 50, 40, 16); ctx.fillStyle = C.teal; ctx.fill();                   // headrest
  // overhead light on an arm (a gentle sway)
  const sway = Math.sin(t * 0.8) * 2;
  limb(ctx, [[560, 420], [470, 470], [430 + sway, 590]], 12, "#B4C2C6");
  ctx.save(); ctx.translate(430 + sway, 610); ctx.rotate(-0.25);
  rr(ctx, -55, -22, 110, 44, 20); ctx.fillStyle = "#E9EFF1"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#B4C2C6"; ctx.stroke();
  ell(ctx, 0, 14, 40, 10); ctx.fillStyle = "#FFF6CC"; ctx.fill(); ctx.restore();
  // a soft light cone onto the chair
  ctx.save(); ctx.globalAlpha = 0.18; fillPoly(ctx, [[400, 630], [460, 630], [560, 940], [320, 960]], "#FFF6CC"); ctx.restore();
};

// ---------------------------------------------------------------- characters
export type DocState = { expr: "neutral" | "impatient" | "pleased"; watch: number; chair: number; nod: number; talk: number; t: number };
/** Dr. Mehta, seated on a stool beside the chair; head centre ~ (170, 745) in half coords */
export type DocLook = { scrubs: string; scrubsDark: string; skin: string; skinDark: string; cap?: string; grey?: boolean };
export const MEHTA: DocLook = { scrubs: C.scrubs, scrubsDark: C.scrubsDark, skin: C.skinDoc, skinDark: C.skinDocDark, grey: true };
export const KAPOOR: DocLook = { scrubs: "#2F6B4F", scrubsDark: "#245540", skin: "#A86E4C", skinDark: "#8C5A3C", cap: "#3E8A66", grey: true };
export const doctor = (ctx: Ctx, d: DocState, P: DocLook = MEHTA) => {
  const hx = 170, hy = 745, sk = P.skin;
  // stool
  ctx.fillStyle = "#9AA9AD"; rr(ctx, 150, 960, 14, 110, 6); ctx.fill(); ell(ctx, 157, 1075, 60, 10); ctx.fill();
  ell(ctx, 160, 955, 75, 18); ctx.fillStyle = "#56676C"; ctx.fill();
  // legs (thighs to the right, shins down)
  limb(ctx, [[150, 935], [255, 945], [262, 1050]], 48, P.scrubsDark);
  limb(ctx, [[180, 930], [280, 935], [292, 1045]], 46, P.scrubs);
  ctx.fillStyle = "#2E3436"; rr(ctx, 240, 1040, 50, 22, 10); ctx.fill(); rr(ctx, 272, 1036, 52, 22, 10); ctx.fill();
  // torso
  fillPoly(ctx, [[88, 840], [252, 840], [236, 950], [108, 950]], P.scrubs);
  fillPoly(ctx, [[88, 840], [118, 840], [126, 950], [108, 950]], P.scrubsDark);
  fillPoly(ctx, [[146, 838], [194, 838], [170, 885]], sk);                               // V neck
  ctx.strokeStyle = P.scrubsDark; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(146, 838); ctx.lineTo(170, 885); ctx.lineTo(194, 838); ctx.stroke();
  rr(ctx, 196, 872, 34, 30, 4); ctx.strokeStyle = P.scrubsDark; ctx.stroke();            // chest pocket
  limb(ctx, [[205, 872], [205, 860]], 4, C.teal);                                         // pen
  // back arm (screen-left): relaxed on the lap, or raised to read the watch
  const w = ease(d.watch);
  const elbowL = [lerp(92, 110, w), lerp(900, 880, w)], handL = [lerp(150, 175, w), lerp(940, 828, w)];
  limb(ctx, [[98, 852], elbowL, handL], 36, P.scrubsDark);
  limb(ctx, [elbowL, handL], 28, P.skinDark);
  ctx.fillStyle = "#2E3436"; rr(ctx, handL[0] - 22, handL[1] - 12, 22, 22, 4); ctx.fill();     // watch strap
  ctx.fillStyle = C.white; ell(ctx, handL[0] - 11, handL[1] - 1, 8, 8); ctx.fill();
  // front arm (screen-right): resting on the knee
  limb(ctx, [[242, 852], [262, 915], [300, 935]], 36, P.scrubs);
  limb(ctx, [[262, 915], [300, 935]], 26, sk); ell(ctx, 306, 936, 14, 12); ctx.fillStyle = sk; ctx.fill();
  // neck + pulled-down mask
  ctx.fillStyle = P.skinDark; rr(ctx, 150, 800, 40, 46, 10); ctx.fill();
  // head (tilts for the nod and the watch glance)
  const tilt = w * 0.16 + Math.sin(d.nod * Math.PI * 4) * 0.07 * (d.nod > 0 && d.nod < 1 ? 1 : 0) - d.chair * 0.05;
  const look = lerp(1, -0.2, w) + d.chair * 0.6, lookY = w * 4;
  ctx.save(); ctx.translate(hx, hy + 60); ctx.rotate(tilt); ctx.translate(-hx, -(hy + 60));
  ell(ctx, hx - 58, hy + 6, 12, 18); ctx.fillStyle = P.skinDark; ctx.fill();          // ear
  ell(ctx, hx, hy, 60, 72); ctx.fillStyle = sk; ctx.fill();
  // hair + temples greying a little (around 40)
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(hx, hy - 30, 64, 48, 0, Math.PI * 1.02, Math.PI * 2.0); ctx.fill();
  fillPoly(ctx, [[hx - 62, hy - 30], [hx - 50, hy - 2], [hx - 44, hy - 30]], C.hair);
  ctx.fillStyle = "#6E6A6A"; fillPoly(ctx, [[hx - 60, hy - 18], [hx - 52, hy - 4], [hx - 50, hy - 20]], "#6E6A6A");
  if (P.cap) { ctx.fillStyle = P.cap; ctx.beginPath(); ctx.ellipse(hx, hy - 34, 66, 52, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.fill();
    rr(ctx, hx - 66, hy - 40, 132, 18, 8); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,0.18)"; for (let i = 0; i < 4; i++) { ell(ctx, hx - 36 + i * 24, hy - 62 + (i % 2) * 10, 5, 5); ctx.fill(); } }
  // short beard shadow
  ctx.save(); ctx.globalAlpha = 0.28; ctx.beginPath(); ctx.ellipse(hx + 4, hy + 34, 48, 36, 0, 0, Math.PI); ctx.fillStyle = C.hair; ctx.fill(); ctx.restore();
  // eyes
  const ex = [hx - 18, hx + 26];
  for (const x of ex) { ell(ctx, x, hy - 4, 11, d.expr === "pleased" ? 6 : 9); ctx.fillStyle = C.white; ctx.fill(); ell(ctx, x + look * 4, hy - 4 + lookY, 5, 6); ctx.fillStyle = C.ink; ctx.fill(); }
  // brows
  ctx.strokeStyle = C.hair; ctx.lineWidth = 6; ctx.lineCap = "round";
  const bf = d.expr === "impatient" ? 1 : 0, bp = d.expr === "pleased" ? 1 : 0;
  ctx.beginPath(); ctx.moveTo(ex[0] - 13, hy - 22 - bp * 4); ctx.lineTo(ex[0] + 12, hy - 22 + bf * 8 - bp * 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ex[1] - 12, hy - 22 + bf * 8 - bp * 6); ctx.lineTo(ex[1] + 13, hy - 22 - bp * 4); ctx.stroke();
  // nose
  ctx.lineWidth = 4; ctx.strokeStyle = P.skinDark; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 2); ctx.quadraticCurveTo(hx + 16, hy + 20, hx + 4, hy + 24); ctx.stroke();
  // mouth
  ctx.lineWidth = 5; ctx.strokeStyle = "#5A2E22"; const my = hy + 42;
  if (d.talk > 0.05) { ell(ctx, hx + 4, my, 12, 3 + d.talk * 9); ctx.fillStyle = "#5A2E22"; ctx.fill(); }
  else if (d.expr === "impatient") { ctx.beginPath(); ctx.moveTo(hx - 14, my + 4); ctx.quadraticCurveTo(hx + 4, my - 6, hx + 22, my + 4); ctx.stroke(); }
  else if (d.expr === "pleased") { ctx.beginPath(); ctx.moveTo(hx - 16, my - 4); ctx.quadraticCurveTo(hx + 4, my + 14, hx + 24, my - 4); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(hx - 10, my); ctx.lineTo(hx + 18, my); ctx.stroke(); }
  ctx.restore();
  // mask pulled down around the neck (drawn over the chin line, outside the head tilt)
  rr(ctx, 128, 812, 86, 30, 12); ctx.fillStyle = "#CFE6F5"; ctx.fill(); ctx.strokeStyle = "#A9CBE2"; ctx.lineWidth = 3; ctx.stroke();
  limb(ctx, [[130, 820], [114, 772]], 3, "#E8F2F9"); limb(ctx, [[212, 820], [222, 772]], 3, "#E8F2F9");
};

export type RahulState = { pose: "nervous" | "confident" | "idle"; talk: number; t: number };
/** Rahul (MR), standing in the foreground; head centre ~ (400, 1160) */
export type MrLook = { shirt: string; shirtShade: string; tie: string; trousers: string; skin: string; skinDark: string; glasses?: boolean; moustache?: boolean; flatHair?: boolean };
export const RAHUL: MrLook = { shirt: C.shirt, shirtShade: C.shirtShade, tie: C.tie, trousers: C.trousers, skin: C.skinRahul, skinDark: C.skinRahulDark };
export const OTHER_MR: MrLook = { shirt: "#F2C94C", shirtShade: "#D9AE2E", tie: "#3A3A8C", trousers: "#5A4636", skin: "#B57A52", skinDark: "#98623F", glasses: true, moustache: true, flatHair: true };
export const rahul = (ctx: Ctx, r: RahulState, P: MrLook = RAHUL) => {
  const hx = 400, hy = 1160, sk = P.skin, nerv = r.pose === "nervous";
  const jig = nerv ? Math.sin(r.t * 17) : 0, jig2 = nerv ? Math.sin(r.t * 13 + 1) : 0;
  // legs
  limb(ctx, [[372, 1420], [366, 1600], [362, 1770]], 50, "#24314A");
  limb(ctx, [[428, 1420], [434, 1600], [440, 1770]], 50, P.trousers);
  ctx.fillStyle = "#1C1C1C"; rr(ctx, 320, 1758, 64, 26, 12); ctx.fill(); rr(ctx, 420, 1758, 64, 26, 12); ctx.fill();
  // torso (shirt)
  fillPoly(ctx, [[318, 1250], [482, 1250], [470, 1430], [330, 1430]], P.shirt);
  fillPoly(ctx, [[318, 1250], [345, 1250], [352, 1430], [330, 1430]], P.shirtShade);
  ctx.fillStyle = P.trousers; rr(ctx, 328, 1418, 144, 22, 6); ctx.fill();                 // belt line
  // collar + tie
  fillPoly(ctx, [[372, 1240], [400, 1270], [384, 1282], [362, 1252]], C.white); fillPoly(ctx, [[428, 1240], [400, 1270], [416, 1282], [438, 1252]], C.white);
  fillPoly(ctx, [[392, 1268], [408, 1268], [412, 1284], [388, 1284]], P.tie);
  fillPoly(ctx, [[389, 1284], [411, 1284], [418, 1390], [400, 1408], [382, 1390]], P.tie);
  // arms: nervous = fast gestures; confident = one hand on the folder, the other open and calm
  const calm = r.pose === "confident" ? Math.sin(r.t * 2.2) : 0;
  const lHand = nerv ? [300 + jig * 26, 1300 + jig2 * 30] : [330, 1330 + calm * 6];
  const lElb = nerv ? [292, 1350 + jig * 10] : [300, 1360];
  limb(ctx, [[326, 1262], lElb, lHand], 34, P.shirtShade); ell(ctx, lHand[0], lHand[1], 16, 15); ctx.fillStyle = sk; ctx.fill();
  // folder (visual aid) held against the chest by the right arm
  const fy = nerv ? 1320 + jig2 * 10 : 1322, fr = nerv ? jig * 0.08 : -0.04;
  ctx.save(); ctx.translate(436, fy); ctx.rotate(fr); rr(ctx, -46, -56, 92, 120, 8); ctx.fillStyle = C.folder; ctx.fill();
  rr(ctx, -34, -40, 68, 30, 4); ctx.fillStyle = "#E6F4F4"; ctx.fill(); ctx.restore();
  const rHand = nerv ? [470 + jig2 * 20, 1300 + jig * 26] : [452, 1318];
  limb(ctx, [[474, 1262], [500, 1340], rHand], 34, P.shirt); ell(ctx, rHand[0], rHand[1], 16, 15); ctx.fillStyle = sk; ctx.fill();
  // neck + head
  ctx.fillStyle = P.skinDark; rr(ctx, 382, 1210, 36, 40, 10); ctx.fill();
  const bob = nerv ? Math.sin(r.t * 9) * 3 : Math.sin(r.t * 1.6) * 1.5;
  ctx.save(); ctx.translate(0, bob);
  ell(ctx, hx + 52, hy + 6, 11, 17); ctx.fillStyle = P.skinDark; ctx.fill();
  ell(ctx, hx, hy, 54, 66); ctx.fillStyle = sk; ctx.fill();
  // styled hair (a quiff)
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(hx + 2, hy - 30, 58, 42, 0, Math.PI * 1.0, Math.PI * 2.0); ctx.fill();
  if (P.flatHair) fillPoly(ctx, [[hx - 56, hy - 30], [hx - 40, hy - 66], [hx + 30, hy - 72], [hx + 58, hy - 40], [hx + 58, hy - 24], [hx - 10, hy - 46]], C.hair);
  else fillPoly(ctx, [[hx - 50, hy - 36], [hx - 30, hy - 78], [hx + 20, hy - 84], [hx + 54, hy - 52], [hx + 56, hy - 28]], C.hair);
  fillPoly(ctx, [[hx + 56, hy - 30], [hx + 52, hy - 2], [hx + 46, hy - 28]], C.hair);
  // eyes look up-left at the doctor
  const ex = [hx - 24, hx + 16];
  for (const x of ex) { ell(ctx, x, hy - 2, 10, nerv ? 10 : 8); ctx.fillStyle = C.white; ctx.fill(); ell(ctx, x - 4, hy - 5, 5, 6); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.strokeStyle = C.hair; ctx.lineWidth = 5; ctx.lineCap = "round";
  if (nerv) { // worried brows (inner ends up)
    ctx.beginPath(); ctx.moveTo(ex[0] - 12, hy - 18); ctx.lineTo(ex[0] + 10, hy - 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex[1] - 10, hy - 26); ctx.lineTo(ex[1] + 12, hy - 18); ctx.stroke();
  } else { ctx.beginPath(); ctx.moveTo(ex[0] - 12, hy - 22); ctx.lineTo(ex[0] + 11, hy - 23); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ex[1] - 11, hy - 23); ctx.lineTo(ex[1] + 12, hy - 22); ctx.stroke(); }
  ctx.lineWidth = 4; ctx.strokeStyle = P.skinDark; ctx.beginPath(); ctx.moveTo(hx - 6, hy + 2); ctx.quadraticCurveTo(hx - 16, hy + 20, hx - 2, hy + 22); ctx.stroke();
  if (P.glasses) { ctx.strokeStyle = "#222"; ctx.lineWidth = 4; for (const x of ex) { rr(ctx, x - 16, hy - 15, 32, 26, 8); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(ex[0] + 16, hy - 4); ctx.lineTo(ex[1] - 16, hy - 4); ctx.stroke(); }
  if (P.moustache) { ctx.fillStyle = C.hair; ctx.beginPath(); ctx.ellipse(hx - 4, hy + 28, 20, 6, 0, Math.PI, Math.PI * 2); ctx.fill(); }
  const my = hy + 38;
  if (r.talk > 0.05) { ell(ctx, hx - 4, my, 11, 3 + r.talk * 8); ctx.fillStyle = "#5A2E22"; ctx.fill(); }
  else { ctx.lineWidth = 5; ctx.strokeStyle = "#5A2E22"; ctx.beginPath(); ctx.moveTo(hx - 18, my - 2); ctx.quadraticCurveTo(hx - 4, my + (r.pose === "confident" ? 10 : 4), hx + 10, my - 2); ctx.stroke(); }
  if (nerv) { // sweat drops
    const k = (r.t * 1.3) % 1; ctx.globalAlpha = 1 - k; ctx.fillStyle = "#8FD0F2";
    ctx.beginPath(); const sx = hx + 60, sy = hy - 40 + k * 40; ctx.moveTo(sx, sy - 14); ctx.quadraticCurveTo(sx + 10, sy, sx, sy + 6); ctx.quadraticCurveTo(sx - 10, sy, sx, sy - 14); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
};

// ---------------------------------------------------------------- patience meter
export const meter = (ctx: Ctx, v: number, flash: number, sparkle: number, label: string, t: number) => {
  const x = 40, y = 316, w = 460, h = 38;
  ctx.font = font(42); ctx.fillStyle = C.ink; ctx.textBaseline = "alphabetic"; ctx.fillText(label, x, y - 14);
  ctx.textAlign = "right"; ctx.fillStyle = v < 0.3 ? C.wrong : v < 0.6 ? C.warn : C.right;
  if (!label.includes("%")) ctx.fillText(`${Math.round(v * 100)}%`, x + w, y - 14); ctx.textAlign = "left";
  rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = "#D5E1E2"; ctx.fill();
  const col = v > 0.6 ? mixHex(C.warn, C.right, (v - 0.6) / 0.4) : v > 0.3 ? mixHex(C.wrong, C.warn, (v - 0.3) / 0.3) : C.wrong;
  if (v > 0.002) { rr(ctx, x, y, Math.max(h, w * v), h, h / 2); ctx.fillStyle = col; ctx.fill(); }
  if (flash > 0) { ctx.save(); ctx.globalAlpha = flash; rr(ctx, x - 8, y - 8, w + 16, h + 16, h); ctx.lineWidth = 8; ctx.strokeStyle = C.wrong; ctx.stroke();
    rr(ctx, x, y, w, h, h / 2); ctx.fillStyle = C.wrong; ctx.fill(); ctx.restore(); }
  if (sparkle > 0) for (let i = 0; i < 6; i++) {
    const ph = (t * 1.4 + i * 0.37) % 1, sx = x + 30 + ((i * 83) % (w - 60)), sy = y + (i % 2 ? -12 : h + 12), r = Math.sin(ph * Math.PI) * 13 * sparkle;
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(ph); ctx.fillStyle = i % 2 ? "#FFD966" : C.white; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, rad = k % 2 ? r * 0.3 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.restore();
  }
};

// ---------------------------------------------------------------- tag pill
export const tag = (ctx: Ctx, kind: "wrong" | "right", a: number) => {
  if (a <= 0) return; const s = spring(a * 0.6, 10, 6);
  ctx.save(); ctx.translate(270, 158); ctx.scale(s, s); ctx.globalAlpha = clamp(a * 3);
  const col = kind === "wrong" ? C.wrong : C.right, txt = kind === "wrong" ? "WRONG WAY" : "RIGHT WAY";
  ctx.font = font(44); const tw = ctx.measureText(txt).width, w = tw + 110;
  rr(ctx, -w / 2, -38, w, 76, 38); ctx.fillStyle = col; ctx.fill();
  const ix = -w / 2 + 44; ell(ctx, ix, 0, 22, 22); ctx.fillStyle = C.white; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath();
  if (kind === "wrong") { ctx.moveTo(ix - 9, -9); ctx.lineTo(ix + 9, 9); ctx.moveTo(ix + 9, -9); ctx.lineTo(ix - 9, 9); }
  else { ctx.moveTo(ix - 10, 1); ctx.lineTo(ix - 3, 9); ctx.lineTo(ix + 11, -8); }
  ctx.stroke(); ctx.fillStyle = C.white; ctx.textBaseline = "middle"; ctx.fillText(txt, ix + 34, 3); ctx.restore();
};

// ---------------------------------------------------------------- speech bubble
export type Bubble = { text: string; shown: number; pop: number; x: number; y: number; w: number; px?: number; tailTo: [number, number];
  border?: string; hi?: string[]; overflow?: number; t?: number; minLines?: number; maxH?: number };
/** returns the bubble height; pop = seconds since it appeared (negative/0 hides, -ve close handled by caller via scale) */
export const bubble = (ctx: Ctx, b: Bubble, scale = 1) => {
  if (scale <= 0.01) return 0;
  const px = b.px ?? 42, lh = px * 1.28, pad = 26, inner = b.w - pad * 2;
  ctx.font = font(px); const all = wrap(ctx, b.text, inner);
  // lines needed for what is visible so far (the bubble GROWS as text arrives)
  let used = 0, linesShown = 1; all.forEach((ln, i) => { if (b.shown > used) linesShown = i + 1; used += ln.length + 1; });
  linesShown = Math.max(linesShown, b.minLines ?? 1);
  let h = linesShown * lh + pad * 1.6; const maxH = b.maxH ?? 1e9, over = h > maxH; if (over) h = maxH + (h - maxH) * 0.35;
  ctx.save(); const ox = b.x + b.w / 2, oy = b.y; ctx.translate(ox, oy); ctx.scale(scale, scale); ctx.translate(-ox, -oy);
  if (over && b.t !== undefined) { const j = Math.sin(b.t * 31) * 3; ctx.translate(j, Math.cos(b.t * 27) * 2); }
  // tail
  const [tx, ty] = b.tailTo, bx = clamp(tx, b.x + 50, b.x + b.w - 50), up = ty < b.y, by = up ? b.y : b.y + h;
  ctx.beginPath(); ctx.moveTo(bx - 22, by); ctx.lineTo(tx, ty); ctx.lineTo(bx + 22, by); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.strokeStyle = b.border ?? C.teal; ctx.lineWidth = 5; ctx.stroke();
  rr(ctx, b.x, b.y, b.w, h, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 19, by + (up ? 3 : -3)); ctx.lineTo(bx + 19, by + (up ? 3 : -3)); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.stroke();
  // text: if the bubble is over-full, later lines pile up on top of each other (information overload)
  ctx.save(); ctx.font = font(px); ctx.textBaseline = "alphabetic";
  const maxLines = Math.max(1, Math.floor((h - pad * 1.6) / lh + 0.05)); used = 0;
  all.forEach((ln, li) => {
    const start = used; used += ln.length + 1; const vis = clamp(b.shown - start, 0, ln.length); if (vis <= 0) return;
    let row = li, dx = 0;
    if (li >= maxLines) { row = maxLines - 1 - ((li - maxLines) % 2) - 0.45 * ((li - maxLines) % 3); dx = ((li * 37) % 50) - 25; }
    let cx = b.x + pad + dx, k = 0;
    for (const word of ln.split(" ")) { const seg = word.slice(0, Math.max(0, vis - k)); if (!seg) break;
      ctx.fillStyle = (b.hi ?? []).includes(norm(word)) ? C.teal : li >= maxLines ? "rgba(31,42,46,0.85)" : C.ink;
      ctx.fillText(seg, cx, b.y + pad * 0.8 + px + row * lh); cx += ctx.measureText(word + " ").width; k += word.length + 1; }
  });
  ctx.restore(); ctx.restore(); return h;
};

// ---------------------------------------------------------------- tooth animations (drawn in a 480 x ~700 box)
/** (a) nerve calm: p in 0..1 */
export const toothNerve = (ctx: Ctx, x: number, y: number, p: number, t: number) => {
  ctx.save(); ctx.translate(x, y);
  const calm = ease(prog(p, 0.45, 0.8)), inflow = prog(p, 0.25, 0.75);
  // tooth outline (enamel + dentin), cross-section
  const tooth = (s: number) => { ctx.beginPath(); ctx.moveTo(-150 * s, -170 * s); ctx.bezierCurveTo(-170 * s, -300 * s, -40 * s, -310 * s, 0, -255 * s);
    ctx.bezierCurveTo(40 * s, -310 * s, 170 * s, -300 * s, 150 * s, -170 * s); ctx.bezierCurveTo(140 * s, -60 * s, 120 * s, 20 * s, 95 * s, 60 * s);
    ctx.bezierCurveTo(80 * s, 200 * s, 70 * s, 280 * s, 45 * s, 300 * s); ctx.bezierCurveTo(25 * s, 250 * s, 20 * s, 120 * s, 0, 90 * s);
    ctx.bezierCurveTo(-20 * s, 120 * s, -25 * s, 250 * s, -45 * s, 300 * s); ctx.bezierCurveTo(-70 * s, 280 * s, -80 * s, 200 * s, -95 * s, 60 * s);
    ctx.bezierCurveTo(-120 * s, 20 * s, -140 * s, -60 * s, -150 * s, -170 * s); ctx.closePath(); };
  // gum
  ctx.fillStyle = "#F4A7A9"; rr(ctx, -210, 0, 420, 330, 40); ctx.fill();
  tooth(1); ctx.fillStyle = "#FFFDF6"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#D9CBB0"; ctx.stroke();
  tooth(0.8); ctx.fillStyle = "#F3E1BC"; ctx.fill();
  // pulp + canals
  const pulse = (1 - calm) * (0.5 + 0.5 * Math.sin(t * 9)), pc = calm > 0 ? mixHex(C.wrong, C.calm, calm) : C.wrong;
  ctx.beginPath(); ctx.moveTo(-70, -150); ctx.bezierCurveTo(-80, -210, -20, -200, 0, -175); ctx.bezierCurveTo(20, -200, 80, -210, 70, -150);
  ctx.bezierCurveTo(62, -60, 40, -20, 30, 40); ctx.lineTo(42, 250); ctx.lineTo(28, 252); ctx.lineTo(8, 70); ctx.lineTo(-8, 70); ctx.lineTo(-28, 252); ctx.lineTo(-42, 250);
  ctx.lineTo(-30, 40); ctx.bezierCurveTo(-40, -20, -62, -60, -70, -150); ctx.closePath(); ctx.fillStyle = pc; ctx.fill();
  if (pulse > 0) { ctx.save(); ctx.globalAlpha = pulse * 0.55; ctx.shadowColor = C.wrong; ctx.shadowBlur = 40; ctx.fillStyle = C.wrong; ctx.fill(); ctx.restore(); }
  // nerve fibres
  ctx.strokeStyle = calm > 0.5 ? "#CFE6FF" : "#FFD1D1"; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(35 * s, 240); ctx.quadraticCurveTo(20 * s, 40, 10 * s, -60); ctx.quadraticCurveTo(30 * s, -120, 45 * s, -160); ctx.stroke(); }
  // pain zigzags around the crown while it hurts
  if (calm < 1) { ctx.save(); ctx.globalAlpha = (1 - calm) * (0.6 + 0.4 * Math.sin(t * 12)); ctx.strokeStyle = C.wrong; ctx.lineWidth = 7; ctx.lineJoin = "round";
    for (const [sx, sy, d] of [[-190, -230, -1], [190, -230, 1], [0, -330, 0]] as [number, number, number][]) {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + d * 20 + 10, sy - 20); ctx.lineTo(sx + d * 10 - 6, sy - 34); ctx.lineTo(sx + d * 30 + 12, sy - 56); ctx.stroke(); }
    ctx.restore(); }
  // particles flowing in from the top (Thermokind-F)
  if (inflow > 0 && inflow < 1) for (let i = 0; i < 16; i++) {
    const ph = (inflow * 2.2 + i / 16) % 1, a = 1 - Math.abs(ph - 0.5) * 2;
    const px = Math.sin(i * 2.4) * 60 * (1 - ph), py = -340 + ph * 260;
    ctx.globalAlpha = a; ell(ctx, px, py, 9, 9); ctx.fillStyle = C.teal; ctx.fill(); ctx.globalAlpha = 1;
  }
  // calm halo
  if (calm > 0.6) { ctx.save(); ctx.globalAlpha = (calm - 0.6) * 1.5 * (0.6 + 0.4 * Math.sin(t * 2)); ctx.strokeStyle = C.calm; ctx.lineWidth = 5;
    ell(ctx, 0, -90, 120 + Math.sin(t * 2) * 6, 150); ctx.stroke(); ctx.restore(); }
  ctx.restore();
};
/** (b) tubule seal: p in 0..1 */
export const toothSeal = (ctx: Ctx, x: number, y: number, p: number, t: number) => {
  ctx.save(); ctx.translate(x, y);
  const seal = ease(prog(p, 0.3, 0.7)), still = ease(prog(p, 0.62, 0.85));
  // dentin block close-up
  rr(ctx, -210, -260, 420, 520, 30); ctx.fillStyle = "#F3E1BC"; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = "#D9CBB0"; ctx.stroke();
  // tubules (tiny tunnels) with fluid moving inside
  const xs = [-150, -75, 0, 75, 150];
  for (const [i, tx] of xs.entries()) {
    rr(ctx, tx - 20, -250, 40, 470, 20); ctx.fillStyle = "#FFF8EA"; ctx.fill(); ctx.strokeStyle = "#D2BC93"; ctx.lineWidth = 4; ctx.stroke();
    for (let k = 0; k < 5; k++) { const mv = (1 - still) * Math.sin(t * 6 + i + k * 1.3) * 26; const fy = -200 + k * 95 + mv;
      ell(ctx, tx, fy, 9, 15); ctx.fillStyle = mixHex("#4DA3FF", "#9DB8C9", still); ctx.fill(); }
    // fluid arrows while open
    if (still < 0.9) { ctx.save(); ctx.globalAlpha = 1 - still; ctx.strokeStyle = C.calm; ctx.lineWidth = 4; const ay = -268 - Math.abs(Math.sin(t * 6 + i)) * 14;
      ctx.beginPath(); ctx.moveTo(tx, ay + 16); ctx.lineTo(tx, ay - 14); ctx.moveTo(tx - 9, ay - 5); ctx.lineTo(tx, ay - 14); ctx.lineTo(tx + 9, ay - 5); ctx.stroke(); ctx.restore(); }
  }
  // the mineral layer slides over the openings from the left and plugs them
  if (seal > 0) {
    const wv = 440 * seal; ctx.save(); rr(ctx, -220, -300, wv, 58, 20); ctx.fillStyle = C.teal; ctx.fill();
    ctx.globalAlpha = 0.5; for (let k = 0; k < Math.floor(wv / 26); k++) { ctx.fillStyle = C.white; fillPoly(ctx, [[-210 + k * 26, -290], [-198 + k * 26, -276], [-210 + k * 26, -262], [-222 + k * 26, -276]], C.white); }
    ctx.restore();
    for (const tx of xs) if (-220 + wv > tx + 20) { rr(ctx, tx - 20, -250, 40, 34, 10); ctx.fillStyle = C.tealDark; ctx.fill(); }
  }
  // closed padlock badge once sealed
  if (still > 0) { ctx.save(); ctx.globalAlpha = still; ctx.translate(170, -330); ell(ctx, 0, 0, 34, 34); ctx.fillStyle = C.right; ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-13, 1); ctx.lineTo(-4, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); }
  ctx.restore();
};

// ---------------------------------------------------------------- product pack (placeholder tube, or the user's image)
export const pack = (ctx: Ctx, img: CanvasImageSource | undefined, cx: number, cy: number, name: string, accent: string, t: number) => {
  ctx.save(); ctx.translate(cx, cy + Math.sin(t * 2) * 6);
  if (img) { const w = 300, h = 520; ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore(); return; }
  // tube: crimped end at top, cap at the bottom
  ctx.beginPath(); ctx.moveTo(-120, -250); ctx.lineTo(120, -250); ctx.lineTo(95, 190); ctx.lineTo(-95, 190); ctx.closePath();
  const g = ctx.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, "#E9EEF0"); g.addColorStop(0.4, C.white); g.addColorStop(1, "#DDE4E6"); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = "#C9D3D6"; for (let i = 0; i < 9; i++) ctx.fillRect(-118 + i * 27, -250, 12, 22);
  ctx.fillStyle = accent; fillPoly(ctx, [[-116, -150], [116, -150], [108, -10], [-108, -10]], accent);
  rr(ctx, -60, 190, 120, 70, 14); ctx.fillStyle = accent; ctx.fill();
  ctx.fillStyle = C.white; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = font(34); ctx.fillText("Thermokind", 0, -102);
  ctx.font = font(name.length > 4 ? 30 : 44); ctx.fillText(name, 0, -48);
  ctx.fillStyle = C.teal; ctx.font = font(22); ctx.fillText("Roots Mankind", 0, 60);
  // shimmer sweep
  const sx = ((t * 0.5) % 1) * 400 - 200; ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(-120, -250); ctx.lineTo(120, -250); ctx.lineTo(95, 190); ctx.lineTo(-95, 190); ctx.closePath(); ctx.clip();
  fillPoly(ctx, [[sx - 20, -260], [sx + 20, -260], [sx - 40, 200], [sx - 80, 200]], C.white); ctx.restore();
  ctx.restore();
};
