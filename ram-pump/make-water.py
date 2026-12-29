"""원화의 물을 떼어 12장짜리 반복 그림으로 만든다.
style-reference.png -> splash.webp (토출 물보라), valley.png -> valley-flow.webp (폭포·계곡물)
실행: python make-water.py  (numpy, Pillow 필요)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = 12

def load(f): return np.asarray(Image.open(f).convert('RGB'), np.float32) / 255
def smooth(a, b, x):
    x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def poly(size, pts, blur):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(pts, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255
def sample(img, x, y):
    h, w = img.shape[:2]; x = np.clip(x, 0, w - 1.001); y = np.clip(y, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (img[j, i] * (1-u) + img[j, i+1] * u) * (1-v) + (img[j+1, i] * (1-u) + img[j+1, i+1] * u) * v
def flow(img, vx, vy, k, other=None):
    """물결을 흐름 방향으로 옮긴 두 장을 번갈아 겹쳐 이음매 없이 반복한다."""
    Y, X = np.mgrid[:img.shape[0], :img.shape[1]].astype(np.float32); out = 0; total = 0
    for off, src in ((0, img), (.5, img if other is None else other)):
        p = (k / N + off) % 1; w = smooth(.12, .88, 1 - abs(2 * p - 1))
        out = out + w * sample(src, X - vx * (p - .5), Y - vy * (p - .5)); total += w
    return out / total
def sheet(frames, cols, name):
    h, w = frames[0].shape[:2]; im = Image.new('RGBA', (w * cols, h * ((N + cols - 1) // cols)))
    for k, f in enumerate(frames):
        im.paste(Image.fromarray((np.clip(f, 0, 1) * 255).astype(np.uint8), 'RGBA'), (k % cols * w, k // cols * h))
    im.save(name, quality=90, method=6); print(name, w, h, im.size)

# 토출 물보라: 노즐 입구 (613, 990)
x0, y0, x1, y1 = 423, 560, 803, 1000  # 노즐이 가로 중앙(190)에 온다
a = load('style-reference.png')[y0:y1, x0:x1]
lum = a @ np.array([.3, .59, .11], np.float32); green = np.clip(a[..., 1] - a[..., 2], 0, 1)
matte = smooth(.27, .52, lum - green * 1.6)
matte *= poly((x1-x0, y1-y0), [(95, 8), (369, 8), (369, 205), (339, 330), (227, 418), (218, 432), (163, 432), (155, 418), (95, 380)], 2)
pre = np.dstack([a * matte[..., None], matte])
Y, X = np.mgrid[:y1-y0, :x1-x0].astype(np.float32); up = np.clip((430 - Y) / 400, 0, 1)
pre = sample(pre, X, np.minimum(Y, 416))  # 노즐 테두리 선 제외
flip = sample(pre[:, ::-1], 190 + (X - 190) * 1.1, 430 - (430 - Y) * 1.16)
frames = []
for k in range(N):
    f = flow(pre, (X - 190) * .30, -(70 - 22 * up) * np.ones_like(X), k, flip)
    al = f[..., 3:4]; rgb = f[..., :3] / np.maximum(al, .02)
    al = smooth(.10, .62, al[..., 0]) * smooth(436, 422, Y)
    frames.append(np.dstack([rgb, al]))
sheet(frames, 6, 'splash.webp')

# 계곡 원화의 폭포, 물보라, 계곡물 (왼쪽 그림 0~664)
v = load('valley.png')[570:1182, :664]; h, w = v.shape[:2]
lum = v.mean(2); sat = v.max(2) - v.min(2); warm = np.clip(v[..., 1] - v[..., 2], 0, 1)
water = smooth(.10, .02, warm - .25 * lum)
water = np.asarray(Image.fromarray((water * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), np.float32) / 255
S = lambda pts: [(x, y - 570) for x, y in pts]
fall = poly((w, h), S([(12, 592), (58, 598), (100, 660), (118, 730), (165, 775), (188, 850), (165, 850), (118, 790), (100, 745), (72, 742), (60, 690), (22, 640)]), 3)
jet = poly((w, h), S([(343, 730), (384, 730), (386, 790), (376, 852), (358, 852), (344, 800)]), 3)
brook = poly((w, h), S([(330, 925), (440, 930), (600, 955), (560, 985), (530, 1050), (560, 1105), (520, 1182), (215, 1182), (240, 1100), (330, 1055), (430, 1050), (440, 1000), (350, 980)]), 5)
brook *= 1 - poly((w, h), S([(340, 1140), (375, 1112), (470, 1108), (520, 1135), (520, 1182), (340, 1182)]), 5)
vx = 34 * fall + 0 * jet - 14 * brook; vy = 62 * fall - 34 * jet + 26 * brook
al = np.clip(fall + jet + brook, 0, 1) * water
frames = [np.dstack([flow(v, vx, vy, k), al]) for k in range(N)]
sheet(frames, 4, 'valley-flow.webp')
