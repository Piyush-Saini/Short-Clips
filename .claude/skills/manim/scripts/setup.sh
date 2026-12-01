#!/bin/sh
# Install ManimGL (3b1b/manim) and the system libraries it needs, then print the version.
#   sh setup.sh          install if missing
# Safe to re-run.
set -e
if python3 -c "import manimlib, av" 2>/dev/null; then
  manimgl --version 2>/dev/null | tail -1
  exit 0
fi

# System libraries: pango/cairo (for Text), OpenGL/EGL + Xvfb (headless rendering), ffmpeg (encoding).
if command -v apt-get >/dev/null 2>&1; then
  SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
  $SUDO apt-get update -qq
  $SUDO apt-get install -y -qq pkg-config libpango1.0-dev libcairo2-dev libgl1-mesa-dev libegl1 xvfb ffmpeg
elif command -v brew >/dev/null 2>&1; then
  brew install pkg-config pango cairo ffmpeg
fi

pip install "manimgl @ git+https://github.com/3b1b/manim.git" av
manimgl --version 2>/dev/null | tail -1
