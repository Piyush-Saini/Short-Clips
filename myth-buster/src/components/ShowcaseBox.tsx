// ShowcaseBox: the navy briefcase-style sample box. The big version is seen from BEHIND Rahul: it opens toward the doctor,
// so the viewer only ever sees the back of the lid, plus the warm amber glow spilling out. Contents are never drawn.
import React from "react";
import { C, clamp, easeOut, lerp, rand } from "../theme";

/** carried in a hand; the origin is the grip point on the handle */
export const ShowcaseBoxSmall: React.FC = () => (
  <g>
    <path d="M -26 14 L -26 -6 Q -26 -16 -16 -16 L 16 -16 Q 26 -16 26 -6 L 26 14" stroke="#16243F" strokeWidth={9} fill="none" />
    <rect x={-92} y={12} width={184} height={128} rx={14} fill={C.primary} />
    <rect x={-92} y={12} width={184} height={22} rx={10} fill="#0D2D5E" opacity={0.5} />
    <rect x={-92} y={70} width={184} height={6} fill="#0D2D5E" opacity={0.6} />
    <rect x={-70} y={62} width={22} height={20} rx={4} fill="#C9D3DF" />
    <rect x={48} y={62} width={22} height={20} rx={4} fill="#C9D3DF" />
  </g>
);

export const ShowcaseBox: React.FC<{ cx: number; baseY: number; w: number; open: number; glow: number; t: number }> = ({ cx, baseY, w, open, glow, t }) => {
  const k = easeOut(open);
  const baseH = 46;
  const y0 = baseY - baseH; // hinge line (near side)
  const H = w * 0.6;
  const lidH = lerp(64, H, k);
  const topW = lerp(w * 0.86, w * 1.0, k);
  const topY = y0 - lidH;
  const click = open > 0 && open < 0.25 ? Math.sin(open * 60) * 4 : 0;
  const lid = `M ${cx - w / 2} ${y0} L ${cx + w / 2} ${y0} L ${cx + topW / 2} ${topY} L ${cx - topW / 2} ${topY} Z`;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, pointerEvents: "none" }}>
      {/* glow behind the lid, spilling up toward the doctor */}
      {glow > 0 && (
        <div style={{
          position: "absolute", left: cx - w * 1.1, top: topY - H * 1.6, width: w * 2.2, height: H * 2.2, borderRadius: "50%",
          background: `radial-gradient(ellipse at 50% 85%, rgba(255,214,140,${0.6 * glow}) 0%, rgba(244,162,97,${0.3 * glow}) 30%, rgba(244,162,97,0) 70%)`,
          mixBlendMode: "screen",
        }} />
      )}
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: click, overflow: "visible" }}>
        {glow > 0 && Array.from({ length: 14 }, (_, i) => {
          const life = 2.2;
          const ph = ((t + rand(i) * life) % life) / life;
          const px = cx + (rand(i + 5) - 0.5) * topW * 0.9 + Math.sin(t * 2 + i) * 14;
          const py = topY - 10 - ph * 300;
          return <circle key={i} cx={px} cy={py} r={3 + rand(i + 9) * 5} fill="#FFE3A8" opacity={glow * Math.sin(ph * Math.PI) * 0.9} />;
        })}
        {/* base slab (near face) */}
        <rect x={cx - w / 2 - 6} y={y0} width={w + 12} height={baseH} rx={8} fill="#0D2D5E" />
        <rect x={cx - w / 2 - 6} y={y0 + baseH - 10} width={w + 12} height={10} rx={4} fill="#081C3D" />
        {/* lid: outer surface only */}
        <path d={lid} fill={C.primary} stroke="#0A3A78" strokeWidth={4} strokeLinejoin="round" />
        <path d={`M ${cx - w / 2 + 26} ${y0 - 14} L ${cx + w / 2 - 26} ${y0 - 14} L ${cx + topW / 2 - 26} ${topY + 14 * k + 8} L ${cx - topW / 2 + 26} ${topY + 14 * k + 8} Z`} fill="none" stroke="#2C6CC0" strokeWidth={3} opacity={0.5} />
        {/* metal corners at the free edge + hinges */}
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <rect x={cx + (sd * topW) / 2 - (sd > 0 ? 34 : 0)} y={topY - 2} width={34} height={lerp(14, 34, k)} rx={6} fill="#C9D3DF" />
            <rect x={cx + sd * w * 0.3 - 22} y={y0 - 6} width={44} height={14} rx={4} fill="#9FB0C4" />
          </g>
        ))}
        {/* rim light from the glow along the top edge */}
        {glow > 0 && <path d={`M ${cx - topW / 2} ${topY} L ${cx + topW / 2} ${topY}`} stroke="#FFD08A" strokeWidth={6} opacity={glow * clamp(k * 2)} strokeLinecap="round" />}
      </svg>
    </div>
  );
};
