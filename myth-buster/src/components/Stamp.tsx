// Stamp: a rubber-stamp label that slams in (scale 3 → 1) with a small shake.
import React from "react";
import { C, FONT, clamp, easeOut, lerp, prog } from "../theme";

export const Stamp: React.FC<{
  text: string; start: number; t: number; x: number; y: number; rotate?: number; color?: string; size?: number; filled?: boolean;
}> = ({ text, start, t, x, y, rotate = -10, color = C.red, size = 64, filled = false }) => {
  if (t < start) return null;
  const k = prog(t, start, start + 0.16);
  const shake = t > start + 0.16 && t < start + 0.45 ? Math.sin((t - start) * 80) * 8 * (1 - prog(t, start + 0.16, start + 0.45)) : 0;
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) translateX(${shake}px) rotate(${rotate}deg) scale(${lerp(3, 1, easeOut(k))})`,
      opacity: clamp(k * 3) * 0.95, border: `${Math.round(size * 0.12)}px solid ${color}`, borderRadius: size * 0.3,
      padding: `${size * 0.1}px ${size * 0.35}px 0`, color: filled ? C.white : color, background: filled ? color : "rgba(255,255,255,0.9)",
      fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.2, whiteSpace: "nowrap", letterSpacing: 2, boxShadow: "0 10px 24px rgba(0,0,0,0.25)",
    }}>{text}</div>
  );
};
