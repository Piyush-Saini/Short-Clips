# Roots Mankind training reels

60 s vertical (1080x1920, 30 fps) split-screen reel, wrong vs right MR detailing, made with **anidoodle**
(code-drawn film engine). Final render: `out/roots-wrong-vs-right.mp4`.

| File | What |
|---|---|
| `src/timings.ts` | every scene time, in seconds (edit these) |
| `src/canvas-core/roots.ts` | the film: script text, scenes, sound-effect cues, audio mix |
| `src/canvas-core/rootsKit.ts` | characters, clinic, SplitScreen pieces, PatienceMeter, SpeechBubble, Tag, ToothAnimation, packs |
| `public/voiceover.wav` | the voice-over (baked into `src/canvas-core/rootsVoice.ts` by `tools/prepare.mjs`) |
| `public/thermokind-f.png`, `public/thermokind-advance.png` | optional pack images; placeholder tubes are drawn when missing |

Sound effects (pops, typing ticks, swishes, chimes) are synthesized in code by the engine, so `public/sfx/` is not needed.

## Re-render

```bash
npm install && npx playwright-core install chromium   # first time only
node tools/prepare.mjs                                 # after changing the voice-over or adding pack PNGs
node tools/render.mjs roots --out out/roots-wrong-vs-right.mp4 --poster-frame 930
node tools/gate.mjs roots                              # optional quality checks (needs out/roots.mp4 -> link or copy)
```
Preview single frames: `node tools/still.mjs roots --frame 900 --out out/check.png`.

---

## SevenVisits (film id `sevenVisits`)

70 s vertical reel (the 69.64 s voice-over + a short hold). Final render: `out/roots-seven-visits.mp4`.

| File | What |
|---|---|
| `src/timings-seven-visits.ts` | every scene time, in seconds |
| `src/canvas-core/sevenVisits.ts` | the film: script text, scenes, sound cues, audio mix |
| `src/canvas-core/sevenKit.ts` | VisitCounter, MoodMeter, Stamp, ChangeCard, Confetti, wide clinic, waiting room, receptionist, dosing chart, dissolve demo, Dentaforce-DT pack |
| `public/voiceover-seven-visits.wav` / `.mp3` | the voice-over (baked by `tools/prepare.mjs`) |
| `public/dentaforce-dt.png` | optional pack image; a placeholder carton is drawn when missing |

```bash
node tools/prepare.mjs
node tools/render.mjs sevenVisits --out out/roots-seven-visits.mp4 --poster-frame 1260
```
