// Flat backgrounds: street, chemist interior, waiting area, doctor's cabin, clinic exterior.
import React from "react";
import { C, FONT, W, rand } from "../theme";

const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, ...style }}>{children}</svg>
);

// ------------------------------------------------------------------ medicine boxes on shelves
const Boxes: React.FC<{ x: number; y: number; w: number; seed: number }> = ({ x, y, w, seed }) => {
  const cols = ["#E76F51", "#2A9D8F", "#E9C46A", "#457B9D", "#F4A261", "#8E7DBE", "#90BE6D", "#F28482", "#4D908E", "#F9C74F"];
  const out: React.ReactNode[] = [];
  let cx = x;
  let i = 0;
  while (cx < x + w - 30) {
    const bw = 44 + rand(seed + i) * 40;
    const bh = 70 + rand(seed + i * 3) * 50;
    if (cx + bw > x + w) break;
    out.push(<g key={i}><rect x={cx} y={y - bh} width={bw} height={bh} rx={4} fill={cols[Math.floor(rand(seed + i * 7) * cols.length)]} /><rect x={cx + 6} y={y - bh + 14} width={bw - 12} height={10} rx={3} fill="#fff" opacity={0.6} /></g>);
    cx += bw + 6;
    i++;
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ STREET (warm daylight)
export const StreetSet: React.FC<{ shop: string; pan?: number }> = ({ shop, pan = 0 }) => (
  <Full>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9ED3F5" /><stop offset="1" stopColor="#FFE7C2" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    <circle cx={860} cy={300} r={90} fill="#FFE29A" />
    <circle cx={860} cy={300} r={130} fill="#FFE29A" opacity={0.3} />
    <g transform={`translate(${-pan * 0.3} 0)`}>
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-60 + i * 230} y={560 - (i % 3) * 70} width={200} height={600} fill={["#E6C7A8", "#D9B8A0", "#EBD2B4"][i % 3]} opacity={0.6} />)}
    </g>
    <g transform={`translate(${-pan} 0)`}>
      {/* left shops */}
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${-140 + i * 380} 0)`}>
          <rect x={0} y={700} width={360} height={800} fill={i ? "#F2D4A7" : "#E9B9A0"} />
          <path d={`M -10 900 L 370 900 L 350 990 L 10 990 Z`} fill={i ? "#2A9D8F" : "#E76F51"} />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={10 + k * 58} y={900} width={29} height={90} fill="#fff" opacity={0.35} />)}
          <rect x={40} y={1020} width={280} height={480} fill="#8A97A6" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={40} y={1030 + k * 58} width={280} height={6} fill="#6E7B8A" />)}
          <rect x={60} y={760} width={240} height={90} rx={10} fill="#fff" opacity={0.85} />
        </g>
      ))}
      {/* Suresh Medical Store */}
      <g transform="translate(640 0)">
        <rect x={0} y={640} width={520} height={860} fill="#F7F1E6" />
        <rect x={-10} y={690} width={540} height={150} rx={12} fill="#1E8E5A" />
        <text x={250} y={770} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={52} fill="#fff">{shop.split(" ").slice(0, -1).join(" ")}</text>
        <text x={250} y={822} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={40} fill="#D8F3E3">{shop.split(" ").slice(-1)[0]}</text>
        <g transform="translate(470 610)">
          <rect x={-46} y={-46} width={92} height={92} rx={16} fill="#fff" />
          <rect x={-14} y={-36} width={28} height={72} rx={5} fill="#22B573" />
          <rect x={-36} y={-14} width={72} height={28} rx={5} fill="#22B573" />
        </g>
        <path d="M -20 870 L 540 870 L 516 950 L 4 950 Z" fill="#1E8E5A" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <rect key={k} x={4 + k * 66} y={870} width={33} height={80} fill="#fff" opacity={0.3} />)}
        <rect x={30} y={980} width={440} height={520} fill="#CFE6F2" />
        <Boxes x={50} y={1120} w={400} seed={3} />
        <Boxes x={50} y={1270} w={400} seed={9} />
        <rect x={40} y={1120} width={420} height={10} fill="#A88762" />
        <rect x={40} y={1270} width={420} height={10} fill="#A88762" />
        <rect x={30} y={1330} width={440} height={170} fill="#B9D6E6" opacity={0.85} />
      </g>
    </g>
    {/* pavement + road */}
    <rect x={0} y={1500} width={1080} height={160} fill="#D8CFC2" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={i * 100 - (pan % 100)} y={1500} width={4} height={160} fill="#C2B8AA" />)}
    <rect x={0} y={1660} width={1080} height={260} fill="#6B6F76" />
    <rect x={0} y={1650} width={1080} height={14} fill="#B8B0A3" />
  </Full>
);

// ------------------------------------------------------------------ CHEMIST interior
export const ChemistBack: React.FC<{ shop: string }> = ({ shop }) => (
  <Full>
    <rect width={1080} height={1920} fill="#FBF3E4" />
    <rect x={0} y={250} width={1080} height={110} fill="#1E8E5A" />
    <text x={540} y={325} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill="#fff">{shop}</text>
    <rect x={0} y={360} width={1080} height={12} fill="#156B43" />
    {/* shelves */}
    {[640, 830, 1020, 1210].map((y, i) => (
      <g key={y}>
        <Boxes x={30} y={y} w={1020} seed={i * 17 + 2} />
        <rect x={0} y={y} width={1080} height={16} fill="#B08A60" />
        <rect x={0} y={y + 16} width={1080} height={8} fill="#8C6A44" opacity={0.5} />
      </g>
    ))}
    <rect x={0} y={1226} width={1080} height={700} fill="#EADBC2" />
  </Full>
);

export const ChemistCounter: React.FC = () => (
  <Full>
    <rect x={430} y={1320} width={660} height={26} rx={6} fill="#D6EEF7" stroke="#9CC7D8" strokeWidth={3} />
    <rect x={440} y={1346} width={640} height={420} fill="#BFE1EE" opacity={0.75} />
    <rect x={440} y={1346} width={640} height={420} fill="none" stroke="#8FBBCC" strokeWidth={4} />
    <path d="M 500 1370 L 560 1370 L 470 1700 L 450 1700 Z" fill="#fff" opacity={0.35} />
    <rect x={440} y={1700} width={640} height={60} fill="#8C6A44" />
  </Full>
);

// ------------------------------------------------------------------ WAITING AREA
export const WaitingSet: React.FC = () => (
  <Full>
    <rect width={1080} height={1920} fill="#EAF1EF" />
    <rect x={0} y={1180} width={1080} height={16} fill="#C9D8D3" />
    <rect x={0} y={1196} width={1080} height={420} fill="#DCE8E4" />
    <rect x={0} y={1616} width={1080} height={320} fill="#C7B9A3" />
    {/* eye-care poster */}
    <g transform="translate(70 990)">
      <rect width={190} height={150} rx={10} fill="#fff" stroke="#C9D8D3" strokeWidth={4} />
      <path d="M 30 75 Q 95 20 160 75 Q 95 130 30 75 Z" fill="none" stroke={C.accent} strokeWidth={6} />
      <circle cx={95} cy={75} r={20} fill={C.accent} />
    </g>
    {/* bench */}
    <rect x={40} y={1500} width={1000} height={30} rx={10} fill="#9B6B43" />
    <rect x={40} y={1530} width={1000} height={14} fill="#7A5232" />
    <rect x={80} y={1544} width={22} height={120} fill="#5A3B22" />
    <rect x={978} y={1544} width={22} height={120} fill="#5A3B22" />
    <rect x={40} y={1300} width={1000} height={26} rx={10} fill="#9B6B43" opacity={0.0} />
  </Full>
);

// ------------------------------------------------------------------ RECEPTION
export const ReceptionSet: React.FC = () => (
  <Full>
    <rect width={1080} height={1920} fill="#EAF1EF" />
    <rect x={0} y={1180} width={1080} height={16} fill="#C9D8D3" />
    <rect x={0} y={1196} width={1080} height={740} fill="#DCE8E4" />
    <g transform="translate(660 760)">
      <rect width={330} height={110} rx={12} fill={C.primary} />
      <text x={165} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill="#fff">Reception</text>
    </g>
  </Full>
);
export const ReceptionDesk: React.FC = () => (
  <Full>
    <rect x={120} y={1360} width={840} height={30} rx={8} fill="#F4EDE1" />
    <rect x={140} y={1390} width={800} height={380} fill="#C8A57E" />
    <rect x={140} y={1390} width={800} height={30} fill="#B08A60" />
    <rect x={720} y={1300} width={150} height={64} rx={8} fill="#2E3440" />
  </Full>
);

// ------------------------------------------------------------------ DOCTOR'S CABIN (cool light)
export const CabinBack: React.FC<{ dark?: number }> = ({ dark = 0 }) => (
  <Full>
    <defs>
      <linearGradient id="cabinWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCE8F3" /><stop offset="1" stopColor="#C9D9E8" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#cabinWall)" />
    {/* window light */}
    <path d="M 640 380 L 1000 380 L 1080 980 L 720 980 Z" fill="#fff" opacity={0.18} />
    {/* eye chart */}
    <g transform="translate(70 700)">
      <rect width={230} height={360} rx={8} fill="#fff" stroke="#AFC2D4" strokeWidth={5} />
      {[["E", 96, 110], ["F P", 54, 180], ["T O Z", 38, 236], ["L P E D", 28, 280], ["P E C F D", 21, 316], ["E D F C Z P", 16, 344]].map(([s, fs, y]) => (
        <text key={String(s)} x={115} y={Number(y)} textAnchor="middle" fontFamily="DejaVu Sans, sans-serif" fontWeight={700} fontSize={Number(fs)} fill="#111">{s}</text>
      ))}
    </g>
    {/* slit lamp in the corner */}
    <g transform="translate(900 960)">
      <rect x={-20} y={300} width={190} height={34} rx={6} fill="#5E6B78" />
      <rect x={60} y={80} width={20} height={230} fill="#8C99A6" />
      <rect x={20} y={60} width={110} height={40} rx={12} fill="#3E4A57" />
      <rect x={-50} y={66} width={90} height={26} rx={10} fill="#2B3540" />
      <circle cx={-48} cy={79} r={14} fill="#6FA8DC" />
      <rect x={120} y={20} width={14} height={160} rx={6} fill="#B7C3CF" />
      <path d="M 104 20 Q 127 -10 150 20" stroke="#B7C3CF" strokeWidth={10} fill="none" />
    </g>
    <rect x={0} y={1400} width={1080} height={520} fill="#B9C9D8" />
    {dark > 0 && <rect width={1080} height={1920} fill="#0A1426" opacity={dark} />}
  </Full>
);

export const CabinDesk: React.FC<{ x?: number; y?: number; dark?: number; pad?: boolean }> = ({ x = 400, y = 1420, dark = 0, pad = true }) => (
  <Full>
    <rect x={x} y={y} width={1080 - x + 20} height={34} rx={8} fill="#8A5A3A" />
    <rect x={x + 10} y={y + 34} width={1080 - x} height={560} fill="#6E4529" />
    <rect x={x + 10} y={y + 34} width={1080 - x} height={20} fill="#5A3820" />
    {pad && (
      <g transform={`translate(${x + 380} ${y - 6}) skewX(-20)`}>
        <rect x={0} y={-10} width={150} height={20} rx={4} fill="#FFFEF8" stroke="#DDE4EE" strokeWidth={2} />
        <rect x={160} y={-6} width={70} height={8} rx={4} fill="#0B2545" />
      </g>
    )}
    {dark > 0 && <rect x={x} y={y} width={1080 - x + 20} height={600} fill="#0A1426" opacity={dark} />}
  </Full>
);

// ------------------------------------------------------------------ CLINIC EXTERIOR
export const ClinicExterior: React.FC = () => (
  <Full>
    <defs>
      <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9DBF7" /><stop offset="1" stopColor="#FFF0D6" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky2)" />
    <rect x={60} y={560} width={960} height={1000} fill="#F4F7FB" />
    <rect x={60} y={560} width={960} height={70} fill={C.primary} opacity={0.9} />
    <g transform="translate(540 595)">
      <path d="M -40 0 Q 0 -26 40 0 Q 0 26 -40 0 Z" fill="none" stroke="#fff" strokeWidth={6} />
      <circle r={10} fill="#fff" />
    </g>
    {[140, 760].map((x) => (
      <g key={x}>
        <rect x={x} y={700} width={180} height={240} rx={8} fill="#BFE0F2" stroke="#9FB7C9" strokeWidth={6} />
        <rect x={x + 87} y={700} width={6} height={240} fill="#9FB7C9" />
      </g>
    ))}
    <rect x={420} y={1080} width={240} height={480} rx={10} fill="#CFE3EF" stroke="#9FB7C9" strokeWidth={6} />
    <rect x={0} y={1560} width={1080} height={400} fill="#D8CFC2" />
    {[[110, 1440], [970, 1440]].map(([x, y]) => (
      <g key={x}><rect x={x - 40} y={y} width={80} height={120} rx={10} fill="#B5651D" /><circle cx={x} cy={y - 50} r={70} fill="#3FA66B" /><circle cx={x - 40} cy={y - 10} r={46} fill="#2E7D50" /></g>
    ))}
  </Full>
);

export const HookBackdrop: React.FC = () => (
  <Full>
    <rect width={1080} height={1920} fill="#0C1528" />
  </Full>
);

export const Caption: React.FC<{ text: string; y: number; opacity?: number; size?: number; highlight?: string[] }> = ({ text, y, opacity = 1, size = 64, highlight = [] }) => {
  const words = text.split(" ");
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", opacity }}>
      <span style={{ display: "inline-block", background: C.white, borderRadius: 28, padding: "22px 34px", boxShadow: `0 12px 28px ${C.shadow}`, fontFamily: FONT, fontWeight: W.heading, fontSize: size, lineHeight: 1.25, color: C.ink }}>
        {words.map((w, i) => {
          const hl = highlight.some((h) => w.replace(/[^\p{L}\p{N}]/gu, "") === h);
          return <span key={i} style={{ color: hl ? C.red : undefined }}>{w}{i < words.length - 1 ? " " : ""}</span>;
        })}
      </span>
    </div>
  );
};
