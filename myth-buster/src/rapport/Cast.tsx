import React from "react";
import { AbsoluteFill } from "remotion";
import { Person, MR1, MR2, DOC1, DOC2 } from "./people";
import { useG } from "./kit";
export const Cast: React.FC = () => {
  const t = useG();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#e9e4dc,#cfc7bb)" }}>
      <svg width={1080} height={1920}>
        <Person look={MR1} pose={{ t, smile: 0.2 }} x={270} y={900} s={0.82} />
        <Person look={MR2} pose={{ t, smile: 0.7, mouth: 0.6, armR: [30, 70] }} x={800} y={900} s={0.82} />
        <Person look={DOC1} pose={{ t, smile: 0, tilt: -4, lookY: 1 }} x={270} y={1840} s={0.82} />
        <Person look={DOC2} pose={{ t, smile: 0.8, rim: 1, walk: 1.2 }} x={800} y={1840} s={0.82} />
      </svg>
    </AbsoluteFill>
  );
};
