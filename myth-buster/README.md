# Myth Buster — MR training series (Remotion)

Vertical (1080x1920, 30 fps) training reels for Mankind MRs, made for WhatsApp. Each video busts **one doctor objection with evidence**.
Video 1, "Manufacturer Ka Myth": `out/myth-buster-manufacturer.mp4` (82.1 s = 80.0 s voice-over + 2 s end-card hold).

## Render

```bash
npm install
npm run render        # -> out/myth-buster-manufacturer.mp4
npm run render:test   # Scenes 1–4 only -> out/test-myth-buster.mp4
npm run studio        # live preview
node tools/stills.mjs 3,12.5,40      # preview PNGs at those seconds -> out/stills/
```
If you're behind a TLS-intercepting proxy (as in the Claude Code cloud sandbox), use a full Chromium that trusts the system
certificates so that Google Fonts can load: `REMOTION_CHROME=/path/to/chrome npm run render`.

## Layout

| Path | What |
|---|---|
| `src/episodes/manufacturer-myth.json` | **all content**: titles, names, every bubble/thought line per scene, step labels, products, competitor, myth text, closing lines, stat, CTA, footer |
| `src/timings.ts` | every scene start/end and beat, in seconds, anchored to the moment the narrator says it (grid = the 80.04 s voice-over); scaled if the audio length changes |
| `src/theme.ts` | colours, fonts, sizes, easing helpers. `src/brand.json` = logo colours (from `tools/sample_logo_colors.py`) |
| `src/characters/` | `rig.tsx` (shared body: IK arms, blink, lip-sync) + `Characters.tsx` (Rahul, Suresh, Doctor, Receptionist, extra MRs) |
| `src/components/` | TitleCard, NameTag, StepLabel, SpeechBubble/BubbleStack, ThoughtBubble, ClueBoard, EvidenceTag, ClockTimelapse, PackCard/Badge, PreservativeMeter, MythBubble, ShowcaseBox, Magnifier, RxPad, StatCounter, MythPopRow, EndCard, Footer |
| `src/scenes/` | `Sets.tsx` (backgrounds) + `Scenes.tsx` (Hook, Street, Chemist, Waiting, Reception, Cabin, Proof, Prescription, Closing, EndCard) |
| `src/sfx.ts` | sound-effect cue sheet (files go in `public/sfx/`) |
| `src/assets.ts` | optional assets; the ones that are missing get skipped, and the drawn placeholder or silence is used instead |

### Optional assets (drop in, same name, no code change)
- `public/brand/logo.png` (run `python3 tools/sample_logo_colors.py` after changing it), `public/brand/division-logo.png`
- `public/packs/<name>.png`: pack **fronts** only (otherwise a flat carton gets drawn)
- `public/characters/<rahul|suresh|doctor|receptionist>/<expression>.png`: a full-body cut-out, with the head centre 12% from the top
- `public/music/detective-light.mp3` (volume 0.08, fades in and out)
- `public/sfx/*.mp3`: see `SFX_FILES` in `src/sfx.ts`

## Making the next Myth Buster video

1. **Audio:** put the new voice-over in `public/audio/`, e.g. `public/audio/myth-buster-generic.mp3`. Its length is measured automatically.
2. **Content:** copy `src/episodes/manufacturer-myth.json` to e.g. `src/episodes/generic-myth.json`, and change:
   - `id`, `compositionId` (e.g. `"MythBusterGeneric"`), `videoTitle`, `audio`
   - the lines in `chemist`, `waiting`, `pitch`, `objection` (+ `myth`, the bubble text), `turn`, `proof`, `prescription`
   - `products` (name, claims → badges, front image, band colour), `competitor` (company, brands)
   - `closing` (texts, highlighted words, stat), `endCard.cta`
3. **Timing:** the voice-over is narration, so anchor each scene and bubble to the moment the narrator says it: get word
   timestamps (any Whisper transcription works), then write them into `src/timings.ts` and set `DESIGN_AUDIO` to the
   voice-over length. Keep one start time per line (`s3.lines`, `s6.lines` …). Text types at 15 chars/s. A line too long
   for its slot pops in whole and stays on screen rather than racing (`SIZE.typeCps` / `SIZE.maxTypeCps` in `theme.ts`).
   For a different timing per video, copy `DESIGN` into a second object and pick it by episode id in `makeTimings`.
4. **Register it:** in `src/Root.tsx`, add `import genericMyth from "./episodes/generic-myth.json";` and add it to `EPISODES`.
   This creates the compositions `MythBusterGeneric` and `MythBusterGenericTest`.
5. **Render:** `npx remotion render src/index.ts MythBusterGeneric out/myth-buster-generic.mp4`

All the scenes and components are reused as they are. Rules for every episode: the proof is never shown to the viewer
(only the doctor's reaction); no pack backs, no "Manufactured by" text and no episode numbers. Competitor names appear only as plain text.

## OJONETA — Success Ka Formula (second video, same project)

```bash
npm run render:ojoneta-test   # S1–S4 -> out/test-ojoneta.mp4
npm run render:ojoneta        # full  -> out/ojoneta-success-formula.mp4
```

| What | Where |
|---|---|
| On-screen text, chapters, product, steps, end card | `src/episodes/ojoneta-success-formula.json` |
| Scene and beat times (absolute seconds, anchored to the voice-over) | `src/timings-ojoneta.ts` |
| Scenes / sets / characters (Vivek, Manager, Glaucoma doctor) / components | `src/ojoneta/` |
| Voice-over | `public/audio/ojoneta-success-formula.mp3` |

The voice-over is narration and doesn't read the bubble lines aloud, so the beats are timed to what the narrator is
saying, not scaled from a uniform grid. If you record a new take, re-time the beats in `timings-ojoneta.ts`
and set `OJ_DESIGN_AUDIO` to the new length. Small length changes are scaled automatically.

Optional assets (they're used when present, and the built-in drawing is used when not): `public/packs/ojoneta.png`,
`public/music/warm-mentor.mp3` (volume 0.07), `public/characters/<vivek|manager|glaucoma-doctor>/<expression>.png` (expressions listed in `src/assets.ts`), and these SFX in
`public/sfx/` (all `.mp3`): sad-trombone-soft, cafe-ambience, tick, slide-merge, bar-grow, alert-soft, ice-chime,
fridge-close, trophy, lightbulb-pop (plus the shared stamp, whoosh, pop-small, typewriter-soft, ding).
