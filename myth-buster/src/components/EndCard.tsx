// EndCard: logo, series title, 5-step recap row, CTA. (The persistent Footer sits on top.)
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode } from "../context";
import { C, FONT, SIZE, W, backOut, easeOut, prog } from "../theme";
import { Magnifier } from "./Labels";

export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T, has } = useEpisode();
  const s = T.s12;
  const fade = easeOut(prog(t, s.start, s.start + 0.35));
  const logo = backOut(prog(t, s.logo, s.logo + 0.45), 1.5);
  const title = backOut(prog(t, s.title, s.title + 0.35), 2);
  const cta = easeOut(prog(t, s.cta, s.cta + 0.5));
  const recap = ep.endCard.recap;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade, background: `linear-gradient(180deg, ${C.bg} 0%, #E3ECF7 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={980} cy={420} r={260} fill={C.accent} opacity={0.08} />
        <circle cx={80} cy={1500} r={300} fill={C.primary} opacity={0.06} />
      </svg>
      {has(ep.logo) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230, display: "flex", justifyContent: "center", transform: `scale(${logo})` }}>
          <Img src={staticFile(ep.logo)} style={{ width: 470 }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", transform: `scale(${title}) rotate(-3deg)` }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 800, fontSize: 104, color: C.white, background: C.red, padding: "4px 36px 0", borderRadius: 20, letterSpacing: 3 }}>
          {ep.seriesTitle}
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize: 64, color: C.ink, opacity: title }}>{ep.videoTitle}</div>
      {/* recap row (wraps on a phone-width screen) */}
      <div style={{ position: "absolute", left: 50, right: 50, top: 900, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", rowGap: 22, columnGap: 10 }}>
        {recap.map((r, i) => {
          const a = backOut(prog(t, s.recap + i * 0.16, s.recap + i * 0.16 + 0.3), 2);
          return (
            <React.Fragment key={r}>
              {i > 0 && <span style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 44, color: C.accent, opacity: a > 0 ? 1 : 0 }}>→</span>}
              <span style={{
                transform: `scale(${a})`, display: "inline-block", fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, color: C.white,
                background: i === recap.length - 1 ? C.teal : C.primary, padding: "10px 26px", borderRadius: 999,
              }}>{r}</span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 1170, textAlign: "center", opacity: cta, transform: `translateY(${(1 - cta) * 30}px)` }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}><Magnifier size={96} rot={-20} /></div>
        <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 56, lineHeight: 1.3, color: C.ink }}>{ep.endCard.cta}</div>
      </div>
      {ep.divisionLogo && has(ep.divisionLogo) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: SIZE.H - SIZE.safeBottom - SIZE.footerStrip - 150, display: "flex", justifyContent: "center", opacity: cta }}>
          <Img src={staticFile(ep.divisionLogo)} style={{ width: 400 }} />
        </div>
      )}
    </div>
  );
};
