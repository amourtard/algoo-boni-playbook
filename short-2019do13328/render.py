"""
알고 보니 | 대법관 다섯 명은 왜 반대했나 (대법원 2019도13328)
1080x1920 30fps H.264/AAC MP4 Renderer
"""
import json
import os
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
EP_DIR = Path(__file__).resolve().parent
ASSETS = EP_DIR / "assets"
BUILD = EP_DIR / "_render_tmp"
BUILD.mkdir(exist_ok=True)
OUT_MP4 = EP_DIR / "algoo-boni-2019do13328.mp4"

W, H = 1080, 1920
FPS = 30

FONT_BD = r"C:\Windows\Fonts\malgunbd.ttf"
FONT_RG = r"C:\Windows\Fonts\malgun.ttf"
FONT_SR = r"C:\Windows\Fonts\batang.ttc"

C_BG = (9, 13, 21)
C_WHITE = (248, 250, 252)
C_MUTED = (186, 198, 218)
C_YELLOW = (250, 204, 21)
C_AMBER = (245, 158, 11)
C_RED = (225, 29, 72)
C_RED_HI = (251, 113, 133)
C_BLUE = (37, 99, 235)
C_BLUE_HI = (96, 165, 250)
C_CYAN = (56, 189, 248)
C_PURPLE = (192, 132, 252)
C_GREEN = (52, 211, 153)
C_PAPER = (246, 243, 235)
C_INK = (20, 24, 32)

# Exact timeline from assets/audio/timeline.json (92.820s)
CUTS = [
    {"idx": 0, "start": 0.00, "end": 8.09, "type": "narration"},
    {"idx": 1, "start": 8.09, "end": 12.79, "type": "live", "clip": ASSETS / "clips" / "kbs-20180529-qa.mp4"},
    {"idx": 2, "start": 12.79, "end": 21.78, "type": "narration"},
    {"idx": 3, "start": 21.78, "end": 29.38, "type": "live", "clip": ASSETS / "clips" / "mbc-20180605-part1.mp4"},
    {"idx": 4, "start": 29.38, "end": 39.98, "type": "live", "clip": ASSETS / "clips" / "mbc-20180605-part2.mp4"},
    {"idx": 5, "start": 39.98, "end": 50.27, "type": "narration"},
    {"idx": 6, "start": 50.27, "end": 61.03, "type": "narration"},
    {"idx": 7, "start": 61.03, "end": 72.87, "type": "narration"},
    {"idx": 8, "start": 72.87, "end": 84.61, "type": "narration"},
    {"idx": 9, "start": 84.61, "end": 92.82, "type": "narration"},
]
TOTAL_DUR = 92.82

# Subtitle cues: list of (start, end, is_live, [line1_spans, line2_spans])
# Each span is (text, color_tuple)
SUBTITLES = [
    (0.00, 3.70, False, [[("대법관 ", C_WHITE), ("다섯 명", C_RED_HI), ("이 반대했는데,", C_WHITE)], [("결론은 ", C_WHITE), ("파기환송", C_YELLOW), (".", C_WHITE)]]),
    (3.70, 6.10, False, [[("도대체 무슨 발언", C_WHITE)], [("때문이었을까요?", C_WHITE)]]),
    (6.10, 8.09, False, [[("당시 ", C_WHITE), ("토론회 육성", C_YELLOW), ("부터 보시죠.", C_WHITE)]]),

    (8.09, 11.00, True, [[("[김영환] ", C_BLUE_HI), ("형님을 정신병원에", C_WHITE)], [("입원시키려고 하셨죠?", C_WHITE)]]),
    (11.00, 12.79, True, [[("[이재명] ", C_YELLOW), ("저는 그런 일 없습니다.", C_WHITE)]]),

    (12.79, 16.50, False, [[("이게 ", C_WHITE), ("5월 29일 KBS", C_CYAN), (" 토론회의", C_WHITE)], [("문답이었습니다.", C_WHITE)]]),
    (16.50, 21.78, False, [[("일주일 뒤 ", C_WHITE), ("MBC", C_YELLOW), ("에선 아예", C_WHITE)], [("본인 주도권 시간에 먼저 꺼냈습니다.", C_WHITE)]]),

    (21.78, 26.80, True, [[("[이재명] ", C_YELLOW), ("정신병원에 형님을", C_WHITE)], [("입원시키려 했다 주장을 하는데", C_WHITE)]]),
    (26.80, 29.38, True, [[("사실이 아닙니다.", C_YELLOW)]]),

    (29.38, 32.80, True, [[("[이재명] ", C_YELLOW), ("그 권한은 제가", C_WHITE)], [("가지고 있었기 때문에", C_WHITE)]]),
    (32.80, 36.20, True, [[("어머니를 설득해서", C_WHITE)], [("정치적으로 시끄러우니 하지 말자", C_WHITE)]]),
    (36.20, 39.98, True, [[("못하게 막아서 결국은 안 됐다", C_YELLOW)], [("말씀을 또 드립니다.", C_WHITE)]]),

    (39.98, 44.30, False, [[("직권남용 혐의는", C_WHITE)], [("1·2·3심 ", C_WHITE), ("모두 무죄", C_GREEN), ("였습니다.", C_WHITE)]]),
    (44.30, 50.27, False, [[("7대 5로 갈린 건 이 발언이", C_WHITE)], [("허위사실 공표", C_YELLOW), ("인지 여부였습니다.", C_WHITE)]]),

    (50.27, 53.90, False, [[("박상옥 대법관 등 다섯 명", C_RED_HI), ("은", C_WHITE)], [("유죄를 유지해야 한다고 봤습니다.", C_WHITE)]]),
    (53.90, 57.90, False, [[("보건소장에게 ", C_WHITE), ("지시·독촉한 사실", C_RED_HI), ("을", C_WHITE)], [("숨겨 관여 안 한 것처럼 말해", C_WHITE)]]),
    (57.90, 61.03, False, [[("사실을 왜곡했다", C_RED_HI), ("는 겁니다.", C_WHITE)]]),

    (61.03, 63.40, False, [[("하지만 ", C_WHITE), ("다수의견 일곱 명", C_BLUE_HI), ("은", C_WHITE)], [("달랐습니다.", C_WHITE)]]),
    (63.40, 67.60, False, [[("불법 강제입원", C_BLUE_HI), ("을 부인한", C_WHITE)], [("의미일 수 있고,", C_WHITE)]]),
    (67.60, 72.87, False, [[("관여 사실을 안 말했다고 곧바로", C_WHITE)], [("거짓 공표로 처벌", C_BLUE_HI), ("할 순 없다는 겁니다.", C_WHITE)]]),

    (72.87, 78.20, False, [[("2020년 7월 16일", C_YELLOW), (", 대법원은", C_WHITE)], [("유죄 원심을 파기환송했습니다.", C_WHITE)]]),
    (78.20, 84.61, False, [[("그해 ", C_WHITE), ("10월 파기환송심 무죄", C_GREEN), (",", C_WHITE)], [("검찰 상고 포기로 ", C_WHITE), ("최종 확정", C_GREEN), ("됐습니다.", C_WHITE)]]),

    (84.61, 87.90, False, [[("같은 답변을 두고 한쪽은 ", C_WHITE), ("사실 왜곡", C_RED_HI), (",", C_WHITE)]]),
    (87.90, 90.20, False, [[("다른 쪽은 ", C_WHITE), ("방어적 답변", C_BLUE_HI), ("으로 봤습니다.", C_WHITE)]]),
    (90.20, 92.82, False, [[("여러분은 어디에", C_WHITE)], [("선을 긋겠습니까?", C_YELLOW)]]),
]


def fnt(path, size):
    return ImageFont.truetype(path, size)


def draw_gradient_bg(img):
    d = ImageDraw.Draw(img)
    for y in range(0, H, 4):
        t = y / H
        r = int(20 * (1 - t) + 8 * t)
        g = int(28 * (1 - t) + 11 * t)
        b = int(46 * (1 - t) + 19 * t)
        d.rectangle((0, y, W, y + 4), fill=(r, g, b, 255))


def draw_photo_bg(img, photo_path, center_y=0.22, brightness=0.52):
    ph = Image.open(photo_path).convert("RGB")
    ph = ImageOps.fit(ph, (W, H), method=Image.Resampling.LANCZOS, centering=(0.5, center_y))
    # Darken
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    ph = Image.blend(dark, ph, brightness).convert("RGBA")
    # Vertical scrim
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, H, 4):
        t = y / H
        if t < 0.25:
            a = int(215 * (1 - t / 0.25) + 70 * (t / 0.25))
        elif t > 0.58:
            a = int(80 + 165 * ((t - 0.58) / 0.42))
        else:
            a = 75
        sd.rectangle((0, y, W, y + 4), fill=(6, 9, 15, min(245, a)))
    img.alpha_composite(ph)
    img.alpha_composite(scrim)


def draw_top_header(d, is_live):
    # Brand pill
    d.rounded_rectangle((54, 62, 290, 126), radius=32, fill=(10, 14, 22, 225), outline=(255, 255, 255, 65), width=2)
    d.ellipse((80, 84, 100, 104), fill=C_YELLOW)
    d.text((118, 94), "알고 보니", font=fnt(FONT_BD, 32), fill=C_WHITE, anchor="lm")
    # Mode pill
    if is_live:
        d.rounded_rectangle((720, 62, 1026, 126), radius=32, fill=(225, 29, 72, 240))
        d.text((873, 94), "● 실제 현장 육성", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="mm")
    else:
        d.rounded_rectangle((756, 62, 1026, 126), radius=32, fill=(15, 23, 42, 225), outline=(250, 204, 21, 140), width=2)
        d.text((891, 94), "자체 해설 · Zephyr", font=fnt(FONT_BD, 28), fill=(254, 240, 138), anchor="mm")


def draw_credit(d, text):
    d.rounded_rectangle((54, 1496, 1026, 1546), radius=10, fill=(6, 9, 14, 205))
    d.text((540, 1521), text, font=fnt(FONT_RG, 25), fill=(225, 234, 246), anchor="mm")


def draw_subtitle(d, lines, is_live, progress_ratio):
    # Subtitle box at bottom safe zone (y = 1568..1810)
    box_fill = (14, 11, 5, 238) if is_live else (6, 9, 15, 235)
    box_out = (250, 204, 21, 190) if is_live else (255, 255, 255, 70)
    d.rounded_rectangle((46, 1572, 1034, 1806), radius=24, fill=box_fill, outline=box_out, width=3)

    font = fnt(FONT_BD, 56)
    n_lines = len(lines)
    ys = [1689] if n_lines == 1 else [1648, 1732]

    for li, spans in enumerate(lines[:2]):
        total_w = sum(d.textlength(txt, font=font) for txt, _ in spans)
        # Shrink slightly if too wide
        use_font = font
        if total_w > 930:
            use_font = fnt(FONT_BD, 48)
            total_w = sum(d.textlength(txt, font=use_font) for txt, _ in spans)
        x = (W - total_w) / 2
        y = ys[li]
        for txt, col in spans:
            d.text((x, y), txt, font=use_font, fill=col, anchor="lm", stroke_width=2, stroke_fill=(0, 0, 0, 180))
            x += d.textlength(txt, font=use_font)

    # Bottom progress bar
    d.rectangle((0, H - 12, W, H), fill=(255, 255, 255, 45))
    d.rectangle((0, H - 12, int(W * progress_ratio), H), fill=C_YELLOW)


def draw_wrapped(d, text, x, y, max_w, font, fill, line_gap=14):
    words = text.split(" ")
    lines = []
    cur = ""
    for w in words:
        test = (cur + " " + w).strip()
        if d.textlength(test, font=font) <= max_w:
            cur = test
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    cy = y
    for ln in lines:
        d.text((x, cy), ln, font=font, fill=fill)
        cy += font.size + line_gap
    return cy


def make_scene_base(cut_idx):
    """Create base 1080x1920 RGBA image for a scene (transparent window for live video cuts)."""
    if cut_idx in (1, 3, 4):
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        draw_top_header(d, is_live=True)
        if cut_idx == 1:
            # Date strip KBS
            d.rounded_rectangle((54, 166, 1026, 260), radius=16, fill=(9, 13, 21, 232))
            d.rectangle((54, 166, 68, 260), fill=C_CYAN)
            d.text((92, 213), "2018.5.29 KBS 토론회", font=fnt(FONT_BD, 38), fill=(125, 211, 252), anchor="lm")
            d.text((996, 213), "상대 질문 → 즉석 부인", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="rm")
            # Frame border around 16:9 video box (x=54..1026, y=310..857 -> 972x547)
            d.rounded_rectangle((50, 306, 1030, 861), radius=20, outline=C_CYAN, width=6)
            d.rounded_rectangle((74, 330, 580, 382), radius=10, fill=(0, 0, 0, 210), outline=(255, 255, 255, 70), width=2)
            d.text((92, 356), "1차 · KBS 초청 토론회 (2018.5.29)", font=fnt(FONT_BD, 26), fill=C_WHITE, anchor="lm")
            # Context note
            d.rounded_rectangle((54, 910, 1026, 1110), radius=20, fill=(12, 18, 30, 232), outline=(255, 255, 255, 45), width=2)
            d.text((90, 948), "KBS 문답 맥락 (판결문 p.13)", font=fnt(FONT_BD, 32), fill=C_YELLOW)
            draw_wrapped(d, "김영환 후보의 “보건소장을 통해 입원시키려 했죠?” 질문에 “저는 그런 일 없습니다”라고 즉석 부인한 장면", 90, 1002, 900, fnt(FONT_RG, 32), C_WHITE, 12)
            draw_credit(d, "출처: KBS 초청 경기도지사 후보자 토론회 (2018.5.29 방송 · 보도·비평 인용)")
        elif cut_idx == 3:
            d.rounded_rectangle((54, 166, 1026, 260), radius=16, fill=(9, 13, 21, 232))
            d.rectangle((54, 166, 68, 260), fill=C_PURPLE)
            d.text((92, 213), "2018.6.5 MBC 토론회", font=fnt(FONT_BD, 38), fill=(233, 213, 255), anchor="lm")
            d.text((996, 213), "주도권 토론 · 선제 해명 ①", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="rm")
            d.rounded_rectangle((50, 306, 1030, 861), radius=20, outline=C_PURPLE, width=6)
            d.rounded_rectangle((74, 330, 520, 382), radius=10, fill=(0, 0, 0, 210), outline=(255, 255, 255, 70), width=2)
            d.text((92, 356), "2차 · MBC 토론회 (2018.6.5)", font=fnt(FONT_BD, 26), fill=C_WHITE, anchor="lm")
            d.rounded_rectangle((54, 910, 1026, 1110), radius=20, fill=(12, 18, 30, 232), outline=(255, 255, 255, 45), width=2)
            d.text((90, 948), "MBC 선제 해명 ① (원본 01:27:52~01:27:59)", font=fnt(FONT_BD, 32), fill=C_YELLOW)
            draw_wrapped(d, "본인 3분 주도권 토론 시간에 먼저 꺼낸 발언: “정신병원에 형님을 입원시키려 했다 주장을 하는데 사실이 아닙니다”", 90, 1002, 900, fnt(FONT_RG, 32), C_WHITE, 12)
            draw_credit(d, "출처: MBC 경기도지사 후보자 토론회 (2018.6.5 방송 · 보도·비평 인용)")
        elif cut_idx == 4:
            d.rounded_rectangle((54, 166, 1026, 260), radius=16, fill=(9, 13, 21, 232))
            d.rectangle((54, 166, 68, 260), fill=C_PURPLE)
            d.text((92, 213), "2018.6.5 MBC 토론회", font=fnt(FONT_BD, 38), fill=(233, 213, 255), anchor="lm")
            d.text((996, 213), "주도권 토론 · 선제 해명 ②", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="rm")
            d.rounded_rectangle((50, 306, 1030, 861), radius=20, outline=C_PURPLE, width=6)
            d.rounded_rectangle((74, 330, 520, 382), radius=10, fill=(0, 0, 0, 210), outline=(255, 255, 255, 70), width=2)
            d.text((92, 356), "2차 · MBC 토론회 (2018.6.5)", font=fnt(FONT_BD, 26), fill=C_WHITE, anchor="lm")
            d.rounded_rectangle((54, 910, 1026, 1110), radius=20, fill=(12, 18, 30, 232), outline=(255, 255, 255, 45), width=2)
            d.text((90, 948), "MBC 선제 해명 ② (원본 01:28:12~01:28:23)", font=fnt(FONT_BD, 32), fill=C_YELLOW)
            draw_wrapped(d, "“어머니가 진단을 요청했고, 그 권한은 제가 갖고 있어 못하게 막아서 결국은 안 됐다” (판결문 p.16 인용)", 90, 1002, 900, fnt(FONT_RG, 32), C_WHITE, 12)
            draw_credit(d, "출처: MBC 경기도지사 후보자 토론회 (2018.6.5 방송 · 보도·비평 인용)")
        return img

    img = Image.new("RGBA", (W, H), (*C_BG, 255))
    d = ImageDraw.Draw(img)

    if cut_idx == 0:
        draw_photo_bg(img, ASSETS / "lee-2018-11-portrait.jpg", center_y=0.18, brightness=0.56)
        d = ImageDraw.Draw(img)
        draw_top_header(d, False)
        d.rounded_rectangle((54, 960, 550, 1028), radius=12, fill=C_RED)
        d.text((302, 994), "대법원 2019도13328 · 7 대 5", font=fnt(FONT_BD, 32), fill=C_WHITE, anchor="mm")
        d.text((54, 1054), "대법관 ", font=fnt(FONT_BD, 94), fill=C_WHITE)
        w1 = d.textlength("대법관 ", font=fnt(FONT_BD, 94))
        d.text((54 + w1, 1054), "5명 반대", font=fnt(FONT_BD, 94), fill=C_RED_HI)
        d.text((54, 1172), "그런데 ", font=fnt(FONT_BD, 94), fill=C_WHITE)
        w2 = d.textlength("그런데 ", font=fnt(FONT_BD, 94))
        d.text((54 + w2, 1172), "파기환송", font=fnt(FONT_BD, 94), fill=C_YELLOW)
        d.rounded_rectangle((54, 1310, 530, 1378), radius=14, fill=(12, 17, 27, 230), outline=(250, 204, 21, 140), width=2)
        d.text((292, 1344), "2018 토론회 실제 육성 검증", font=fnt(FONT_BD, 30), fill=(254, 240, 138), anchor="mm")
        d.rounded_rectangle((554, 1310, 960, 1378), radius=14, fill=(12, 17, 27, 230), outline=(250, 204, 21, 140), width=2)
        d.text((757, 1344), "2020.10 최종 확정까지", font=fnt(FONT_BD, 30), fill=(254, 240, 138), anchor="mm")
        draw_credit(d, "자료사진: 경기도 (2018.11.6 인터뷰, 공공누리 1유형)")

    elif cut_idx == 2:
        draw_gradient_bg(img)
        d = ImageDraw.Draw(img, "RGBA")
        draw_top_header(d, False)
        d.rounded_rectangle((54, 175, 1026, 330), radius=20, fill=(24, 33, 50, 255), outline=(96, 165, 250, 120), width=2)
        d.text((90, 208), "두 차례 토론회 · 맥락 구분", font=fnt(FONT_BD, 32), fill=C_BLUE_HI)
        d.text((90, 258), "KBS 문답과 MBC 선제 해명", font=fnt(FONT_BD, 48), fill=C_WHITE)
        # Card 1: KBS
        d.rounded_rectangle((54, 385, 1026, 680), radius=22, fill=(18, 26, 42, 255), outline=(56, 189, 248, 180), width=3)
        d.rectangle((54, 385, 72, 680), fill=C_CYAN)
        d.text((104, 426), "① 2018년 5월 29일 · KBS 초청 토론회", font=fnt(FONT_BD, 34), fill=(125, 211, 252))
        d.text((104, 486), "상대 후보 질문에 즉석 부인", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "김영환 후보 질문에 “그런 일 없습니다” 답변 (판결문 p.13)", 104, 558, 880, fnt(FONT_RG, 34), C_MUTED, 12)
        # Card 2: MBC
        d.rounded_rectangle((54, 730, 1026, 1050), radius=22, fill=(44, 22, 68, 255), outline=(192, 132, 252, 200), width=3)
        d.rectangle((54, 730, 72, 1050), fill=C_PURPLE)
        d.text((104, 772), "② 2018년 6월 5일 · MBC 선관위 주관 토론회", font=fnt(FONT_BD, 34), fill=(233, 213, 255))
        d.text((104, 832), "3분 주도권 시간, 먼저 꺼낸 선제 해명", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "일주일 뒤 본인 주도권 시간에 직접 의혹을 반박한 발언 (판결문 p.16)", 104, 904, 880, fnt(FONT_RG, 34), (240, 235, 250), 12)
        draw_credit(d, "출처: 대법원 2019도13328 공표 판결문 (p.3, p.13, p.16)")

    elif cut_idx == 5:
        draw_gradient_bg(img)
        d = ImageDraw.Draw(img, "RGBA")
        draw_top_header(d, False)
        d.rounded_rectangle((54, 175, 1026, 360), radius=20, fill=(24, 33, 50, 255), outline=(96, 165, 250, 120), width=2)
        d.text((90, 206), "대법원 2019도13328 · 핵심 쟁점", font=fnt(FONT_BD, 32), fill=C_BLUE_HI)
        d.text((90, 256), "공직선거법 제250조 제1항", font=fnt(FONT_BD, 46), fill=C_WHITE)
        d.text((90, 308), "허위사실 공표에 해당하나?", font=fnt(FONT_BD, 46), fill=C_YELLOW)
        # Boundary chips
        d.rounded_rectangle((54, 396, 540, 462), radius=14, fill=(32, 42, 60, 255), outline=(148, 163, 184, 140), width=2)
        d.text((297, 429), "직권남용 혐의: 1·2·3심 모두 무죄", font=fnt(FONT_BD, 28), fill=C_WHITE, anchor="mm")
        d.rounded_rectangle((560, 396, 1026, 462), radius=14, fill=(32, 42, 60, 255), outline=(148, 163, 184, 140), width=2)
        d.text((793, 429), "실제 강제입원 여부와 구분", font=fnt(FONT_BD, 28), fill=C_WHITE, anchor="mm")
        d.rounded_rectangle((54, 482, 1026, 548), radius=14, fill=(64, 52, 16, 255), outline=(250, 204, 21, 200), width=2)
        d.text((540, 515), "유일한 7 대 5 쟁점: 토론 답변의 허위성", font=fnt(FONT_BD, 31), fill=(254, 240, 138), anchor="mm")
        # Paper card
        d.rounded_rectangle((54, 590, 1026, 1130), radius=22, fill=C_PAPER)
        d.rectangle((54, 590, 1026, 604), fill=(51, 65, 85))
        d.text((94, 636), "사실관계 경계 (비식별 판결문)", font=fnt(FONT_BD, 30), fill=(71, 85, 105))
        d.text((986, 636), "p.1–4, p.13", font=fnt(FONT_BD, 30), fill=(71, 85, 105), anchor="ra")
        d.line((94, 692, 986, 692), fill=(20, 24, 32, 45), width=2)
        cy = draw_wrapped(d, "직권남용 혐의는 1·2·3심 모두 무죄였다.", 94, 730, 890, fnt(FONT_SR, 38), C_INK, 18)
        draw_wrapped(d, "대법관 12명이 7 대 5로 갈린 지점은 단 하나, 입원 절차 관여 사실을 말하지 않은 토론 답변이 선거법상 허위사실 공표인지였다.", 94, cy + 28, 890, fnt(FONT_SR, 38), C_INK, 20)
        draw_credit(d, "출처: 대법원 2019도13328 공표 판결문 (p.1–4, p.13)")

    elif cut_idx == 6:
        draw_gradient_bg(img)
        d = ImageDraw.Draw(img)
        draw_top_header(d, False)
        # Persistent Crimson Dissent Banner
        d.rounded_rectangle((54, 175, 1026, 285), radius=20, fill=(185, 20, 58))
        d.text((94, 230), "반대의견", font=fnt(FONT_BD, 48), fill=C_WHITE, anchor="lm")
        d.rounded_rectangle((640, 198, 990, 262), radius=32, fill=(0, 0, 0, 90))
        d.text((815, 230), "대법관 5인 · 유죄 유지", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="mm")
        # 5 Justices strip
        d.rounded_rectangle((54, 312, 1026, 390), radius=16, fill=(225, 29, 72, 48), outline=(225, 29, 72, 130), width=2)
        d.text((540, 351), "박상옥 · 이기택 · 안철상 · 이동원 · 노태악 대법관", font=fnt(FONT_BD, 33), fill=(254, 205, 211), anchor="mm")
        # Paper card
        d.rounded_rectangle((54, 424, 1026, 1180), radius=22, fill=C_PAPER)
        d.rectangle((54, 424, 1026, 440), fill=C_RED)
        d.text((94, 472), "5항 반대의견 핵심 요지 (비식별)", font=fnt(FONT_BD, 30), fill=(71, 85, 105))
        d.text((986, 472), "판결문 p.20, p.32–33", font=fnt(FONT_BD, 30), fill=(71, 85, 105), anchor="ra")
        d.line((94, 526, 986, 526), fill=(20, 24, 32, 45), width=2)
        cy = draw_wrapped(d, "보건소장 등에게 입원 절차를 지시하고 독촉한 사실이 인정된다. (p.20)", 94, 566, 890, fnt(FONT_SR, 39), (136, 19, 55), 20)
        draw_wrapped(d, "불리한 지시·독촉 사실은 숨기고 유리한 사실만 덧붙여 관여하지 않은 것처럼 말했다면, 의도적 사실 왜곡이자 허위사실 공표다. (p.32–33)", 94, cy + 36, 890, fnt(FONT_SR, 39), C_INK, 22)
        draw_credit(d, "출처: 대법원 2019도13328, 5항 반대의견 (p.17, 20, 32–35)")

    elif cut_idx == 7:
        draw_gradient_bg(img)
        d = ImageDraw.Draw(img)
        draw_top_header(d, False)
        # Persistent Cobalt Majority Banner
        d.rounded_rectangle((54, 175, 1026, 285), radius=20, fill=(29, 78, 216))
        d.text((94, 230), "다수의견", font=fnt(FONT_BD, 48), fill=C_WHITE, anchor="lm")
        d.rounded_rectangle((640, 198, 990, 262), radius=32, fill=(0, 0, 0, 90))
        d.text((815, 230), "대법관 7인 · 무죄 취지", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="mm")
        # Point 1 box
        d.rounded_rectangle((54, 316, 1026, 540), radius=20, fill=(30, 58, 138, 85), outline=(96, 165, 250, 135), width=2)
        d.text((94, 352), "근거 ① · ‘불법 강제입원’ 부인 의미 가능 (p.15)", font=fnt(FONT_BD, 34), fill=(147, 197, 253))
        draw_wrapped(d, "상대 질문에 직권남용·불법 입원 의혹이 포함돼 있어, 그 평가를 부인한 답변으로 해석할 여지가 있다.", 94, 412, 890, fnt(FONT_RG, 33), C_WHITE, 14)
        # Paper card
        d.rounded_rectangle((54, 576, 1026, 1140), radius=22, fill=C_PAPER)
        d.rectangle((54, 576, 1026, 592), fill=C_BLUE)
        d.text((94, 624), "다수의견 법리 요지 (비식별)", font=fnt(FONT_BD, 30), fill=(71, 85, 105))
        d.text((986, 624), "판결문 p.11, p.15–16", font=fnt(FONT_BD, 30), fill=(71, 85, 105), anchor="ra")
        d.line((94, 678, 986, 678), fill=(20, 24, 32, 45), width=2)
        draw_wrapped(d, "관여 사실을 언급하지 않았다고 해서 소극적·방어적 답변을 넘어 곧바로 적극적으로 허위사실을 공표했다고 처벌할 수는 없다.", 94, 728, 890, fnt(FONT_SR, 40), (30, 58, 138), 22)
        draw_credit(d, "출처: 대법원 2019도13328, 다수의견 (p.11–17)")

    elif cut_idx == 8:
        draw_photo_bg(img, ASSETS / "supreme-court-2020-06.jpg", center_y=0.5, brightness=0.45)
        d = ImageDraw.Draw(img)
        draw_top_header(d, False)
        d.rounded_rectangle((54, 175, 1026, 270), radius=16, fill=(9, 13, 21, 232))
        d.rectangle((54, 175, 68, 270), fill=C_YELLOW)
        d.text((92, 222), "2020.7.16 → 2020.10", font=fnt(FONT_BD, 38), fill=C_YELLOW, anchor="lm")
        d.text((996, 222), "파기환송과 최종 무죄 확정", font=fnt(FONT_BD, 30), fill=C_WHITE, anchor="rm")
        # Step 1: 2020.7.16
        d.rounded_rectangle((54, 320, 1026, 660), radius=22, fill=(10, 14, 22, 232), outline=(255, 255, 255, 60), width=2)
        d.rectangle((54, 320, 72, 660), fill=C_AMBER)
        d.text((104, 360), "2020년 7월 16일 · 대법원 전원합의체 (7 : 5)", font=fnt(FONT_BD, 34), fill=C_YELLOW)
        d.text((104, 420), "유죄 원심 파기, 수원고등법원 환송", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "“원심판결 중 유죄 부분(이유무죄 부분 포함)을 파기하고, 이 부분 사건을 수원고등법원에 환송한다.” (p.1)", 104, 494, 880, fnt(FONT_SR, 32), C_MUTED, 14)
        # Step 2: 2020.10 final acquittal
        d.rounded_rectangle((54, 710, 1026, 1070), radius=22, fill=(6, 78, 59, 210), outline=(52, 211, 153, 180), width=3)
        d.rectangle((54, 710, 72, 1070), fill=C_GREEN)
        d.text((104, 752), "2020년 10월 16일 → 10월 23일 · 최종 확정", font=fnt(FONT_BD, 34), fill=(110, 231, 183))
        draw_wrapped(d, "수원고법 파기환송심 무죄 선고 · 검찰 재상고 포기로 무죄 최종 확정", 104, 814, 880, fnt(FONT_BD, 42), C_WHITE, 14)
        d.text((104, 986), "이재명 당시 경기도지사, 지사직 유지 확정", font=fnt(FONT_RG, 32), fill=(209, 250, 229))
        draw_credit(d, "사진: 서울연구원 (2020.6.20, CC BY 4.0) · 대법원 2019도13328 p.1")

    elif cut_idx == 9:
        draw_gradient_bg(img)
        d = ImageDraw.Draw(img, "RGBA")
        draw_top_header(d, False)
        d.rounded_rectangle((54, 175, 1026, 330), radius=20, fill=(24, 33, 50, 255), outline=(96, 165, 250, 120), width=2)
        d.text((90, 208), "같은 토론 발언, 엇갈린 판단 (7 : 5)", font=fnt(FONT_BD, 32), fill=C_BLUE_HI)
        d.text((90, 258), "대법관들의 시선 비교", font=fnt(FONT_BD, 48), fill=C_WHITE)
        # Left col: Dissent
        d.rounded_rectangle((54, 376, 526, 860), radius=22, fill=(68, 18, 34, 255), outline=(244, 63, 94, 200), width=3)
        d.text((88, 418), "반대의견 (5인)", font=fnt(FONT_BD, 40), fill=(253, 164, 175))
        draw_wrapped(d, "지시·독촉을 숨긴 의도적 사실 왜곡. 유권자 판단을 흐린 허위사실 공표.", 88, 496, 404, fnt(FONT_RG, 35), C_WHITE, 18)
        # Right col: Majority
        d.rounded_rectangle((554, 376, 1026, 860), radius=22, fill=(18, 36, 74, 255), outline=(96, 165, 250, 200), width=3)
        d.text((588, 418), "다수의견 (7인)", font=fnt(FONT_BD, 40), fill=(147, 197, 253))
        draw_wrapped(d, "의혹 제기에 대한 소극적·방어적 답변. 토론 표현의 자유상 처벌 불가.", 588, 496, 404, fnt(FONT_RG, 35), C_WHITE, 18)
        # Question card
        d.rounded_rectangle((54, 960, 1026, 1290), radius=26, fill=(52, 42, 14, 255), outline=(250, 204, 21, 210), width=3)
        d.text((540, 1026), "알고 보니 · 대법원 2019도13328", font=fnt(FONT_BD, 32), fill=C_YELLOW, anchor="mm")
        d.text((540, 1122), "여러분은 어디에", font=fnt(FONT_BD, 62), fill=C_WHITE, anchor="mm")
        d.text((540, 1204), "선을 긋겠습니까?", font=fnt(FONT_BD, 62), fill=C_YELLOW, anchor="mm")
        draw_credit(d, "출처: 대법원 2020.7.16 선고 2019도13328 전원합의체 판결")

    return img


def render():
    # Pre-render scene base images
    bases = {c["idx"]: make_scene_base(c["idx"]) for c in CUTS}

    # Build segment video files for each subtitle cue (exact timing)
    seg_files = []
    for si, (st, en, is_live, lines) in enumerate(SUBTITLES):
        dur = round(en - st, 3)
        mid = (st + en) / 2.0
        cut = next(c for c in CUTS if c["start"] <= mid < c["end"] + 0.01)
        ci = cut["idx"]

        overlay = bases[ci].copy()
        d = ImageDraw.Draw(overlay)
        draw_subtitle(d, lines, is_live, min(1.0, en / TOTAL_DUR))
        png_path = BUILD / f"seg_{si:02d}.png"
        overlay.save(png_path)

        mp4_path = BUILD / f"seg_{si:02d}.mp4"
        if cut["type"] == "live":
            clip_offset = max(0.0, st - cut["start"])
            # Composite: blurred 9:16 video bg + sharp 972x547 16:9 video centered at (54, 310) + transparent HUD PNG
            fc = (
                "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=24:4,eq=brightness=-0.22[bg];"
                "[0:v]scale=972:547:force_original_aspect_ratio=increase,crop=972:547[fg];"
                "[bg][fg]overlay=54:310[vid];"
                "[vid][1:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            )
            cmd = [
                FFMPEG, "-y",
                "-ss", f"{clip_offset:.3f}", "-t", f"{dur:.3f}", "-i", str(cut["clip"]),
                "-loop", "1", "-t", f"{dur:.3f}", "-i", str(png_path),
                "-filter_complex", fc,
                "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS),
                "-pix_fmt", "yuv420p", str(mp4_path)
            ]
        else:
            cmd = [
                FFMPEG, "-y",
                "-loop", "1", "-t", f"{dur:.3f}", "-i", str(png_path),
                "-vf", f"fps={FPS},format=yuv420p",
                "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                "-pix_fmt", "yuv420p", str(mp4_path)
            ]
        subprocess.run(cmd, check=True, capture_output=True)
        seg_files.append(mp4_path)
        print(f"[SEG {si+1:02d}/{len(SUBTITLES)}] cut={ci+1} ({'LIVE' if cut['type']=='live' else 'DOC'}) {st:5.2f}~{en:5.2f}s ({dur:.2f}s)")

    concat_list = BUILD / "video_concat.txt"
    with open(concat_list, "w", encoding="utf-8") as f:
        for p in seg_files:
            f.write(f"file '{str(p).replace(chr(92), '/')}'\n")

    master_wav = ASSETS / "audio" / "master-mix.wav"
    cmd_final = [
        FFMPEG, "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_list),
        "-i", str(master_wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(OUT_MP4)
    ]
    subprocess.run(cmd_final, check=True, capture_output=True)
    print(f"\n[DONE] Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)")


if __name__ == "__main__":
    render()
