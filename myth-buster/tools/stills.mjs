// Render preview stills at given SECONDS:  node tools/stills.mjs 2.5,8,13 [compositionId] [outDir]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [secs = "1", id = "MythBusterManufacturer", outDir = "out/stills"] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_CHROME || undefined;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id, browserExecutable });
console.log(`composition ${id}: ${composition.durationInFrames} frames (${(composition.durationInFrames / composition.fps).toFixed(2)} s)`);
console.log(`audio ${composition.props.audioSeconds} s; available assets: ${JSON.stringify(composition.props.available)}`);
for (const s of secs.split(",").map(Number)) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(s * composition.fps));
  const output = path.resolve(outDir, `${String(s).replace(".", "_")}.png`);
  await renderStill({ serveUrl, composition, frame, output, browserExecutable, imageFormat: "png", scale: 0.5 });
  console.log(`${s}s (frame ${frame}) -> ${output}`);
}
