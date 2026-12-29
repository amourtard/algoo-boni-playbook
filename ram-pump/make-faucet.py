"""원화 조각으로 마당 수도 장면 재료를 만든다: faucet-bg.webp(한옥 벽), faucet-pipe.webp(관과 놋쇠 밸브), foam.webp(부딪히는 물거품)."""
import numpy as np
from PIL import Image, ImageFilter
src = open('make-water.py', encoding='utf8').read()
exec(src[:src.index('# 토출 물보라')])
V = Image.open('valley.png').convert('RGB'); D = Image.open('dry.png').convert('RGB'); HH = Image.open('hills.png').convert('RGB')
# 벽: 한옥 창살을 크게 확대해 초점이 나간 배경으로
wall = V.crop((668, 205, 788, 352)).resize((1080, 1323), Image.LANCZOS)
bg = Image.new('RGB', (1080, 1920)); bg.paste(wall, (0, 0)); bg.paste(wall.transpose(Image.FLIP_TOP_BOTTOM), (0, 1323)); bg = bg.filter(ImageFilter.GaussianBlur(7))
a = np.asarray(bg, np.float32) * np.array([.62, .70, .74]); yy = np.linspace(1.05, .55, 1920)[:, None, None]; bg = Image.fromarray(np.clip(a * yy, 0, 255).astype(np.uint8))
# 바닥: 이끼 낀 바위
rock = D.crop((0, 1330, 941, 1672)).resize((1300, 860), Image.LANCZOS); k = 860 / 473
m = Image.fromarray((poly((1300, 860), [(x, y * k) for x, y in [(0, 60), (200, 14), (330, 8), (560, 70), (700, 105), (900, 80), (1130, 130), (1300, 150), (1300, 473), (0, 473)]], 2) * 255).astype(np.uint8))
bg.paste(rock, (-110, 1062), m); bg.save('faucet-bg.webp', quality=90)
# 관: hills.png 오른쪽 그림의 관
x0, y0, x1, y1 = 664, 396, 1044, 560; p = HH.crop((x0, y0, x1, y1)); Q = lambda q: [(x - x0, y - y0) for x, y in q]
mask = poly(p.size, Q([(664, 419), (838, 418), (839, 408), (846, 404), (862, 404), (869, 409), (870, 417), (962, 417), (985, 421), (1010, 434), (1026, 455), (1032, 478), (1033, 494), (1036, 540), (1030, 550), (1008, 554), (988, 550), (982, 540), (986, 498), (983, 484), (974, 471), (960, 467), (870, 467), (868, 478), (858, 482), (846, 481), (839, 476), (838, 468), (664, 468)]), .7)
o = Image.fromarray(np.dstack([np.asarray(p), (mask * 255).astype(np.uint8)]), 'RGBA')
o.save('faucet-pipe.webp', quality=94)
# 놋쇠 목: dry.png의 배수구 부품
x0, y0, x1, y1 = 560, 996, 650, 1122; b = D.crop((x0, y0, x1, y1)); Q = lambda q: [(x - x0, y - y0) for x, y in q]
mk = poly(b.size, Q([(568, 1018), (574, 1008), (590, 1003), (616, 1003), (634, 1009), (641, 1018), (641, 1040), (634, 1048), (629, 1050), (629, 1064), (624, 1068), (623, 1098), (630, 1104), (630, 1118), (578, 1118), (578, 1104), (584, 1098), (583, 1068), (577, 1064), (577, 1050), (570, 1044)]), .7)
Image.fromarray(np.dstack([np.asarray(b), (mk * 255).astype(np.uint8)]), 'RGBA').save('faucet-neck.webp', quality=94)
# 물거품: valley.png 물통에 떨어지는 자리
x0, y0, x1, y1 = 960, 715, 1225, 845; f = load('valley.png')[y0:y1, x0:x1]; h, w = f.shape[:2]
lum = f @ np.array([.3, .59, .11], np.float32); Y, X = np.mgrid[:h, :w].astype(np.float32)
el = smooth(1, .72, np.hypot((X - w * .5) / (w * .5), (Y - h * .55) / (h * .46))); mt = smooth(.42, .66, lum) * el
pre = np.dstack([f * mt[..., None], mt]); fr = []
for k in range(N):
    g = flow(pre, (X - w * .42) * .3, (Y - h * .5) * .22 - 8, k); al = g[..., 3:4]
    fr.append(np.dstack([g[..., :3] / np.maximum(al, .02), smooth(.08, .6, al[..., 0])]))
sheet(fr, 6, 'foam.webp')
