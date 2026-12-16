// EndCard: logo, series title, 5-step recap row, CTA. (The persistent Footer sits on top.)
import React from "react";
import { Img, staticFile } from "remotion";
import { useEpisode } from "../context";
import { C, FONT, SIZE, W, backOut, easeOut, prog } from "../theme";
import { Magnifier } from "./Labels";

export type EndCardProps = {
  t: number; start: number; logoAt: number; titleAt: number; recapAt: number; ctaAt: number;
  title: string; subtitle: string; chips: string[]; cta: string; arrows?: boolean; logo: string; divisionLogo?: string;
  /** shift logo + title + subtitle + chips down (px), e.g. to centre the block when there is no CTA */
  dy?: number;
};

/** Generic end card: logo, red title stamp, subtitle, chip row (with or without arrows), CTA line. */
export const EndCardBase: React.FC<EndCardProps> = ({ t, start, logoAt, titleAt, recapAt, ctaAt, title, subtitle, chips, cta, arrows = true, logo: logoPath, divisionLogo, dy = 0 }) => {
  const { has } = useEpisode();
  const fade = easeOut(prog(t, start, start + 0.35));
  const logo = backOut(prog(t, logoAt, logoAt + 0.45), 1.5);
  const titleK = backOut(prog(t, titleAt, titleAt + 0.35), 2);
  const ctaK = easeOut(prog(t, ctaAt, ctaAt + 0.5));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: fade, background: `linear-gradient(180deg, ${C.bg} 0%, #E3ECF7 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={980} cy={420} r={260} fill={C.accent} opacity={0.08} />
        <circle cx={80} cy={1500} r={300} fill={C.primary} opacity={0.06} />
      </svg>
      {has(logoPath) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 230 + dy, display: "flex", justifyContent: "center", transform: `scale(${logo})` }}>
          <Img src={staticFile(logoPath)} style={{ width: 470 }} />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: 590 + dy, textAlign: "center", transform: `scale(${titleK}) rotate(-3deg)` }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: FONT, fontWeight: 800, fontSize: 104, color: C.white, background: C.red, padding: "4px 36px 0", borderRadius: 20, letterSpacing: 3 }}>
          {title}
        </span>
      </div>
      {subtitle && <div style={{ position: "absolute", left: 0, right: 0, top: 760 + dy, textAlign: "center", fontFamily: FONT, fontWeight: W.heading, fontSize: 64, color: C.ink, opacity: titleK }}>{subtitle}</div>}
      <div style={{ position: "absolute", left: 50, right: 50, top: (subtitle ? 900 : 790) + dy, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", rowGap: 22, columnGap: 10 }}>
        {chips.map((r, i) => {
          const a = backOut(prog(t, recapAt + i * 0.16, recapAt + i * 0.16 + 0.3), 2);
          return (
            <React.Fragment key={r}>
              {i > 0 && arrows && <span style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 44, color: C.accent, opacity: a > 0 ? 1 : 0 }}>→</span>}
              <span style={{
                transform: `scale(${a})`, display: "inline-block", fontFamily: FONT, fontWeight: W.bubble, fontSize: 42, color: C.white,
                background: i === chips.length - 1 ? C.teal : C.primary, padding: "10px 26px", borderRadius: 999,
              }}>{r}</span>
            </React.Fragment>
          );
        })}
      </div>
      {cta && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1170, textAlign: "center", opacity: ctaK, transform: `translateY(${(1 - ctaK) * 30}px)` }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}><Magnifier size={96} rot={-20} /></div>
          <div style={{ fontFamily: FONT, fontWeight: W.heading, fontSize: 56, lineHeight: 1.3, color: C.ink }}>{cta}</div>
        </div>
      )}
      {divisionLogo && has(divisionLogo) && (
        <div style={{ position: "absolute", left: 0, right: 0, top: SIZE.H - SIZE.safeBottom - SIZE.footerStrip - 150, display: "flex", justifyContent: "center", opacity: Math.max(ctaK, cta ? 0 : titleK) }}>
          <Img src={staticFile(divisionLogo)} style={{ width: 400 }} />
        </div>
      )}
    </div>
  );
};

/** The Myth Buster end card (times from T.s12, text from the episode): logo, MYTH BUSTER title centred on screen, step recap. */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const { ep, T } = useEpisode();
  const s = T.s12;
  return (
    <EndCardBase t={t} start={s.start} logoAt={s.logo} titleAt={s.title} recapAt={s.recap} ctaAt={1e9} dy={300}
      title={ep.seriesTitle} subtitle={ep.videoTitle} chips={ep.endCard.recap} cta="" logo={ep.logo} />
  );
};
