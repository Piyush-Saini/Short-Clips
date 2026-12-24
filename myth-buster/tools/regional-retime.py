# Re-time the Hindi source film to a regional voice-over. Every output frame k (time k/30) shows the source frame
# at the Hindi time given by the piecewise-linear map target -> hindi from src/regional/lang/anchors-<lang>.json,
# so the overlay composition (which uses the same map) stays frame-locked. Output has no audio.
# Usage: python3 tools/regional-retime.py <lang>
import json, subprocess, sys, os
import numpy as np
lang = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = json.load(open(f"{root}/src/regional/lang/anchors-{lang}.json"))
src = f"{root}/../regional-moxiforce/source/roots-same-training.mp4"
out = f"{root}/public/regional/base-{lang}.mp4"
W, H, FPS = 1080, 1920, 30
n_out = round(A["length"] * FPS)
hindi_t = np.interp(np.arange(n_out) / FPS, A["target"], A["hindi"])
want = np.clip(np.round(hindi_t * FPS).astype(int), 0, None)
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-crf", "12", "-preset", "medium", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
size = W * H * 3
cur_i, cur = -1, None
for k in range(n_out):
    while cur_i < want[k]:
        buf = dec.stdout.read(size)
        if len(buf) < size: break  # past the last source frame: hold it
        cur, cur_i = buf, cur_i + 1
    enc.stdin.write(cur)
enc.stdin.close(); enc.wait(); dec.kill()
print(out, n_out, "frames")
