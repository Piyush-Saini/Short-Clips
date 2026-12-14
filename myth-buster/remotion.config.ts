import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4);
Config.setCodec("h264");
// In a sandbox that ships its own Chromium, point Remotion at it:  REMOTION_CHROME=/path/to/chrome npm run render
if (process.env.REMOTION_CHROME) Config.setBrowserExecutable(process.env.REMOTION_CHROME);
