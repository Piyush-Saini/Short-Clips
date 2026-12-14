"""Sample the two dominant (non-white, non-transparent) colours of public/brand/logo.png into src/brand.json.
theme.ts uses them as `primary` / `accent` when the logo exists.   Run:  python3 tools/sample_logo_colors.py"""
import json, os, colorsys
from PIL import Image

src, out = "public/brand/logo.png", "src/brand.json"
if not os.path.exists(src):
    json.dump({"hasLogo": False}, open(out, "w"), indent=2); print("no logo, placeholders kept"); raise SystemExit
im = Image.open(src).convert("RGBA").resize((300, 180))
buckets = {}
for r, g, b, a in (im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata()):
    if a < 200 or min(r, g, b) > 225: continue            # skip transparent + near-white
    key = (r // 24, g // 24, b // 24)
    s = buckets.setdefault(key, [0, 0, 0, 0]); s[0] += r; s[1] += g; s[2] += b; s[3] += 1
ranked = sorted(buckets.values(), key=lambda s: -s[3])
cols = [tuple(round(c / s[3]) for c in s[:3]) for s in ranked]
first = cols[0]
def far(c): return sum((x - y) ** 2 for x, y in zip(c, first)) ** 0.5 > 70
second = next(c for c in cols[1:] if far(c))
# primary = the darker of the two (headings, strips), accent = the lighter (highlights, ticks)
lum = lambda c: colorsys.rgb_to_hls(*(x / 255 for x in c))[1]
primary, accent = sorted([first, second], key=lum)
hexc = lambda c: "#%02X%02X%02X" % c
json.dump({"hasLogo": True, "primary": hexc(primary), "accent": hexc(accent)}, open(out, "w"), indent=2)
print(hexc(primary), hexc(accent))
