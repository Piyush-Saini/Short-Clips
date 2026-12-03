// BUNTY — the series' recurring (and not very good) villain. A flat bust behind his desk: dark hoodie,
// headphones round his neck, a packet of chips never far away. `expression` picks the pose.
import React from "react";

export type BuntyExpression = "smug" | "typing" | "excited" | "dancing" | "nervous" | "bitingNails" | "facepalm" | "furious" | "grumpy"
  | "giggling" | "shocked" | "angry" | "peeking" | "defeated";

const SKIN = "#B97A52", SKIN_D = "#9A6140", HOOD = "#1F2937", HOOD_D = "#111827", NEON = "#39FF88";

/** viewBox 0 0 400 520 — head centre (200, 200). t = seconds. headphonesOn = false once he has thrown them. */
export const Bunty: React.FC<{ expression: BuntyExpression; t: number; headphonesOn?: boolean }> = ({ expression: e, t, headphonesOn = true }) => {
  const blink = (t * 0.8) % 2.7 < 0.08;
  const lean = e === "excited" ? 1 : 0;
  const bounce = e === "dancing" ? Math.abs(Math.sin(t * 9)) * -22 : e === "excited" ? Math.sin(t * 14) * 3 : e === "giggling" ? Math.abs(Math.sin(t * 16)) * -6 : e === "defeated" ? 40 : Math.sin(t * 1.6) * 2;
  const rot = e === "dancing" ? Math.sin(t * 9) * 8 : e === "furious" || e === "angry" ? Math.sin(t * 40) * 1.5 : e === "defeated" ? -7 : e === "giggling" ? Math.sin(t * 16) * 2 : 0;
  const face = e === "furious" || e === "angry" ? "#C4533F" : SKIN;
  const ex = [162, 238], ey = 198;

  const eyes = (() => {
    if (blink && !["excited", "furious", "facepalm"].includes(e)) return ex.map((x) => <path key={x} d={`M${x - 14} ${ey} h28`} stroke="#1B1414" strokeWidth={5} strokeLinecap="round" />);
    switch (e) {
      case "excited": return ex.map((x) => <g key={x}><circle cx={x} cy={ey} r={27} fill="#fff" stroke="#1B1414" strokeWidth={3} /><circle cx={x + 2} cy={ey + 2} r={13} fill="#1B1414" /><circle cx={x + 7} cy={ey - 4} r={5} fill="#fff" /></g>);
      case "nervous": case "bitingNails": return ex.map((x) => <g key={x}><ellipse cx={x} cy={ey} rx={15} ry={17} fill="#fff" /><circle cx={x - 4} cy={ey + 3} r={6} fill="#1B1414" /></g>);
      case "furious": return ex.map((x, i) => <g key={x}><ellipse cx={x} cy={ey + 2} rx={15} ry={9} fill="#fff" /><circle cx={x} cy={ey + 3} r={6} fill="#1B1414" /><path d={`M${x - 22} ${ey - 22 + (i ? 12 : 0)} L${x + 22} ${ey - 22 + (i ? 0 : 12)}`} stroke="#1B1414" strokeWidth={9} strokeLinecap="round" /></g>);
      case "smug": case "grumpy": return ex.map((x) => <g key={x}><ellipse cx={x} cy={ey} rx={15} ry={10} fill="#fff" /><circle cx={x + 3} cy={ey + 2} r={6.5} fill="#1B1414" /><path d={`M${x - 17} ${ey - 5} h34`} stroke={SKIN_D} strokeWidth={8} strokeLinecap="round" /></g>);
      case "dancing": case "giggling": return ex.map((x) => <path key={x} d={`M${x - 15} ${ey + 4} q15 -16 30 0`} stroke="#1B1414" strokeWidth={6} fill="none" strokeLinecap="round" />);
      case "shocked": return ex.map((x) => <g key={x}><circle cx={x} cy={ey} r={24} fill="#fff" stroke="#1B1414" strokeWidth={3} /><circle cx={x} cy={ey} r={6} fill="#1B1414" /></g>);
      case "angry": return ex.map((x, i) => <g key={x}><ellipse cx={x} cy={ey + 2} rx={15} ry={9} fill="#fff" /><circle cx={x} cy={ey + 3} r={6} fill="#1B1414" /><path d={`M${x - 22} ${ey - 22 + (i ? 12 : 0)} L${x + 22} ${ey - 22 + (i ? 0 : 12)}`} stroke="#1B1414" strokeWidth={9} strokeLinecap="round" /></g>);
      case "peeking": return ex.map((x) => <g key={x}><ellipse cx={x} cy={ey} rx={16} ry={14} fill="#fff" /><circle cx={x - 7 + Math.sin(t * 2) * 4} cy={ey + 2} r={7} fill="#1B1414" /></g>);
      case "defeated": return ex.map((x) => <g key={x}><ellipse cx={x} cy={ey + 4} rx={14} ry={8} fill="#fff" /><circle cx={x} cy={ey + 7} r={5} fill="#1B1414" /><path d={`M${x - 17} ${ey} h34`} stroke={SKIN_D} strokeWidth={9} strokeLinecap="round" /></g>);
      default: return ex.map((x) => <g key={x}><ellipse cx={x} cy={ey} rx={14} ry={13} fill="#fff" /><circle cx={x + 4} cy={ey + 2} r={7} fill="#1B1414" /><circle cx={x + 6} cy={ey - 1} r={2} fill={NEON} /></g>);
    }
  })();
  const brows = e === "nervous" || e === "bitingNails" ? [<path key={1} d="M146 168 L178 160" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />, <path key={2} d="M222 160 L254 168" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />]
    : e === "smug" || e === "grumpy" ? [<path key={1} d="M144 170 L180 174" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />, <path key={2} d="M220 164 L256 156" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />]
    : e === "furious" || e === "angry" ? [] : e === "shocked" ? [<path key={1} d="M144 150 q18 -14 34 -4" stroke="#1B1414" strokeWidth={7} fill="none" strokeLinecap="round" />, <path key={2} d="M222 146 q16 -10 34 4" stroke="#1B1414" strokeWidth={7} fill="none" strokeLinecap="round" />]
    : e === "defeated" ? [<path key={1} d="M146 172 L178 164" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />, <path key={2} d="M222 164 L254 172" stroke="#1B1414" strokeWidth={7} strokeLinecap="round" />] : [<path key={1} d="M146 164 q16 -10 32 -2" stroke="#1B1414" strokeWidth={7} fill="none" strokeLinecap="round" />, <path key={2} d="M222 162 q16 -8 32 2" stroke="#1B1414" strokeWidth={7} fill="none" strokeLinecap="round" />];
  const chew = Math.sin(t * 18) > 0;
  const mouth = (() => {
    switch (e) {
      case "smug": return <path d="M170 250 q34 20 62 -8" stroke="#4A1E1E" strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "grumpy": return <path d="M172 262 q28 -16 56 0" stroke="#4A1E1E" strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "excited": return <ellipse cx={200} cy={256} rx={22} ry={chew ? 16 : 8} fill="#4A1E1E" />;
      case "dancing": return <path d="M162 240 q38 46 76 0z" fill="#4A1E1E" stroke="#4A1E1E" strokeWidth={4} />;
      case "nervous": return <path d="M168 258 l10 -8 l10 8 l10 -8 l10 8 l10 -8 l10 8" stroke="#4A1E1E" strokeWidth={5} fill="#fff" strokeLinejoin="round" />;
      case "furious": case "angry": return <g><path d="M164 266 q36 -30 72 0 z" fill="#4A1E1E" /><path d="M172 258 h56" stroke="#fff" strokeWidth={6} /></g>;
      case "giggling": return <path d={`M166 242 q34 ${36 + Math.sin(t * 16) * 6} 68 0z`} fill="#4A1E1E" />;
      case "shocked": return <ellipse cx={200} cy={262} rx={18} ry={24} fill="#4A1E1E" />;
      case "peeking": return <path d="M184 256 q16 -4 32 2" stroke="#4A1E1E" strokeWidth={5} fill="none" strokeLinecap="round" />;
      case "defeated": return <path d="M174 266 q26 -16 52 0" stroke="#4A1E1E" strokeWidth={6} fill="none" strokeLinecap="round" />;
      case "typing": return <path d="M182 254 q18 8 36 0" stroke="#4A1E1E" strokeWidth={5} fill="none" strokeLinecap="round" />;
      default: return <path d="M180 256 h40" stroke="#4A1E1E" strokeWidth={5} strokeLinecap="round" />;
    }
  })();
  // arms: [shoulder -> elbow -> hand] for left and right
  const k = (a: number) => Math.sin(t * a);
  const arms: [number[][], number[][]] = (() => {
    switch (e) {
      case "typing": return [[[110, 360], [96, 440], [150 + k(30) * 10, 486]], [[290, 360], [304, 440], [250 + k(27) * 10, 486]]];
      case "smug": { const c = k(10) * 6; return [[[110, 360], [120, 440], [190, 410 + c]], [[290, 360], [280, 440], [210, 410 - c]]]; }
      case "excited": { const m = (t * 3) % 1 < 0.5; return [[[110, 360], [100, 440], [150, 470]], [[290, 360], [300, 380], m ? [214, 262] : [268, 330]]]; }
      case "dancing": return [[[110, 350], [60, 260 + k(9) * 20], [70, 150 + k(9) * 30]], [[290, 350], [340, 260 - k(9) * 20], [330, 150 - k(9) * 30]]];
      case "nervous": return [[[110, 360], [100, 440], [170 + k(8) * 6, 450]], [[290, 360], [300, 440], [230 - k(8) * 6, 450]]];
      case "bitingNails": return [[[110, 360], [100, 440], [150, 480]], [[290, 360], [270, 360], [210, 262 + k(20) * 3]]];
      case "facepalm": return [[[110, 360], [100, 440], [150, 480]], [[290, 360], [270, 330], [205, 200]]];
      case "furious": { const th = Math.min(1, ((t * 2) % 10)); return [[[110, 350], [70, 270], [90, 170 + th]], [[290, 350], [330, 270], [310, 170]]]; }
      case "grumpy": return [[[110, 360], [120, 440], [190, 420]], [[290, 360], [280, 440], [210, 420]]];
      case "giggling": return [[[110, 360], [110, 450], [180, 470 + k(16) * 6]], [[290, 360], [290, 450], [220, 470 - k(16) * 6]]];
      case "shocked": return [[[110, 350], [60, 330], [70, 250]], [[290, 350], [340, 330], [330, 250]]];
      case "angry": { const bang = Math.abs(Math.sin(t * 7)); return [[[110, 360], [100, 440], [150, 480]], [[290, 350], [370, 300], [400 + bang * 40, 230 + bang * 30]]]; }
      case "peeking": return [[[110, 350], [100, 330], [140, 310]], [[290, 350], [300, 330], [260, 310]]];
      case "defeated": return [[[110, 360], [96, 450], [110, 520]], [[290, 360], [304, 450], [290, 520]]];
      default: return [[[110, 360], [100, 440], [150, 480]], [[290, 360], [300, 440], [250, 480]]];
    }
  })();
  const arm = (p: number[][], key: string) => <g key={key}><path d={`M${p[0][0]} ${p[0][1]} Q${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]}`} stroke={HOOD} strokeWidth={44} fill="none" strokeLinecap="round" />
    <circle cx={p[2][0]} cy={p[2][1]} r={20} fill={face} /></g>;

  return (
    <g transform={`translate(${lean * 0} ${bounce + lean * 30}) rotate(${rot} 200 420) scale(${1 + lean * 0.08}) translate(${-lean * 16} ${-lean * 20})`}>
      {/* hood behind the neck */}
      <path d="M110 330 Q200 300 290 330 L300 380 Q200 350 100 380Z" fill={HOOD_D} />
      {/* torso */}
      <path d="M48 520 Q56 362 132 336 L268 336 Q344 362 352 520Z" fill={HOOD} />
      <path d="M182 360 L178 440 M218 360 L222 440" stroke="#9CA3AF" strokeWidth={4} />
      <rect x={136} y={448} width={128} height={60} rx={18} fill={HOOD_D} />
      <text x={200} y={420} textAnchor="middle" fontSize={34} fontWeight={800} fill={NEON} opacity={0.85} fontFamily="monospace">404</text>
      {/* neck */}
      <rect x={176} y={276} width={48} height={64} rx={16} fill={SKIN_D} />
      {/* headphones round the neck */}
      {headphonesOn && <g><path d="M128 318 Q200 372 272 318" stroke="#0F172A" strokeWidth={14} fill="none" /><rect x={104} y={298} width={44} height={56} rx={16} fill="#0F172A" stroke={NEON} strokeWidth={4} /><rect x={252} y={298} width={44} height={56} rx={16} fill="#0F172A" stroke={NEON} strokeWidth={4} /></g>}
      {/* head */}
      <ellipse cx={106} cy={206} rx={15} ry={22} fill={SKIN_D} /><ellipse cx={294} cy={206} rx={15} ry={22} fill={SKIN_D} />
      <ellipse cx={200} cy={200} rx={92} ry={102} fill={face} />
      {/* messy spiky hair */}
      <path d="M108 186 L104 120 L128 138 L136 88 L162 118 L182 74 L204 112 L232 72 L246 116 L276 90 L278 136 L300 126 L292 188 Q270 132 200 130 Q132 132 108 186Z" fill="#141010" />
      {/* stubble */}
      <path d="M132 236 Q200 330 268 236 Q262 290 200 300 Q138 290 132 236Z" fill="#141010" opacity={0.2} />
      {brows}{eyes}
      <path d="M200 208 q10 20 -6 26" stroke={SKIN_D} strokeWidth={5} fill="none" strokeLinecap="round" />
      {mouth}
      {(e === "nervous" || e === "bitingNails") && <path d={`M290 ${150 + ((t * 40) % 40)} q14 18 0 30 q-14 -12 0 -30z`} fill="#8FD0F2" />}
      {e === "furious" && [0, 1].map((i) => <path key={i} d={`M${130 + i * 140} 80 q-10 -20 6 -36 q16 -16 6 -34`} stroke="#E5E7EB" strokeWidth={8} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 10 + i)} />)}
      {/* chips packet: in hand when smug or excited, on the desk otherwise */}
      {(e === "smug" || e === "excited" || e === "grumpy" || e === "giggling") && <g transform={`translate(${e === "excited" ? 70 : 286} ${e === "excited" ? 388 : 402}) rotate(${e === "excited" ? -12 : 10})`}>
        <path d="M-34 -50 L34 -50 L40 50 L-40 50Z" fill="#F97316" /><path d="M-34 -50 L34 -50 L32 -38 L-32 -38Z" fill="#FDE047" />
        <text x={0} y={10} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff" fontFamily="sans-serif">CHIPS</text></g>}
      {arms.map((a, i) => arm(a, String(i)))}
      {e === "excited" && (t * 3) % 1 < 0.5 && <path d="M208 252 l14 -6 l4 10 z" fill="#FDE047" />}
    </g>
  );
};
