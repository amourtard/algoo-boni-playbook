"""cutaway.png에서 기계를 지우고 부품을 하나씩 조립할 빈 배경 rig-bg.webp와 금속 질감 metal.webp를 만든다."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
im = Image.open('cutaway.png').convert('RGB'); W, H = im.size
m = Image.new('L', (W, H), 255); d = ImageDraw.Draw(m)
for r in [(85, 295, 525, 845), (225, 815, 385, 1030), (630, 810, 790, 1185), (0, 995, 790, 1190)]: d.rectangle(r, fill=0)
d.polygon([(480, 640), (560, 640), (941, 225), (941, 400), (610, 765), (480, 765)], fill=0)
mask = np.asarray(m, np.float32)[..., None] / 255; a = np.asarray(im, np.float32)
out, got = a * mask, mask.copy()
for r in (6, 14, 30, 60, 120):   # 가까운 색부터 번져 채우기
    f = lambda z: np.dstack([np.asarray(Image.fromarray(z[..., k].astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) for k in range(z.shape[2])])
    c, g = f(a * mask), f(mask * 255) / 255.; need = got[..., 0] < .5; ok = need & (g[..., 0] > .02)
    out[ok] = (c / np.maximum(g, 1e-4))[ok]; got[ok] = 1
# 숲 질감을 옅게 얹어 빈자리가 뭉개져 보이지 않게 한다
v = Image.open('valley.png').convert('RGB').crop((150, 420, 330, 720)).resize((W, int(W * 300 / 180))).crop((0, 0, W, 1250))
t = np.zeros_like(a); t[:1250] = np.asarray(v, np.float32); t -= np.asarray(Image.fromarray(t.astype(np.uint8)).filter(ImageFilter.GaussianBlur(60)), np.float32)
soft = np.asarray(m.filter(ImageFilter.GaussianBlur(14)), np.float32)[..., None] / 255
out = out * soft + (out + t * .38) * (1 - soft); out[1200:] = a[1200:]
o = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); b = o.filter(ImageFilter.GaussianBlur(3))
g = Image.linear_gradient('L').resize((W, H)).point(lambda x: min(255, max(0, (x - 165) * 8)))
Image.composite(o, b, g).save('rig-bg.webp', quality=90)
s = im.crop((165, 350, 440, 398)); s2 = Image.new('RGB', (550, 96)); f = s.transpose(Image.FLIP_LEFT_RIGHT)
for x, y, p in [(0, 0, s), (275, 0, f), (0, 48, s.transpose(Image.FLIP_TOP_BOTTOM)), (275, 48, f.transpose(Image.FLIP_TOP_BOTTOM))]: s2.paste(p, (x, y))
s2.save('metal.webp', quality=92)
# 관 속 물에 입힐 물결: valley.png 물통 수면의 붓질. 거울 대칭 없이 양 끝을 겹쳐 이어 붙인다
w = np.asarray(Image.open('valley.png').convert('L').crop((770, 800, 1330, 888)), np.float32)
big = np.asarray(Image.open('valley.png').convert('L').crop((770, 800, 1330, 888)).filter(ImageFilter.GaussianBlur(24)), np.float32)
w = w - big; w = np.clip((w - np.percentile(w, 4)) / (np.percentile(w, 99) - np.percentile(w, 4)), 0, 1)
n = 160; r = np.linspace(0, 1, n)[None, :]; r = r * r * (3 - 2 * r)
w = np.concatenate([w[:, -n:] * (1 - r) + w[:, :n] * r, w[:, n:-n]], 1)   # 폭 400 반복
stops = np.array([[10, 74, 108], [20, 112, 150], [38, 146, 180], [96, 196, 214], [222, 250, 252]], np.float32)
q = w * 4; k = np.minimum(q.astype(int), 3); rgb = stops[k] + (stops[k + 1] - stops[k]) * (q - k)[..., None]
v = np.abs(np.linspace(-1, 1, rgb.shape[0]))[:, None, None]; rgb = rgb * (1 - .42 * v ** 2.6)   # 관 벽 쪽은 어둡게
rgb = np.concatenate([rgb, rgb[:, :40]], 1)
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save('water-tile.webp', quality=93)
