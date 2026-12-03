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

---

## Episode 2 — "Bunty Gate ke Bahar" (composition `BuntyEp2GateKeBahar`)

Output: `out/bunty-ep2-gate-ke-bahar.mp4` (1080x1920, 30 fps, 63.3 s — the length of `public/bunty-ep2.mp3`).
The first cut is kept as `out/bunty-ep2-gate-ke-bahar-v1.mp4` for comparison.

**v2 (current):** timed to the voice-over itself — speech chunks measured with silence detection and English anchor
words ("teams", "microsoft", "access denied", "info sec"…) located with an offline keyword spotter (pocketsphinx), so
every line starts on the chunk that says it. Staged as one shot per beat with a moving camera, big characters, and at
most one line of text on screen: speech bubbles for characters, a fixed caption band below the faces for narration.

To re-anchor timings to a new read, list its speech chunks:
`ffmpeg -i public/bunty-ep2.mp3 -af silencedetect=noise=-32dB:d=0.3 -f null -` and move the values in `src/timings-ep2.ts`.

| Path | What |
|---|---|
| `src/timings-ep2.ts` | every Ep2 scene time on the 58 s design grid, scaled to the audio |
| `src/episodes/ep2.json` | all Ep2 content: hero (Neha), bubble lines, window labels, folders, leak counter, Teams/Copilot panel text, end card |
| `src/EpisodeTwo.tsx` | the nine scenes, the effect cues, the composition |
| `src/components/ep2kit.tsx` | BuildingExterior, BlockedScreen, FlyingFolder, FishingNet, LeakCounter, BrickSeal, WindowBlind, BuildingCutaway, FileTransfer, AppPanel, ShieldDome, AccessDenied |

```bash
npm run render:ep2
```

Outside tools are only plain grey rounded squares with the generic labels from `windows` in the JSON. The MS Teams and
Microsoft Copilot panels use plain generic icons; drop approved images at `public/assets/teams.png` and
`public/assets/copilot.png` and they are used automatically on the next render.

## Making Episode 3 on the Episode 2 template

1. Put the voice-over at `public/bunty-ep3.mp3`.
2. Copy `src/episodes/ep2.json` to `src/episodes/ep3.json` and change: `id`, `title`, `audio`; `hero` (name + look);
   every entry in `lines`; `blockedScreen`; `windows` (three generic labels); `folders` (four labels); `leakCounter`
   (`label` and the three `values`); `teams` and `copilot` (panel texts, file name, prompt, summary bullets, labels);
   `accessDenied`; `endCard` (`lines`, `email`, `teaser`).
3. Register it in `src/Root.tsx`: copy the `BuntyEp2GateKeBahar` `<Composition>` block, give it a new `id`
   (e.g. `BuntyEp3…`) and `import ep3 from "./episodes/ep3.json"` as its `episode`.
4. If the story beats differ, copy `src/timings-ep2.ts` to `src/timings-ep3.ts` and retime; a different story
   structure gets its own `EpisodeThree.tsx` built from the same kit (characters, sets, `ui.tsx`, `ep2kit.tsx`).
5. Render: `npx remotion render src/index.ts <new id> out/bunty-ep3.mp4`
