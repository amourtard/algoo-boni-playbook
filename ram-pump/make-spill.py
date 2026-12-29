"""valley.png에서 쏟아지는 물(spill.webp, 12장 반복)과 펌프 물보라를 지운 조각(valley-dry.webp)을 만든다."""
import re
import numpy as np
from PIL import Image, ImageFilter
src = open('make-water.py', encoding='utf8').read()
exec(src[:src.index('# 토출 물보라')])  # 공용 함수(load, poly, flow, sheet)만 가져온다
V = load('valley.png')
x0, y0, x1, y1 = 915, 470, 1135, 770
a = V[y0:y1, x0:x1]; h, w = a.shape[:2]; P = lambda q: [(x - x0, y - y0) for x, y in q]
lum = a @ np.array([.3, .59, .11], np.float32); green = np.clip(a[..., 1] - a[..., 2], 0, 1)
core = poly((w, h), P([(940, 503), (985, 485), (1003, 492), (1050, 575), (1082, 655), (1100, 752), (1022, 752), (997, 660), (970, 585)]), 3)
loose = poly((w, h), P([(926, 500), (1003, 474), (1015, 492), (1066, 570), (1100, 650), (1124, 756), (1000, 756), (980, 670), (950, 590)]), 5)
m = np.clip(core * .92 + loose * smooth(.42, .62, lum - 1.4 * green), 0, 1)
Y, X = np.mgrid[:h, :w].astype(np.float32); m *= smooth(h - 6, h - 40, Y) * smooth(10, 24, Y)
pre = np.dstack([a * m[..., None], m]); t = Y / h; frames = []
for k in range(N):
    f = flow(pre, 44 - 26 * t, 46 + 26 * t, k); al = f[..., 3:4]
    frames.append(np.dstack([f[..., :3] / np.maximum(al, .02), smooth(.12, .7, al[..., 0])]))
sheet(frames, 6, 'spill.webp')

X0, Y0, X1, Y1 = 325, 705, 405, 865
b = V[Y0:Y1, X0:X1]; H, W = b.shape[:2]; L = b.mean(2)
j = poly((W, H), [(x - X0, y - Y0) for x, y in [(347, 718), (396, 718), (396, 790), (380, 856), (351, 856), (346, 800)]], 1)
near = Image.fromarray(((L > .36) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
bad = (j > .5) & (np.asarray(near) > 0); g = (~bad).astype(np.float32)
fill, got = b * g[..., None], g.copy()
def bl(z, r): return np.asarray(Image.fromarray((np.clip(z, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
for r in (3, 7, 14, 28):
    G = bl(g, r); C = np.dstack([bl(b[..., c] * g, r) for c in range(3)]); ok = (got < .5) & (G > .04)
    fill[ok] = (C / np.maximum(G, 1e-3)[..., None])[ok]; got[ok] = 1
# 가까운 어두운 숲의 붓질을 옮겨 흐릿한 자리를 메운다
q = V[600:600 + H, 215:215 + W]; hi = q - np.dstack([bl(q[..., c], 9) for c in range(3)])
fill += hi * .95 * bl(bad.astype(np.float32), 1.5)[..., None]
Image.fromarray((np.clip(np.dstack([fill, j]), 0, 1) * 255).astype(np.uint8), 'RGBA').save('valley-dry.webp', quality=92)
