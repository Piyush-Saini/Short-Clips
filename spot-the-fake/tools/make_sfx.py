"""Synthesize the series' sound effects into public/sfx/ (44.1 kHz mono WAV, deterministic).
Replace any file with your own recording of the same name; nothing else needs to change.
    python3 tools/make_sfx.py
"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public" / "sfx"
rng = np.random.default_rng(7)


def t(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, a=0.002, d=0.1):
    x = np.arange(n) / SR
    return np.minimum(1, x / max(a, 1e-4)) * np.exp(-x / d)


def lp(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


def hp(x, k):
    return x - lp(x, k)


def click(dur=0.03, tone=3000, d=0.008):
    n = int(dur * SR)
    return hp(rng.standard_normal(n), 6) * env(n, 0.0005, d) * 0.6 + np.sin(2 * np.pi * tone * t(dur)) * env(n, 0.0005, d * 0.6) * 0.3


def place(total, parts):
    out = np.zeros(int(total * SR))
    for at, s in parts:
        i = int(at * SR)
        out[i:i + len(s)] += s[: max(0, len(out) - i)]
    return out


def save(name, x, peak=0.89):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    fade = min(len(x), 400)
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    print("wrote", name, f"{len(x) / SR:.2f}s")


OUT.mkdir(parents=True, exist_ok=True)

# keyboard typing: 1.2 s of uneven key clicks
times = np.cumsum(rng.uniform(0.045, 0.11, 18)); times = times[times < 1.15]
save("keyboard-typing.wav", place(1.25, [(a, click(0.04, rng.uniform(2200, 4200), rng.uniform(0.006, 0.012)) * rng.uniform(0.6, 1)) for a in times]))
# enter slam: a heavy key + desk thump
x = t(0.5); thump = np.sin(2 * np.pi * (90 * np.exp(-x * 8) + 45) * x) * env(len(x), 0.001, 0.12)
save("enter-slam.wav", place(0.5, [(0, click(0.06, 1800, 0.02) * 1.5), (0.004, thump)]))
# whoosh: band-passed noise sweeping up and away
x = t(0.7); n = rng.standard_normal(len(x)); s = np.zeros_like(n)
for i, k in enumerate(np.linspace(40, 6, 14)):
    a, b = int(i * len(n) / 14), int((i + 1) * len(n) / 14); s[a:b] = hp(lp(n, int(k)), int(k) * 3)[a:b]
save("whoosh.wav", s * np.sin(np.pi * x / 0.7) ** 2)
# notification ping: two soft sine bells
def bell(f, d=0.35, dur=0.6):
    x = t(dur); return (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(2 * np.pi * f * 2.01 * x)) * env(len(x), 0.002, d)
save("notification-ping.wav", place(0.7, [(0, bell(1318)), (0.09, bell(1760) * 0.8)]))
# heartbeat: one lub-dub
def beat(f, d):
    x = t(0.25); return np.sin(2 * np.pi * f * x * (1 - 0.3 * x / 0.25)) * env(len(x), 0.004, d)
save("heartbeat.wav", place(0.6, [(0, beat(55, 0.06)), (0.17, beat(48, 0.05) * 0.75)]))
# freeze hit: a low boom + a glassy shimmer
x = t(1.2); boom = np.sin(2 * np.pi * (70 * np.exp(-x * 3) + 38) * x) * env(len(x), 0.002, 0.35)
shim = sum(np.sin(2 * np.pi * f * x) for f in (2093, 2637, 3136)) * env(len(x), 0.01, 0.4) * 0.15
save("freeze-hit.wav", boom + shim + hp(rng.standard_normal(len(x)), 4) * env(len(x), 0.001, 0.03) * 0.6)
# glitch: stuttering digital chirps and noise bursts
parts = []
for i in range(10):
    d = rng.uniform(0.02, 0.06); x = t(d); f = rng.uniform(300, 3000)
    parts.append((i * 0.045, np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + rng.standard_normal(len(x)) * 0.3))
save("glitch.wav", place(0.55, parts), 0.7)
# VHS rewind: tape whine sweeping up over a noise bed with motor flutter
x = t(1.6); f = 300 + 1700 * (x / 1.6) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
save("vhs-rewind.wav", (np.sin(ph) * 0.4 + lp(rng.standard_normal(len(x)), 3) * 0.35) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * x)) * np.minimum(1, x * 8), 0.7)
# pop
x = t(0.18); save("pop.wav", np.sin(2 * np.pi * (600 + 900 * np.exp(-x * 40)) * x) * env(len(x), 0.001, 0.04))
# success chime: rising major arpeggio
save("success-chime.wav", place(1.1, [(i * 0.09, bell(f, 0.4, 0.8)) for i, f in enumerate((1047, 1319, 1568, 2093))]))
# error buzzer: two harsh square-ish buzzes
def buzz(dur):
    x = t(dur); return np.tanh(3 * np.sin(2 * np.pi * 140 * x)) * np.minimum(1, x * 200) * np.minimum(1, (dur - x) * 200)
save("error-buzzer.wav", place(0.7, [(0, buzz(0.25)), (0.33, buzz(0.3))]), 0.6)
# chips crunch: dense brittle crackle
parts = [(rng.uniform(0, 0.4), click(0.02, rng.uniform(1500, 5000), rng.uniform(0.002, 0.006)) * rng.uniform(0.3, 1)) for _ in range(60)]
save("chips-crunch.wav", place(0.5, parts) * np.exp(-t(0.5) * 3))
