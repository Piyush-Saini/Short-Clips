# Installed skills

| Skill | Upstream | What it does | Needs |
|---|---|---|---|
| `anidoodle` | [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle) | Code-drawn stills, films, 3D motion graphics and explainers in 32 styles, with score, narration, subtitles | Node, ffmpeg, headless Chromium |
| `manim` | [3b1b/manim](https://github.com/3b1b/manim) | ManimGL math/explainer animations (written for this repo; upstream ships no skill) | Python, pango/cairo, OpenGL (+Xvfb headless), ffmpeg — `manim/scripts/setup.sh` |
| `brag` | [latent-spaces/brag](https://github.com/latent-spaces/brag) | Turns a project/website into a launch video via Hyperframes (bundles `brag-slim` as `slim.md`) | Node (`npx hyperframes`), ffmpeg |
| `huashu-art-motion` | [alchaincyf/huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion) | Art & explainer animation: 36 styles, 9 explainer grammars, deliver gate (Chinese-language skill) | Node, Python, ffmpeg |
| `lemo-opuscar` | [lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Directs short films in code in a named style; `scripts/setup.sh` fetches the style library to `~/lemo-opuscar` on first use | Node, Python, ffmpeg, git |
| `vox-director` | [Alisa0808/vox-director](https://github.com/Alisa0808/vox-director) | Topic → Vox-style paper-collage explainer/ad, end to end | `ATLASCLOUD_API_KEY`, ffmpeg |
| `voicestudio` | [debpalash/VoiceStudio](https://github.com/debpalash/VoiceStudio) | Local TTS, voice cloning/design, transcription and dubbing through VoiceStudio's REST API (`localhost:3900`) or MCP server (`/mcp/`) | The VoiceStudio desktop app running on the same machine (copied 2026-12-16, commit a9855fc) |

Copied from each upstream's default branch on 2026-12-01 (README demo media left out). Each folder keeps its upstream LICENSE.
To update one, re-clone the upstream and copy its skill folder over the existing one.
