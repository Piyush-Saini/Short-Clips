# Synthesizes the "Rapport Builds Recognition" sound effects and ambiences (numpy only, nothing sampled or licensed).
# Run: python3 tools/rapport-sfx.py  -> public/sfx/rapport/*.wav
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx", "rapport")
rng = np.random.default_rng(7)
def t(d): return np.arange(int(d * SR)) / SR
def save(name, x, peak=0.9):
    x = np.asarray(x, np.float64); m = np.max(np.abs(x)) or 1; x = x / m * peak
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def lp(x, a):  # one-pole low-pass, a in (0,1): smaller = darker
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def lpf(x, fc):
    a = 1 - np.exp(-2 * np.pi * fc / SR); return lp(x, a)
def hpf(x, fc): return x - lpf(x, fc)
def bpf(x, lo, hi): return lpf(hpf(x, lo), hi)
def noise(d): return rng.standard_normal(int(d * SR))
def env(n, a, r, hold=0.0):
    tt = np.arange(n) / SR; e = np.minimum(1, tt / max(a, 1e-4)); dec = np.exp(-np.maximum(0, tt - a - hold) / r); return e * dec
def place(buf, x, at):
    i = int(at * SR); j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i]; return buf
def reverb(x, decay=0.5, mix=0.3):
    ir = noise(decay * 1.5) * np.exp(-t(decay * 1.5) / (decay / 3)); ir = lpf(ir, 5000)
    wet = np.convolve(x, ir)[: len(x)]; wet /= (np.max(np.abs(wet)) or 1); return x * (1 - mix) + wet * mix * np.max(np.abs(x))

# distant fireworks: low thumps with crackle tails, 6 s
d = 6.0; b = np.zeros(int(d * SR))
for at in [0.15, 0.9, 1.6, 2.1, 3.0, 3.7, 4.6, 5.2]:
    n = int(1.4 * SR); th = lpf(noise(1.4), 180) * env(n, 0.005, 0.25) * 3
    cr = np.zeros(n)
    for _ in range(60):
        k = int(rng.uniform(0.25, 1.3) * SR); m = int(0.004 * SR)
        if k + m < n: cr[k:k + m] += hpf(noise(0.004), 2500) * rng.uniform(0.2, 0.6) * np.exp(-(k / SR - 0.25) / 0.6)
    place(b, reverb(th + cr * 0.5, 0.9, 0.45) * rng.uniform(0.5, 1), at)
save("fireworks-distant", b)

# morning birds, 8 s: FM chirps
d = 8.0; b = np.zeros(int(d * SR))
for _ in range(26):
    at = rng.uniform(0, d - 0.6); f0 = rng.uniform(2600, 4800); n_ch = rng.integers(2, 5)
    for c in range(n_ch):
        dur = rng.uniform(0.05, 0.12); tt = t(dur); f = f0 + 1400 * np.sin(np.pi * tt / dur) * rng.choice([-1, 1])
        ph = 2 * np.pi * np.cumsum(f) / SR; ch = np.sin(ph) * np.sin(np.pi * tt / dur) ** 2
        place(b, ch * rng.uniform(0.3, 1), at + c * rng.uniform(0.08, 0.14))
save("birds-morning", reverb(b, 0.8, 0.35), 0.7)

# light traffic bed, 10 s, plus a short swell
d = 10.0; x = lpf(noise(d), 500) * 0.6 + bpf(noise(d), 300, 1500) * 0.15
for at in [1.0, 4.5, 7.5]:
    n = int(3 * SR); car = bpf(noise(3), 120, 900) * np.sin(np.pi * np.arange(n) / n) ** 2 * 1.3; place(x, car, at)
save("traffic-light", x, 0.6)
n = int(1.6 * SR); sw = bpf(noise(1.6), 150, 1600) * np.sin(np.pi * np.arange(n) / n) ** 1.5
save("traffic-swell", sw, 0.8)

# footsteps on pavement, 8 steps
d = 4.0; b = np.zeros(int(d * SR))
for i in range(8):
    n = int(0.12 * SR); st = (bpf(noise(0.12), 120, 2200) * env(n, 0.002, 0.03) + lpf(noise(0.12), 140) * env(n, 0.002, 0.05) * 2)
    place(b, st * (0.8 if i % 2 else 1.0), 0.1 + i * 0.48)
save("footsteps", reverb(b, 0.4, 0.2), 0.8)

# AC hum room tone, 12 s (cool cabin)
d = 12.0; tt = t(d); x = lpf(noise(d), 260) * 0.8 + 0.12 * np.sin(2 * np.pi * 100 * tt) + 0.05 * np.sin(2 * np.pi * 200 * tt)
save("ac-hum", x, 0.6)
# warm room tone, 14 s (softer, airier)
x = lpf(noise(14), 900) * 0.4 + lpf(noise(14), 120) * 0.5
save("room-warm", x, 0.5)

# faint distant dental drill, 3 s
tt = t(3); f = 2900 + 120 * np.sin(2 * np.pi * 3 * tt); dr = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
e = np.clip(np.minimum(tt / 0.15, (3 - tt) / 0.3), 0, 1); save("drill-distant", lpf(dr * e, 3000), 0.5)

# pen scribble, 1.6 s
n = int(1.6 * SR); sc = bpf(noise(1.6), 1500, 6000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 6.5 * t(1.6)))) * env(n, 0.03, 1.0)
save("pen-scribble", sc, 0.6)

# glass card swipe: airy filtered whoosh with a glassy ping
n = int(0.45 * SR); tt = t(0.45); w = bpf(noise(0.45), 1200, 7000) * np.sin(np.pi * tt / 0.45) ** 2
ping = np.sin(2 * np.pi * 2350 * tt) * np.exp(-tt / 0.12) * 0.25
save("glass-swipe", w + ping, 0.7)

# stamp thud
n = int(0.5 * SR); tt = t(0.5); th = np.sin(2 * np.pi * (90 * np.exp(-tt * 8) + 45) * tt) * np.exp(-tt / 0.09) + bpf(noise(0.5), 400, 3000) * np.exp(-tt / 0.02) * 0.6
save("stamp-thud", th, 0.9)

# clock ticks: slow (1/s) then accelerating
def tick(): n = int(0.03 * SR); tt = t(0.03); return (np.sin(2 * np.pi * 3200 * tt) * 0.5 + bpf(noise(0.03), 2000, 8000)) * np.exp(-tt / 0.006)
b = np.zeros(int(4.0 * SR)); at = 0.05; gap = 0.5
while at < 3.9: place(b, tick() * (1 if int(at * 10) % 2 else 0.8), at); at += gap; gap = max(0.07, gap * 0.82)
save("clock-tick-speedup", b, 0.6)
b = np.zeros(int(4.0 * SR))
for i in range(4): place(b, tick(), 0.05 + i * 1.0)
save("clock-tick", b, 0.6)

# door close (latch + thump)
tt = t(0.7); dc = lpf(noise(0.7), 220) * np.exp(-tt / 0.08) * 2 + bpf(noise(0.7), 1800, 5000) * np.exp(-np.maximum(0, tt - 0.05) / 0.01) * (tt > 0.05) * 0.6
save("door-close", reverb(dc, 0.5, 0.25), 0.85)

# whoosh (whip pan)
n = int(0.7 * SR); tt = t(0.7); env_w = np.sin(np.pi * np.clip(tt / 0.7, 0, 1)) ** 3
ws = np.zeros(n); fcs = 300 + 4000 * env_w
s = 0.0; nn = noise(0.7)
for i in range(n): a = 1 - np.exp(-2 * np.pi * fcs[i] / SR); s += a * (nn[i] - s); ws[i] = s
save("whoosh", ws * env_w, 0.8)
n = int(0.5 * SR); save("whoosh-soft", lpf(noise(0.5), 1500) * np.sin(np.pi * np.arange(n) / n) ** 2, 0.6)

# door chime (two-tone bell)
def bell(f, d=1.8): tt = t(d); return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.3) + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt / 0.15)) * np.exp(-tt / 0.6)
b = np.zeros(int(2.4 * SR)); place(b, bell(1318.5), 0); place(b, bell(1046.5), 0.35); save("door-chime", reverb(b, 0.9, 0.3), 0.7)

# confetti pop (party popper): pop + paper rustle
tt = t(1.2); pop = np.sin(2 * np.pi * 180 * tt) * np.exp(-tt / 0.03) + bpf(noise(1.2), 800, 6000) * np.exp(-tt / 0.01) * 1.2
rus = bpf(noise(1.2), 3000, 9000) * np.exp(-tt / 0.4) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 13 * tt))) * 0.35
save("confetti-pop", pop + rus, 0.85)

# sparkle chime (short glittery arpeggio)
b = np.zeros(int(1.6 * SR))
for i, f in enumerate([1760, 2217, 2637, 3520]):
    tt = t(1.0); place(b, np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.25) * (1 - i * 0.12), i * 0.06)
save("sparkle-chime", reverb(b, 0.8, 0.35), 0.6)

# chair roll (casters over floor)
n = int(1.1 * SR); tt = t(1.1); cr = bpf(noise(1.1), 150, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt)) * np.sin(np.pi * tt / 1.1) ** 1.5
save("chair-roll", cr, 0.6)

# soft ding (lesson lines)
tt = t(1.4); save("ding-soft", reverb((np.sin(2 * np.pi * 1568 * tt) + 0.3 * np.sin(2 * np.pi * 3136 * tt) * np.exp(-tt / 0.2)) * np.exp(-tt / 0.45), 0.8, 0.3), 0.6)

# gentle ambient pad, 16 s (F major add9, slow swell)
tt = t(16); pad = np.zeros_like(tt)
for f in [174.6, 220.0, 261.6, 392.0, 349.2]:
    for det in (-0.6, 0.6): pad += np.sin(2 * np.pi * (f + det) * tt + rng.uniform(0, 6))
pad *= np.clip(np.minimum(tt / 3, (16 - tt) / 3), 0, 1); save("pad-ambient", lpf(pad, 1800), 0.5)

# warm logo chime (end frame)
b = np.zeros(int(3.0 * SR))
for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]): place(b, bell(f, 2.6) * (1 - i * 0.1), i * 0.09)
save("logo-chime", reverb(b, 1.2, 0.35), 0.7)
print("ok", sorted(os.listdir(OUT)))
