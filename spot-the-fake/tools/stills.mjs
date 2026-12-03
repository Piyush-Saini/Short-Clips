// Render preview stills at given SECONDS:  node tools/stills.mjs ep1 2.5,8,13 [outDir]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [ep = "ep1", secs = "1", outDir = "out/stills"] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const id = ep.includes("-") || /^[A-Z]/.test(ep) ? ep : `SpotTheFake-${ep}`;   // "ep1" or a full composition id
const composition = await selectComposition({ serveUrl, id, browserExecutable });
for (const s of secs.split(",").map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.resolve(outDir, `${ep}-${String(s).replace(".", "_")}.png`);
  await renderStill({ serveUrl, composition, frame, output, browserExecutable, imageFormat: "png" });
  console.log(`${s}s (frame ${frame}) -> ${output}`);
}
console.log(`composition ${id}: ${composition.durationInFrames} frames`);
