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

# ======================= Episode 2 =======================
# click: a short mouse click
save("click.wav", place(0.15, [(0, click(0.02, 2600, 0.004)), (0.045, click(0.02, 2000, 0.004) * 0.6)]))
# error blip: two quick descending beeps
def beep(f, d):
    x = t(d); return np.sin(2 * np.pi * f * x) * np.minimum(1, x * 300) * np.minimum(1, (d - x) * 300)
save("error-blip.wav", place(0.35, [(0, beep(880, 0.1)), (0.13, beep(620, 0.14))]), 0.6)
# magical float: shimmering rising sparkles
x = t(1.4); sh = sum(np.sin(2 * np.pi * f * (1 + 0.25 * x) * x) * np.exp(-((x - i * 0.12) % 1.4) * 4) for i, f in enumerate((1568, 1976, 2349, 2637, 3136)))
save("magical-float.wav", sh * np.sin(np.pi * x / 1.4) * 0.4, 0.6)
# net swoosh: a soft airy sweep with a low cloth flap
x = t(0.6); n = hp(lp(rng.standard_normal(len(x)), 8), 30)
save("net-swoosh.wav", n * np.sin(np.pi * x / 0.6) ** 1.5 + np.sin(2 * np.pi * 110 * x) * env(len(x), 0.1, 0.1) * 0.3)
# counter tick: a dry mechanical tick
save("counter-tick.wav", place(0.12, [(0, click(0.03, 3800, 0.005))]))
# brick thud: low thump + gritty texture
x = t(0.45); save("brick-thud.wav", np.sin(2 * np.pi * (120 * np.exp(-x * 10) + 60) * x) * env(len(x), 0.001, 0.09) + lp(rng.standard_normal(len(x)), 4) * env(len(x), 0.001, 0.03) * 0.5)
# dust puff: a breathy noise puff
x = t(0.7); save("dust-puff.wav", lp(rng.standard_normal(len(x)), 12) * env(len(x), 0.03, 0.18), 0.6)
# wall bang: two heavy thumps
x = t(0.35); bang = np.sin(2 * np.pi * (80 * np.exp(-x * 9) + 40) * x) * env(len(x), 0.001, 0.12) + hp(rng.standard_normal(len(x)), 3) * env(len(x), 0.0005, 0.02) * 0.7
save("wall-bang.wav", place(0.9, [(0, bang), (0.42, bang * 0.85)]))
# tunnel hum: a warm pulsing drone (loopable 2 s)
x = t(2.0); save("tunnel-hum.wav", (np.sin(2 * np.pi * 110 * x) + 0.5 * np.sin(2 * np.pi * 165 * x) + 0.25 * np.sin(2 * np.pi * 220.5 * x)) * (0.7 + 0.3 * np.sin(2 * np.pi * 2 * x)) * np.minimum(1, x * 6) * np.minimum(1, (2 - x) * 6), 0.5)
# file swoosh: a bright quick swish
x = t(0.45); save("file-swoosh.wav", hp(rng.standard_normal(len(x)), 3) * np.sin(np.pi * x / 0.45) ** 2 * (0.4 + x / 0.45), 0.6)
# shield hum: a shimmering power-up hum
x = t(1.5); save("shield-hum.wav", (np.sin(2 * np.pi * 220 * x) + 0.6 * np.sin(2 * np.pi * 330 * x * (1 + 0.003 * np.sin(2 * np.pi * 5 * x))) + 0.3 * np.sin(2 * np.pi * 880 * x)) * np.minimum(1, x * 3) * np.minimum(1, (1.5 - x) * 4), 0.6)
# access denied buzz: a low harsh triple buzz
def buzz2(dur):
    x = t(dur); return np.tanh(4 * np.sin(2 * np.pi * 95 * x)) * np.minimum(1, x * 200) * np.minimum(1, (dur - x) * 200)
save("access-denied-buzz.wav", place(0.9, [(0, buzz2(0.2)), (0.28, buzz2(0.2)), (0.56, buzz2(0.3))]), 0.6)
# blind roll: a ratcheting roll-down
x = t(0.9); clicks = place(0.9, [(a, click(0.015, 1800, 0.003) * 0.6) for a in np.arange(0, 0.85, 0.035)])
save("blind-roll.wav", clicks + lp(rng.standard_normal(len(x)), 10) * 0.15)
# sad trombone: four falling notes, the last one wobbling
def tbone(f, d, wob=0.0):
    x = t(d); ph = 2 * np.pi * np.cumsum(f * (1 + wob * np.sin(2 * np.pi * 6 * x))) / SR
    return (np.tanh(2.2 * np.sin(ph)) * 0.8 + 0.2 * np.sin(2 * ph)) * np.minimum(1, x * 30) * np.minimum(1, (d - x) * 8)
save("sad-trombone.wav", place(2.4, [(0, tbone(311, 0.42)), (0.45, tbone(294, 0.42)), (0.9, tbone(277, 0.42)), (1.35, tbone(262, 1.0, 0.03))]), 0.7)
# logo sting: bright bell arpeggio over a soft low hit
x = t(1.6); low = np.sin(2 * np.pi * (90 * np.exp(-x * 4) + 55) * x) * env(len(x), 0.002, 0.3)
save("logo-sting.wav", place(1.6, [(0, low)] + [(0.05 + i * 0.08, bell(f, 0.5, 1.2)) for i, f in enumerate((784, 988, 1175, 1568))]))
