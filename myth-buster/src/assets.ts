// Every optional asset the video can use. calculateMetadata checks which exist (HEAD request on the static server),
// so a missing file is skipped (drawn placeholder / silence) instead of failing the render.
import { staticFile } from "remotion";
import type { Episode } from "./episodes/types";
import { SFX_FILES } from "./sfx";

const CHARACTER_PNGS: Record<string, string[]> = {
  rahul: ["neutral", "smile", "namaste", "thinking", "surprised", "calm-confident", "proud"],
  suresh: ["namaste", "friendly", "explaining", "smiling"],
  doctor: ["neutral", "curious", "skeptical", "leaning-in", "surprised", "convinced-smile", "writing"],
  receptionist: ["friendly"],
};

export const optionalAssets = (ep: Episode) => [
  ep.logo,
  ...(ep.divisionLogo ? [ep.divisionLogo] : []),
  ep.music,
  ...SFX_FILES.map((f) => `sfx/${f}`),
  ...ep.products.map((p) => p.image),
  ...ep.competitor.brands.map((p) => p.image),
  ...Object.entries(CHARACTER_PNGS).flatMap(([name, exprs]) => exprs.map((e) => `characters/${name}/${e}.png`)),
];

export const checkAssets = async (paths: string[]) => {
  const results = await Promise.all(
    paths.map(async (p) => {
      try {
        const r = await fetch(staticFile(p), { method: "HEAD" });
        const type = r.headers.get("content-type") ?? "";
        return r.ok && !type.includes("text/html") ? p : null;
      } catch {
        return null;
      }
    }),
  );
  return results.filter((p): p is string => p !== null);
};

// ---------------------------------------------------------------- OJONETA
const OJ_PNGS: Record<string, string[]> = {
  vivek: ["frustrated", "sheepish", "listening", "confused", "hopeful", "amazed", "lightbulb-smile"],
  manager: ["concerned", "reassuring-smile", "explaining", "counting-on-fingers", "agreeing-nod", "confident"],
  "glaucoma-doctor": ["curious", "interested", "concerned", "impressed", "smiling"],
};
export const ojOptionalAssets = (ep: { logo: string; divisionLogo?: string; music: string; product: { image: string } }, sfx: readonly string[]) => [
  ep.logo, ...(ep.divisionLogo ? [ep.divisionLogo] : []), ep.music, ep.product.image,
  ...sfx.map((f) => `sfx/${f}`),
  ...Object.entries(OJ_PNGS).flatMap(([name, exprs]) => exprs.map((e) => `characters/${name}/${e}.png`)),
];
