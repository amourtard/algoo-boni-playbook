"""원화에서 stream.webp(곧게 편 물줄기, 가로로 이어 붙음)와 tub.webp(나무 물통)를 만든다."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
V = np.asarray(Image.open('valley.png').convert('RGB'), np.float32) / 255
L = np.array([(934, 516), (954, 560), (977, 628), (992, 688), (1011, 752)], float); R = np.array([(1000, 490), (1033, 534), (1071, 616), (1097, 680), (1115, 748)], float)
n, h, lap = 280, 96, 60
k = np.linspace(0, 4, n); i = np.minimum(k.astype(int), 3); f = (k - i)[:, None]
a = L[i] + (L[i + 1] - L[i]) * f; b = R[i] + (R[i + 1] - R[i]) * f; v = np.linspace(-.04, 1.04, h)[:, None, None]
p = a[None] + (b - a)[None] * v; x, y = p[..., 0], p[..., 1]; X, Y = x.astype(int), y.astype(int); fx, fy = (x - X)[..., None], (y - Y)[..., None]
s = (V[Y, X] * (1 - fx) + V[Y, X + 1] * fx) * (1 - fy) + (V[Y + 1, X] * (1 - fx) + V[Y + 1, X + 1] * fx) * fy
sm = lambda lo, hi, q: (lambda z: z * z * (3 - 2 * z))(np.clip((q - lo) / (hi - lo), 0, 1))
lum = s @ np.array([.3, .59, .11]); e = np.minimum(v[..., 0], 1 - v[..., 0]) * np.ones((1, n))
m = np.clip(sm(.05, .2, e) * .94 + sm(-.03, .06, e) * sm(.45, .7, lum), 0, 1)
q = np.dstack([s * m[..., None], m]); r = sm(0, 1, np.linspace(0, 1, lap))[None, :, None]
q = np.concatenate([q[:, -lap:] * (1 - r) + q[:, :lap] * r, q[:, lap:-lap]], 1); q = np.concatenate([q, q[:, :40]], 1)   # 주기 220
q[..., :3] /= np.maximum(q[..., 3:], .02); Image.fromarray((np.clip(q, 0, 1) * 255).astype(np.uint8), 'RGBA').save('stream.webp', quality=94)
h2 = Image.open('hills.png').convert('RGB').crop((666, 660, 1330, 1182)); d = Image.new('L', (664 * 4, 522 * 4), 0)
top = [(x, 660 + (675 + ((x - 334) / 334) ** 2 * (62 if x < 334 else 40)) - 1320) for x in range(0, 665, 8)]
ImageDraw.Draw(d).polygon([(x * 4, y * 4) for x, y in [(0, 522)] + top + [(664, 522)]], fill=255)
h2.putalpha(d.resize((664, 522), Image.LANCZOS)); h2.save('tub.webp', quality=92)
