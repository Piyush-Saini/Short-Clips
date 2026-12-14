// OJONETA backgrounds: evening clinic exterior, chai tapri, glaucoma cabin (+ desk), pharmacy, warm walk-out.
import React from "react";
import { C, FONT, rand } from "../theme";
import { CabinBack } from "../scenes/Sets";

const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>{children}</svg>
);

export const EveningClinic: React.FC<{ clinic: string; warm?: number }> = ({ clinic, warm = 0 }) => (
  <Full>
    <defs>
      <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={warm ? "#FFC98B" : "#3E4C7A"} /><stop offset="0.6" stopColor={warm ? "#FFE3B8" : "#E8907A"} /><stop offset="1" stopColor={warm ? "#FFF1DA" : "#F6C28B"} />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#dusk)" />
    <circle cx={warm ? 880 : 860} cy={warm ? 420 : 760} r={70} fill={warm ? "#FFE29A" : "#FFB36B"} opacity={0.9} />
    <rect x={40} y={620} width={1000} height={980} fill={warm ? "#F4F1EA" : "#C9CDD8"} />
    <rect x={40} y={620} width={1000} height={110} fill={C.primary} />
    <text x={540} y={695} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill="#fff">{clinic}</text>
    {[120, 760].map((x) => <rect key={x} x={x} y={800} width={200} height={240} rx={8} fill={warm ? "#CFE6F2" : "#FFD98A"} stroke="#8D97A6" strokeWidth={6} />)}
    <rect x={430} y={1100} width={220} height={500} rx={10} fill={warm ? "#CFE3EF" : "#E9C77F"} stroke="#8D97A6" strokeWidth={6} />
    <rect x={0} y={1600} width={1080} height={320} fill={warm ? "#D8CFC2" : "#8E8A86"} />
    {!warm && <rect width={1080} height={1920} fill="#1B2448" opacity={0.18} />}
  </Full>
);

export const ChaiTapri: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <Full>
    <rect width={1080} height={1920} fill="#FFE9C9" />
    <rect x={0} y={1100} width={1080} height={820} fill="#E6CFA8" />
    {/* stall */}
    <path d="M 120 520 L 960 520 L 1000 640 L 80 640 Z" fill="#D62828" />
    {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${120 + i * 93} 520 L ${166 + i * 93} 520 L ${170 + i * 93} 640 L ${124 + i * 93} 640 Z`} fill="#fff" opacity={0.85} />)}
    <rect x={150} y={640} width={780} height={420} fill="#9B6B43" />
    <rect x={150} y={640} width={780} height={30} fill="#7A5232" />
    <rect x={180} y={700} width={720} height={14} fill="#7A5232" />
    {/* kettle + glasses */}
    <g transform="translate(330 650)">
      <path d="M -60 0 Q -60 -90 0 -90 Q 60 -90 60 0 Z" fill="#B8C2CE" />
      <path d="M 60 -40 Q 110 -60 120 -100" stroke="#B8C2CE" strokeWidth={14} fill="none" />
      <rect x={-14} y={-110} width={28} height={22} rx={6} fill="#8A96A6" />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-20 + i * 20} -130 q 10 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} />)}
    </g>
    {[560, 620, 680, 740].map((x) => <g key={x}><path d={`M ${x} 600 L ${x + 40} 600 L ${x + 34} 650 L ${x + 6} 650 Z`} fill="#F8E6C2" stroke="#C9A877" strokeWidth={3} /><rect x={x + 6} y={615} width={28} height={30} fill="#B5651D" opacity={0.8} /></g>)}
    <text x={540} y={500} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={60} fill="#7A3E00">CHAI</text>
    {/* string lights */}
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={100 + i * 80} cy={470 + Math.sin(i) * 10} r={10} fill={i % 2 ? "#F2C14E" : "#F4A261"} />)}
    {dim > 0 && <rect width={1080} height={1920} fill="#F5F7FA" opacity={dim} />}
  </Full>
);

/** glaucoma specialist's cabin: the Myth Buster cabin + plaque, tonometer, side door with the pharmacy fridge */
export const GlaucomaCabin: React.FC<{ clinic: string; dim?: number }> = ({ clinic, dim = 0 }) => (
  <>
    <CabinBack />
    <Full>
      <g transform="translate(310 560)">
        <rect width={360} height={96} rx={12} fill="#7A5232" />
        <rect x={10} y={10} width={340} height={76} rx={8} fill="#F2E3C4" />
        <text x={180} y={62} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={36} fill="#5B3A1E" textLength={310} lengthAdjust="spacingAndGlyphs">{clinic}</text>
      </g>
      {/* side door ajar, fridge visible */}
      <rect x={760} y={560} width={260} height={560} fill="#9AA9B8" />
      <rect x={780} y={580} width={220} height={540} fill="#DDE7EF" />
      <rect x={830} y={660} width={130} height={380} rx={10} fill="#F4F7FA" stroke="#B8C2CE" strokeWidth={5} />
      <rect x={940} y={800} width={10} height={70} rx={4} fill="#9AA5B4" />
      <path d="M 760 560 L 700 590 L 700 1100 L 760 1120 Z" fill="#B5C2CF" />
      {/* tonometer on a stand */}
      <g transform="translate(150 1080)">
        <rect x={-10} y={0} width={20} height={190} fill="#8C99A6" />
        <rect x={-60} y={-60} width={120} height={70} rx={14} fill="#E9EEF3" stroke="#8C99A6" strokeWidth={5} />
        <circle cx={0} cy={-25} r={18} fill="#6FA8DC" />
        <rect x={-50} y={190} width={100} height={20} rx={6} fill="#5E6B78" />
      </g>
      {dim > 0 && <rect width={1080} height={1920} fill="#F5F7FA" opacity={dim} />}
    </Full>
  </>
);

/** the doctor's desk: prescription pad + a closed file. No sample boxes on it (competitor names are text-only, in bubbles). */
export const GlaucomaDesk: React.FC<{ y?: number }> = ({ y = 1560 }) => (
  <Full>
    <rect x={380} y={y} width={720} height={34} rx={8} fill="#8A5A3A" />
    <rect x={390} y={y + 34} width={700} height={400} fill="#6E4529" />
    <g transform={`translate(520 ${y - 8}) skewX(-20)`}><rect x={0} y={-10} width={150} height={20} rx={4} fill="#FFFEF8" stroke="#DDE4EE" strokeWidth={2} /></g>
    <g transform={`translate(840 ${y - 14}) skewX(-20)`}><rect x={0} y={-12} width={170} height={24} rx={4} fill="#5C7EA3" /><rect x={6} y={-16} width={158} height={8} rx={3} fill="#EDEFF2" /></g>
  </Full>
);

/** daytime office corner: window, whiteboard, plant, desk edge */
export const Office: React.FC<{ dim?: number }> = ({ dim = 0 }) => (
  <Full>
    <rect width={1080} height={1920} fill="#EAF1F7" />
    <rect x={0} y={1480} width={1080} height={440} fill="#C9D3DD" />
    <rect x={0} y={1470} width={1080} height={14} fill="#AEB9C5" />
    {/* window with daylight */}
    <rect x={600} y={560} width={420} height={560} rx={10} fill="#BFE3F7" stroke="#9AA9B8" strokeWidth={10} />
    <rect x={805} y={560} width={10} height={560} fill="#9AA9B8" />
    <rect x={600} y={830} width={420} height={10} fill="#9AA9B8" />
    <circle cx={930} cy={650} r={46} fill="#FFF1B8" opacity={0.9} />
    {[[640, 1000, 120], [720, 960, 80], [880, 1010, 140]].map(([x, y, w], i) => <rect key={i} x={x} y={y} width={w} height={1110 - y} fill="#9FC3D9" opacity={0.7} />)}
    {/* whiteboard */}
    <rect x={60} y={600} width={440} height={300} rx={10} fill="#FFFFFF" stroke="#B8C2CE" strokeWidth={8} />
    <path d="M 100 820 L 180 760 L 260 790 L 340 700 L 440 730" stroke={C.accent} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.6} />
    {[660, 700].map((y) => <rect key={y} x={100} y={y} width={y === 660 ? 220 : 160} height={14} rx={7} fill="#D5DEE6" />)}
    {/* plant */}
    <g transform="translate(1000 1470)">
      <path d="M -40 0 L 40 0 L 30 -90 L -30 -90 Z" fill="#C8693B" />
      {[-60, -25, 10, 45].map((a, i) => <ellipse key={i} cx={Math.sin(a / 40) * 50} cy={-150 - i * 20} rx={24} ry={70} fill={i % 2 ? "#5BAA6B" : "#3F8F52"} transform={`rotate(${a} 0 -100)`} />)}
    </g>
    {dim > 0 && <rect width={1080} height={1920} fill="#F5F7FA" opacity={dim} />}
  </Full>
);

/** corridor with the glaucoma clinic's door; `open` 0..1 opens it a crack with a warm light spill */
export const ClinicDoor: React.FC<{ clinic: string; open: number }> = ({ clinic, open }) => {
  const gap = 70 * open;
  return (
    <Full>
      <defs>
        <linearGradient id="spill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF4CF" stopOpacity={0.9} /><stop offset="1" stopColor="#FFF4CF" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="#E3EAF1" />
      <rect x={0} y={1480} width={1080} height={440} fill="#BFC9D3" />
      <rect x={0} y={1470} width={1080} height={14} fill="#A5B1BD" />
      {/* door frame + plaque */}
      <rect x={640} y={720} width={340} height={760} fill="#8C99A6" />
      <rect x={660} y={740} width={300} height={740} fill="#FFF4CF" />
      <path d={`M ${660 + gap} 1480 L ${660 + gap - 260} 1700 L ${660 + gap + 40} 1700 Z`} fill="url(#spill)" opacity={open} />
      <rect x={660 + gap} y={740} width={300} height={740} fill="#A97B52" />
      <rect x={690 + gap} y={780} width={240} height={300} rx={8} fill="#B88A60" />
      <rect x={690 + gap} y={1120} width={240} height={320} rx={8} fill="#B88A60" />
      <circle cx={700 + gap + 10} cy={1110} r={14} fill="#E2C07A" />
      <g transform="translate(810 640)">
        <rect x={-170} y={-46} width={340} height={92} rx={12} fill="#7A5232" />
        <rect x={-160} y={-36} width={320} height={72} rx={8} fill="#F2E3C4" />
        <text x={0} y={13} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={34} fill="#5B3A1E" textLength={286} lengthAdjust="spacingAndGlyphs">{clinic}</text>
      </g>
      {/* bench + notice board */}
      <rect x={60} y={1320} width={360} height={24} rx={8} fill="#8A96A6" />
      {[90, 380].map((x) => <rect key={x} x={x} y={1344} width={14} height={130} fill="#8A96A6" />)}
      <rect x={90} y={760} width={300} height={220} rx={8} fill="#D9C7A6" stroke="#A5886A" strokeWidth={6} />
      {[[120, 790, "#fff"], [250, 800, "#FFE9A8"], [140, 880, "#CFE6F2"]].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={110} height={80} fill={c as string} transform={`rotate(${i * 4 - 4} ${x} ${y})`} />)}
    </Full>
  );
};

export const Pharmacy: React.FC = () => (
  <Full>
    <rect width={1080} height={1920} fill="#EEF4F7" />
    {[420, 560].map((y, r) => (
      <g key={y}>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={30 + i * 70} y={y - 60 - rand(i + r * 9) * 30} width={56} height={60 + rand(i + r * 9) * 30} rx={4} fill={["#8ECAE6", "#F4A261", "#90BE6D", "#F28482"][i % 4]} />)}
        <rect x={20} y={y} width={580} height={12} fill="#B8C2CE" />
      </g>
    ))}
    <rect x={0} y={1530} width={1080} height={400} fill="#D5DEE6" />
  </Full>
);
