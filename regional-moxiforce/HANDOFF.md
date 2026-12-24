# Handoff: regional-language versions of the "Roots: same training" Moxiforce reel

This note is for a fresh Claude Code session. Everything it needs is in this folder.

## The task
Make 5 regional-language versions of the Hindi training reel `source/roots-same-training.mp4`:
**Tamil, Telugu, Malayalam, Kannada, Bengali** (Marathi was dropped).

- Translate **both** the voice-over (VO) and **all on-screen text** into each language.
- Keep some words in **English in both VO and visuals**:
  - Brand and molecule names: Moxiforce-CV, Roots Mankind, and similar.
  - Scientific terms: dental infection, infection, dose, mg, tablet, capsule, bacteria, Rx, antibiotic, and similar.
  - Common MR/clinic words: Doctor, Sir, clinic, visit, sample, chemist, confidence, brand, training, opportunity, and similar.
  - Mark kept-English words in the scripts (e.g. in **bold** or `[EN]`) so the user can adjust them.
- **Agreed VO workflow:**
  1. Claude writes the 5 translated VO scripts, plus the on-screen text for each.
  2. The user has them checked by native speakers.
  3. The user generates the 5 VOs in their own voice tool and uploads them.
  4. Claude re-times each video to its own VO and renders 5 separate MP4s.
- Keep the look identical to the original: same scenes, characters, layout and branding.

## The source video
`source/roots-same-training.mp4` is the user's upload: 1080x1920, 30 fps, 77.57 s, Hindi VO, Roots Mankind branding.

The story, from a quick frame sheet:
- "Roots Mankind, Training Centre, Delhi": two MRs, **Aman** and **Ravi**, complete the same Delhi training. "Delhi training complete." "Same bag."
- Teal card: "Aaiye dekhte hain… Aman aur Ravi ki pehli visits".
- Split screen at Dr. Verma's Dental Clinic: VISIT 3 for both, with a stamp "DOOSRA BRAND LIKHTA HOON" and a confidence meter under each MR.
- Aman thinks "Shayad main is kaam ke liye nahi bana…" while Ravi says "Tha…". Their confidence meters diverge.
- Doctor and patient. Bubble: "Is patient ka infection badh raha". An "OPPORTUNITY" tag appears. Aman is greyed out while Ravi takes the chance.
- Ravi: "Sir, dental infection ke liye Moxiforce-CV. Micr…". The doctor replies "Yehi likhte hain." with a "LIKH DIYA" stamp.
- Bench scene, Ravi to Aman: "Mujhe bhi 6 baar mana kiya tha… par maine apna confidence kabhi down nahi hone diya."
- Teal card: "Shuruaat mein mana hona normal hai. Haar maan lena nahi."
- End card: Roots Mankind tooth logo. "Rooted in Science. Dedicated to Dentistry." Footer "For internal training only".

**Get the exact Hindi VO and every on-screen line from the video itself:** transcribe it and step through frames. A 1-frame-per-6-s sheet isn't enough.

### Source project
There is **no source project in this repo for this video**: no "Aman" or "Moxiforce" code anywhere. It must be rebuilt.

Closest existing code, same Roots Mankind visual style, worth reusing:
- `reel/` uses the anidoodle canvas engine.
  - `src/canvas-core/sevenVisits.ts` and `sevenKit.ts`: the Dentaforce-DT "seven visits" reel, with Dr. Verma's clinic look, MRs and bubbles.
  - `src/canvas-core/roots.ts`, `rootsKit.ts` and `rootsPacks.ts`: the Thermokind "Wrong vs Right" split-screen.
  - The VO is baked by `tools/prepare.mjs` into `*Voice.ts`.
  - Render with `node tools/render.mjs <film> --out out/<name>.mp4 --poster-frame N`.
  - Text is drawn with `ctx.fillText`. Fonts are in `reel/assets/fonts` and are registered via `registerFont()` in rootsKit.
- The anidoodle skill docs are under `.claude/skills/anidoodle/`.
- Alternatively, rebuild it in Remotion like `myth-buster/`. Either way, keep all text data-driven (one JSON/TS string table per language) so all 5 languages share one film.

Regional text needs fonts: **Noto Sans Tamil, Telugu, Malayalam, Kannada and Bengali**, bold weights. Get them from Google Fonts' GitHub (`github.com/notofonts` or `google/fonts`), not fonts.googleapis.
- Check that the canvas or Chrome shapes conjuncts correctly. Render a test still per script and look at it.
- Expect longer strings, especially Tamil and Malayalam, so bubbles must wrap or shrink.

## Tools
- **Transcription:** faster-whisper with word timestamps; the script is `tools-transcribe.py`.
  - Usage: `python3 -I tools-transcribe.py <model_dir> <audio> <lang: hi|ta|te|ml|kn|bn> <out.json>`.
  - Install with `pip install faster-whisper`.
  - Hugging Face is blocked, so get the model from npm, where it's split into 4 parts: download the `@skillninja/shortmovie-telop-model-p0`..`p3` tarballs (v1.0.0) from registry.npmjs.org, untar them, then `cat x0/package/model.bin.part0 x1/... x2/... x3/... > model/model.bin`, and copy `config.json`, `preprocessor_config.json`, `tokenizer.json` and `vocabulary.json` into `model/`. Check every untarred package for these files.
  - Cut segments with `ffmpeg -i in -ss A -t D` (put `-ss` after `-i`) to re-transcribe gaps.
- **Timing:** VOs are narration. Anchor each scene beat to word timestamps in that language's VO. Bubbles type at about 15 chars/s; if a line would need more than 22 cps, pop it in whole.
- **Rendering in this container:** Chromium is at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`. For Remotion, pass `--browser-executable`; the headless shell breaks fonts.
- **Music:** if the original has a music bed, keep the same feel. The anidoodle music engine is in `reel/`: run `node tools/music.mjs craft|check|render <file.ts#export> --fit --seconds N`.

## Standing rules (Mankind training reels)
- Footer "For internal training only".
- No ₹ figures, no manufacturer name, no pack backs, no competitor logos (text only).
- Safe zones: 140 px at the top, 180 px at the bottom.
- Text never covers a face. At most 2 bubbles on screen at a time.

## Git
- Work and push on branch `claude/wonderful-ptolemy-1nz98n` (repo piyush-saini/short-clips). Don't open a PR unless asked.
- No model names in commits or files.

## Status at handoff
- Done: the source video and this note are saved; the video has been identified (details above).
- Done: Hindi transcribed; 5 VO scripts + on-screen text written in SCRIPTS.md (awaiting native review + user VOs).
- Do **not** build the videos until the user sends the 5 VOs. In the meantime, the rebuilt Hindi base film and the font checks can be prepared.

## Build status (Tamil done, awaiting approval)
- Composition `RootsSameTrainingTamil` in `myth-buster/` (`src/regional/RootsRegional.tsx`, strings in `src/regional/strings.ts`,
  anchors in `src/regional/lang/anchors-ta.json`). The base picture is the Hindi film re-timed per frame by
  `python3 tools/regional-retime.py ta` (writes `public/regional/base-ta.mp4`, git-ignored, regenerate before rendering).
- Overlays re-draw every Hindi line in the regional language at the original position/timing (times in the Hindi clock).
- Audio: `public/regional/vo-<lang>.mp3` (all 5 approved VOs are stored), music `music-<lang>.mp3` from
  `music/roots-same-training-theme.ts` (render with --fit to the film length), synthesized SFX in `public/regional/sfx/`.
- Final: `out/roots-same-training-tamil.mp4`, loudness-normalised to -16 LUFS after render
  (`ffmpeg -i in -c:v copy -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 192k out`).
- For another language: transcribe its VO (tools-transcribe chunked), write anchors-<lang>.json (Hindi sentence starts →
  that VO's sentence starts, length = VO end + ~1 s), add strings + sizes, retime, render music, add to REGIONAL in Root.tsx.
