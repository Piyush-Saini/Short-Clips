# Spot the Fake — Mankind InfoSec awareness series (Remotion)

A reusable Remotion (React + TypeScript) series. Each episode = **one JSON file + one voice-over**.
Episode 1, "Bunty ka Monday": `out/spot-the-fake-ep1.mp4` (1080x1920, 30 fps, 81.6 s — the length of its voice-over).

## Layout

| Path | What |
|---|---|
| `src/timings.ts` | every scene time, on the brief's 55 s design grid; scaled at render time to the episode's audio length |
| `src/episodes/ep1.json` | all episode content: hero, time, emails, clues, Bunty's lines, captions, end card |
| `src/episodes/index.ts` | the list of episodes (one composition each: `SpotTheFake-<id>`) |
| `src/characters/Hero.tsx` | the hero, `expression` = sleepy · neutral · focused · smirk · horrified · satisfied; look from the JSON |
| `src/characters/Bunty.tsx` | Bunty, `expression` = smug · typing · excited · dancing · nervous · bitingNails · facepalm · furious · grumpy |
| `src/sets/Sets.tsx` | the OFFICE and the HACKER DEN, WallClock, the three monitors (BlockedScreen) |
| `src/components/ui.tsx` | SpeechBubble, SplitScreen, FlyingEmail, InboxPing, EmailCard, Cursor, ClueCircle, Magnifier, HoverReveal, Countdown, FreezeFrame, VHSRewind, PiP, ComposeBox, Toast, Watermark, Caption |
| `src/scenes/Scenes.tsx` | the ten scenes (incl. NightmareMontage, EndCard) |
| `src/sfx.ts` | the sound-effect cue sheet; files in `public/sfx/` |
| `tools/make_sfx.py` | synthesizes the 12 effects in `public/sfx/` (replace any file with your own, same name) |
| `tools/stills.mjs` | preview stills at chosen seconds |

## Render

```bash
npm install
npm run render:ep1          # -> out/spot-the-fake-ep1.mp4
npm run studio              # live preview
```
Behind a TLS-intercepting proxy (as in the Claude Code cloud sandbox), point Remotion at a Chromium that trusts the
system certificates so Google Fonts can load: add `--browser-executable=/path/to/chrome`.

## Making Episode 2

1. **Audio:** put the voice-over in `public/`, e.g. `public/bunty-ep2.mp3`. Its length is measured automatically and
   every timing in `src/timings.ts` is scaled to it.
2. **Content:** copy `src/episodes/ep1.json` to `src/episodes/ep2.json` and change:
   - `id` (`"ep2"`), `title`, `audio` (`"bunty-ep2.mp3"`), `time`
   - `hero.name` and `hero.look` (see below)
   - `lines.*` — the cold-open line, Bunty's lines, the countdown question, nightmare caption, rewind line
   - `emails[]` — the two emails; set `"fake": true` on the fake one (the clues are drawn on it)
   - `clues[]` — for each clue: `fields` to circle (`from`, `subject`, `greeting`, `body`, `button`, `signoff`),
     `match` (exact phrases inside them; empty = the whole field), `label`, optional `magnify` (a word for the zoom lens),
     optional `hover: true` (cursor rests on the button and reveals `hiddenLink`), Bunty's `bunty` line and `expression`
   - `nightmare.*` (fake login URL, folders, outbox recipient, phone caller), `report.to`, `endCard.*`
3. **Register it:** in `src/episodes/index.ts` add `import ep2 from "./ep2.json";` and append `ep2 as Episode` to `EPISODES`.
4. **Render:**
   ```bash
   npx remotion render src/index.ts SpotTheFake-ep2 out/spot-the-fake-ep2.mp4
   ```

### Swapping the hero

The hero is drawn entirely from `hero.look`. A female HR colleague, for example:

```json
"hero": {
  "name": "Priya",
  "look": { "gender": "female", "skin": "#B9825B", "hair": "#2B1B17", "outfit": "#E879A6", "outfitAccent": "#C2577F", "hairStyle": "bun", "glasses": true }
}
```
`gender`: `male` | `female` · `hairStyle`: `short` | `curly` | `bun` | `ponytail` | `long` · `glasses`: optional.
The countdown line mentions the hero by name, so update `lines.countdown` too.

### Re-timing

Edit `src/timings.ts` (seconds on the 55 s grid). Clue slots are `clueTimes` + `clueSeconds`; the nightmare's six cuts
split `montage` evenly. Preview a moment without a full render: `node tools/stills.mjs ep1 31,48.5`.
