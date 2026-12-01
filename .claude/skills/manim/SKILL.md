---
name: manim
description: Create programmatic math and explainer animations with ManimGL (3Blue1Brown's manim, github.com/3b1b/manim) and render them to MP4/GIF, including vertical 9:16 short clips. Use when the user asks for a manim / 3Blue1Brown-style animation, an animated equation, graph, geometry, vector or data explainer, a "math animation", or a code-drawn educational clip for Reels / Shorts / TikTok.
metadata:
  upstream: https://github.com/3b1b/manim
  package: manimgl
  license: MIT (see references/LICENSE.md)
---

# manim (ManimGL)

ManimGL is the animation engine 3Blue1Brown uses. A video is a Python `Scene` subclass whose
`construct()` adds mobjects and plays animations. This is **ManimGL** (`from manimlib import *`,
CLI `manimgl`), not the community fork (`from manim import *`, CLI `manim`) — the APIs differ, so
never mix them.

## 1. Setup (check first)

```bash
python3 -c "import manimlib, av" && manimgl --version
```

If that fails, run `sh "<skill base directory>/scripts/setup.sh"` (installs pango/cairo, OpenGL,
Xvfb, ffmpeg and `manimgl` + `av`). `Tex` / `TexText` additionally need a LaTeX install
(`texlive-latex-extra`, `texlive-fonts-extra`, `dvisvgm`); ask before installing it — it is large.
Without LaTeX, use `Text` / `MarkupText`, which need only pango.

## 2. Workflow

1. **Brief.** Pin down topic, length, aspect ratio (default for this repo: vertical 1080x1920 at
   30 fps for short clips), color theme, and whether there is a voice-over to sync to.
2. **Storyboard.** List beats (one line each: what's on screen, which animation, seconds). Keep
   each beat 2–6 s; a short clip is usually 15–60 s total.
3. **Write the scene** in `clips/<slug>/scene.py` (one `Scene` class per beat-group, or one class
   for the whole clip). Start from patterns in `references/example_scenes.py`.
4. **Draft render** at low quality, then a still of the last frame to check layout:
   ```bash
   xvfb-run -a manimgl scene.py MyScene -w -l          # 480p draft
   xvfb-run -a manimgl scene.py MyScene -s -w          # last frame as PNG
   ```
   Look at the output (read the PNG) before rendering the final.
5. **Final render:**
   ```bash
   xvfb-run -a manimgl scene.py MyScene -w -r 1080x1920 --fps 30   # vertical short
   xvfb-run -a manimgl scene.py MyScene -w --hd                    # 1920x1080
   ```
   Output lands in `./videos/<SceneName>.mp4` (override with `--video_dir`). Use `-t` for
   transparent background, `-i` for GIF, `-a` to render every scene in the file,
   `-n 5` to start at animation #5.
6. **Audio / captions** (optional): mux a voice-over or music with ffmpeg, e.g.
   `ffmpeg -i videos/MyScene.mp4 -i vo.mp3 -c:v copy -c:a aac -shortest final.mp4`.
   Time `self.wait()` calls to the narration.

`xvfb-run -a` is only needed on headless machines (no display); on a desktop drop it.

## 3. Core API cheatsheet (ManimGL)

```python
from manimlib import *

class Explainer(Scene):
    def construct(self):
        title = Text("Compound interest", font_size=72).to_edge(UP)
        axes = Axes(x_range=[0, 10, 1], y_range=[0, 30, 5], height=6, width=6)
        graph = axes.get_graph(lambda x: 10 * 1.1 ** x, color=YELLOW)
        label = axes.get_graph_label(graph, Text("10·1.1ˣ", font_size=36))

        self.play(Write(title))
        self.play(ShowCreation(axes), run_time=1.5)
        self.play(ShowCreation(graph), FadeIn(label, shift=UP))
        dot = Dot(color=RED).move_to(axes.i2gp(0, graph))
        t = ValueTracker(0)
        dot.add_updater(lambda d: d.move_to(axes.i2gp(t.get_value(), graph)))
        self.add(dot)
        self.play(t.animate.set_value(10), run_time=3, rate_func=linear)
        self.wait()
```

- Creation: `ShowCreation`, `Write`, `FadeIn`, `FadeOut`, `GrowFromCenter`, `DrawBorderThenFill`.
- Transforms: `Transform`, `ReplacementTransform`, `TransformMatchingTex`,
  `TransformMatchingStrings`, `mob.animate.shift(...)/scale(...)/set_color(...)`.
- Emphasis: `Indicate`, `Flash`, `FlashAround`, `ShowPassingFlash`, `Circumscribe`-style via
  `SurroundingRectangle`.
- Layout: `.to_edge(UP)`, `.to_corner(UL)`, `.next_to(m, DOWN, buff=0.3)`,
  `VGroup(...).arrange(DOWN, buff=0.5)`, `.move_to(ORIGIN)`.
- Live values: `ValueTracker`, `DecimalNumber`, `always_redraw(lambda: ...)`, `add_updater`.
- 3D: `ThreeDScene`-style via `self.frame.reorient(...)` / `self.frame.animate`, `Surface`,
  `Sphere`, `Torus`.
- Camera: `self.frame.animate.scale(0.5).move_to(mob)` for zooms and pans.

## 4. Vertical (9:16) layout tips

With `-r 1080x1920` the frame is tall and narrow: keep text ≤ ~14 characters per line at
`font_size` 48–72, stack elements with `VGroup(...).arrange(DOWN)`, and keep important content
inside the middle ~80% so platform UI (captions, buttons) doesn't cover it. Check with `-s` stills.

## 5. Gotchas

- `ModuleNotFoundError: av` → `pip install av`.
- `pangocairo >= 1.30.0 is required` → install `libpango1.0-dev libcairo2-dev pkg-config`.
- GL / "no display" errors on a server → prefix with `xvfb-run -a`.
- `Tex` fails with latex not found → use `Text`, or install LaTeX (ask first).
- Clear stale cached text/tex with `manimgl --clear-cache`.

## Reference

- `references/example_scenes.py` — upstream example scenes (OpeningManimExample, AnimatingMethods,
  TextExample, TexTransformExample, UpdatersExample, CoordinateSystemExample, GraphExample,
  SurfaceExample, ...). Read the relevant one before writing similar code.
- Upstream docs: https://3b1b.github.io/manim/
