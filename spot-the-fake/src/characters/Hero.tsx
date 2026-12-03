// THE HERO — an office employee drawn as a flat bust (waist up, behind a desk). Everything that makes the
// character a particular person comes from the episode JSON (`hero.look`), so the same component draws
// Rohit in episode 1 and, say, an HR colleague in episode 2.
import React from "react";

export type HeroExpression = "sleepy" | "neutral" | "focused" | "smirk" | "horrified" | "satisfied" | "frustrated" | "working" | "realising" | "smiling";
/** chai = holding a cup (Ep1); desk = hands on the keyboard; up = both hands up; finger = one finger raised */
export type HeroArms = "chai" | "desk" | "up" | "finger";
export type HeroLook = {
  gender: "male" | "female";
  skin: string; hair: string; outfit: string; outfitAccent: string;
  hairStyle: "short" | "curly" | "bun" | "ponytail" | "long";
  glasses?: boolean;
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};

/**
 * viewBox 0 0 400 520 — head centre (200, 205), shoulders at y ~335.
 * t = seconds (drives blinks, yawns, idle sway); sip 0..1 lifts the chai cup to the mouth.
 */
export const Hero: React.FC<{ look: HeroLook; expression: HeroExpression; t: number; sip?: number; chai?: boolean; lean?: number; arms?: HeroArms }> = ({ look, expression: e, t, sip = 0, chai: chaiProp, lean = 0, arms: armsProp }) => {
  const arms: HeroArms = armsProp ?? (e === "frustrated" ? "up" : e === "realising" ? "finger" : chaiProp === false || e === "working" || e === "smiling" ? "desk" : "chai");
  const chai = arms === "chai";
  const skinD = shade(look.skin, 0.82), fem = look.gender === "female";
  const sway = Math.sin(t * 1.3) * 2, blink = (t * 0.7) % 3.1 < 0.09;
  const yawn = e === "sleepy" ? Math.max(0, Math.sin(((t % 3.2) / 3.2) * Math.PI)) : 0;
  // eyes
  const eyeY = 205, ex = [165, 235];
  const eyes = (() => {
    if (blink && e !== "horrified") return ex.map((x) => <path key={x} d={`M${x - 15} ${eyeY} q15 6 30 0`} stroke="#2A1D17" strokeWidth={5} fill="none" strokeLinecap="round" />);
    switch (e) {
      case "sleepy": return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY + 2} rx={15} ry={9} fill="#fff" /><circle cx={x} cy={eyeY + 5} r={6} fill="#2A1D17" /><path d={`M${x - 17} ${eyeY - 2 + yawn * 3} h34`} stroke={skinD} strokeWidth={9} strokeLinecap="round" /></g>);
      case "focused": return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY} rx={15} ry={7} fill="#fff" /><circle cx={x + 3} cy={eyeY} r={6} fill="#2A1D17" /><path d={`M${x - 17} ${eyeY - 7} h34`} stroke={skinD} strokeWidth={6} strokeLinecap="round" /></g>);
      case "smirk": return ex.map((x, i) => <g key={x}><ellipse cx={x} cy={eyeY} rx={14} ry={i ? 11 : 8} fill="#fff" /><circle cx={x + 3} cy={eyeY + 1} r={6} fill="#2A1D17" /></g>);
      case "horrified": return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY} rx={18} ry={20} fill="#fff" stroke="#2A1D17" strokeWidth={2} /><circle cx={x} cy={eyeY} r={4.5} fill="#2A1D17" /></g>);
      case "satisfied": case "smiling": return ex.map((x) => <path key={x} d={`M${x - 15} ${eyeY + 4} q15 -14 30 0`} stroke="#2A1D17" strokeWidth={5} fill="none" strokeLinecap="round" />);
      case "frustrated": return ex.map((x, i) => <path key={x} d={i ? `M${x - 12} ${eyeY - 8} l20 8 l-20 8` : `M${x + 12} ${eyeY - 8} l-20 8 l20 8`} stroke="#2A1D17" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
      case "working": return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY + 2} rx={14} ry={10} fill="#fff" /><circle cx={x + 2} cy={eyeY + 5} r={6.5} fill="#2A1D17" /></g>);
      case "realising": return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY - 2} rx={17} ry={19} fill="#fff" /><circle cx={x - 3} cy={eyeY - 8} r={8} fill="#2A1D17" /><circle cx={x - 1} cy={eyeY - 11} r={2.6} fill="#fff" /></g>);
      default: return ex.map((x) => <g key={x}><ellipse cx={x} cy={eyeY} rx={14} ry={13} fill="#fff" /><circle cx={x + 2} cy={eyeY + 1} r={7} fill="#2A1D17" /><circle cx={x + 4} cy={eyeY - 2} r={2.2} fill="#fff" /></g>);
    }
  })();
  // brows
  const brow = (x: number, dy: number, tilt: number) => <path key={x} d={`M${x - 18} ${eyeY - 26 + dy - tilt} L${x + 18} ${eyeY - 26 + dy + tilt}`} stroke={look.hair} strokeWidth={7} strokeLinecap="round" />;
  const brows = e === "focused" || e === "frustrated" ? [brow(165, 4, 5), brow(235, 4, -5)] : e === "horrified" || e === "realising" ? [brow(165, -10, -3), brow(235, -10, 3)]
    : e === "smirk" ? [brow(165, 2, 0), brow(235, -8, -3)] : e === "sleepy" ? [brow(165, 2, -2), brow(235, 2, 2)] : [brow(165, 0, 0), brow(235, 0, 0)];
  // mouth
  const my = 262;
  const mouth = (() => {
    if (sip > 0.6) return null;
    switch (e) {
      case "sleepy": return yawn > 0.15 ? <ellipse cx={200} cy={my + 4} rx={16 + yawn * 8} ry={6 + yawn * 22} fill="#5A2320" /> : <path d={`M186 ${my} q14 6 28 0`} stroke="#5A2320" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "focused": return <path d={`M186 ${my} h28`} stroke="#5A2320" strokeWidth={5} strokeLinecap="round" />;
      case "smirk": return <path d={`M182 ${my + 2} q22 6 38 -12`} stroke="#5A2320" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "horrified": return <path d={`M180 ${my + 14} q8 -26 20 -24 q12 -2 20 24 q-20 8 -40 0z`} fill="#5A2320" />;
      case "satisfied": case "smiling": return <path d={`M178 ${my - 4} q22 24 44 0`} stroke="#5A2320" strokeWidth={5} fill="#fff" strokeLinecap="round" />;
      case "frustrated": return <path d={`M180 ${my + 6} q10 -12 20 0 q10 12 20 0`} stroke="#5A2320" strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "working": return <path d={`M188 ${my} q12 4 24 0`} stroke="#5A2320" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "realising": return <ellipse cx={200} cy={my + 2} rx={10} ry={12} fill="#5A2320" />;
      default: return <path d={`M184 ${my} q16 10 32 0`} stroke="#5A2320" strokeWidth={5} fill="none" strokeLinecap="round" />;
    }
  })();
  // hair
  const hairBack = fem && look.hairStyle !== "bun" ? <path d="M110 200 Q100 90 200 80 Q300 90 290 200 L300 360 Q200 380 100 360 Z" fill={look.hair} /> : null;
  const hairTop = (() => {
    switch (look.hairStyle) {
      case "curly": return <g fill={look.hair}>{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={118 + i * 20} cy={128 - Math.sin((i / 8) * Math.PI) * 26} r={24} />)}</g>;
      case "bun": return <g fill={look.hair}><circle cx={200} cy={92} r={34} /><path d="M108 190 Q104 104 200 100 Q296 104 292 190 Q260 140 200 138 Q140 140 108 190Z" /></g>;
      case "ponytail": case "long": return <path d="M106 196 Q100 100 200 96 Q300 100 294 196 Q270 136 200 134 Q150 134 120 170 Z" fill={look.hair} />;
      default: return <path d="M106 190 Q96 104 190 96 Q300 92 296 186 Q284 132 236 128 Q214 146 168 138 Q128 140 106 190Z" fill={look.hair} />;
    }
  })();
  // arms + chai
  const cupX = lerp(300, 228, sip), cupY = lerp(430, 290, sip);
  return (
    <g transform={`translate(${lean * 10} ${sway + lean * 14}) rotate(${lean * 2} 200 400)`}>
      {hairBack}
      {/* torso */}
      <path d="M52 520 Q58 360 130 336 L270 336 Q342 360 348 520 Z" fill={look.outfit} />
      <path d="M52 520 Q58 360 130 336 L150 336 Q100 400 98 520Z" fill={look.outfitAccent} opacity={0.55} />
      {fem
        ? <path d="M168 336 L200 380 L232 336Z" fill={look.skin} />
        : <g><path d="M164 334 L200 372 L236 334 L222 326 L200 352 L178 326Z" fill="#fff" /><path d="M200 356 L210 372 L200 470 L190 372Z" fill={look.outfitAccent} /></g>}
      {/* ID lanyard */}
      <path d="M150 340 L176 440 M250 340 L224 440" stroke="#14878C" strokeWidth={6} />
      <rect x={172} y={436} width={56} height={70} rx={8} fill="#fff" stroke="#14878C" strokeWidth={4} />
      <rect x={182} y={448} width={36} height={12} rx={3} fill="#14878C" /><circle cx={200} cy={482} r={9} fill="#CFE8E8" />
      {/* neck + head */}
      <rect x={176} y={280} width={48} height={62} rx={16} fill={skinD} />
      <ellipse cx={104} cy={212} rx={16} ry={22} fill={skinD} /><ellipse cx={296} cy={212} rx={16} ry={22} fill={skinD} />
      {fem && <><circle cx={104} cy={240} r={6} fill="#F2C94C" /><circle cx={296} cy={240} r={6} fill="#F2C94C" /></>}
      <ellipse cx={200} cy={205} rx={96} ry={108} fill={look.skin} />
      {hairTop}
      {e === "horrified" && <path d="M300 150 q14 18 0 30 q-14 -12 0 -30z" fill="#8FD0F2" />}
      {brows}{eyes}
      {look.glasses && <g fill="none" stroke="#1F2937" strokeWidth={5}><rect x={142} y={186} width={46} height={36} rx={12} /><rect x={212} y={186} width={46} height={36} rx={12} /><path d="M188 202 h24" /></g>}
      <path d="M200 214 q10 22 -4 28" stroke={skinD} strokeWidth={5} fill="none" strokeLinecap="round" />
      {mouth}
      {(e === "satisfied" || e === "smirk" || e === "smiling") && <><ellipse cx={142} cy={250} rx={16} ry={8} fill="#F08C7A" opacity={0.35} /><ellipse cx={258} cy={250} rx={16} ry={8} fill="#F08C7A" opacity={0.35} /></>}
      {/* arms: resting + chai (Ep1), on the keyboard, both up, or one finger raised */}
      {arms === "chai" && <>
      <path d="M96 380 Q70 450 120 500" stroke={look.outfit} strokeWidth={46} fill="none" strokeLinecap="round" />
      <path d={`M300 360 Q${lerp(352, 330, sip)} ${lerp(420, 360, sip)} ${cupX + 8} ${cupY + 26}`} stroke={look.outfit} strokeWidth={42} fill="none" strokeLinecap="round" /></>}
      {arms === "desk" && [0, 1].map((i) => { const tap = Math.sin(t * 14 + i * 2) * 5; const sx = i ? 300 : 100, hx = i ? 250 : 150;
        return <g key={i}><path d={`M${sx} 370 Q${i ? 340 : 60} 470 ${hx} ${505 + tap}`} stroke={look.outfit} strokeWidth={44} fill="none" strokeLinecap="round" /><ellipse cx={hx} cy={510 + tap} rx={20} ry={15} fill={look.skin} /></g>; })}
      {arms === "up" && [0, 1].map((i) => { const w = Math.sin(t * 9 + i) * 10; const sx = i ? 300 : 100, hx = i ? 350 + w : 50 - w;
        return <g key={i}><path d={`M${sx} 360 Q${i ? 370 : 30} 330 ${hx} ${200 + w}`} stroke={look.outfit} strokeWidth={42} fill="none" strokeLinecap="round" /><circle cx={hx} cy={185 + w} r={24} fill={look.skin} />
          {[0, 1, 2, 3].map((f) => <rect key={f} x={hx - 18 + f * 10} y={150 + w} width={9} height={26} rx={4.5} fill={look.skin} />)}</g>; })}
      {arms === "finger" && <><path d="M100 370 Q60 470 150 505" stroke={look.outfit} strokeWidth={44} fill="none" strokeLinecap="round" /><ellipse cx={150} cy={510} rx={20} ry={15} fill={look.skin} />
        <path d="M300 360 Q360 330 330 250" stroke={look.outfit} strokeWidth={42} fill="none" strokeLinecap="round" /><circle cx={330} cy={236} r={22} fill={look.skin} /><rect x={322} y={168} width={14} height={54} rx={7} fill={look.skin} /></>}
      {chai && <g transform={`translate(${cupX} ${cupY}) rotate(${sip * -18})`}>
        <path d="M-28 -34 L28 -34 L22 30 Q0 38 -22 30Z" fill="#fff" stroke="#D6D3D1" strokeWidth={3} />
        <path d="M-26 -30 L26 -30 L25 -18 L-25 -18Z" fill="#B8742F" />
        <path d="M28 -18 q22 2 18 22 q-4 14 -22 12" stroke="#D6D3D1" strokeWidth={6} fill="none" />
        <rect x={-26} y={-6} width={52} height={14} fill="#F59E0B" opacity={0.85} />
        {sip < 0.3 && [0, 1, 2].map((i) => <path key={i} d={`M${-12 + i * 12} -44 q-8 -14 0 -26 q8 -12 0 -24`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.5 + 0.3 * Math.sin(t * 3 + i)} transform={`translate(0 ${-((t * 18 + i * 9) % 12)})`} />)}
      </g>}
      {chai && <ellipse cx={cupX - 6} cy={cupY + 24} rx={18} ry={16} fill={look.skin} />}
    </g>
  );
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
