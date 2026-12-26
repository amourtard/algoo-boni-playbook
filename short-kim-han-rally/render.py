"""
알고 보니 | 대학생 배후가 미국? 한강에 항공모함 왔나?
1080x1920 30fps H.264/AAC MP4 Renderer (56.76s, 14 cuts)
"""
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
EP_DIR = Path(__file__).resolve().parent
ASSETS = EP_DIR / "assets"
BUILD = EP_DIR / "_render_tmp"
BUILD.mkdir(exist_ok=True)
OUT_MP4 = EP_DIR / "algoo-boni-kim-han-rally.mp4"

W, H = 1080, 1920
FPS = 30
TOTAL_DUR = 56.76

FONT_BD = r"C:\Windows\Fonts\malgunbd.ttf"
FONT_RG = r"C:\Windows\Fonts\malgun.ttf"

C_BG = (9, 13, 21)
C_WHITE = (248, 250, 252)
C_MUTED = (196, 208, 226)
C_YELLOW = (250, 204, 21)
C_RED = (225, 29, 72)
C_RED_HI = (251, 113, 133)
C_BLUE = (37, 99, 235)
C_BLUE_HI = (96, 165, 250)
C_GREEN = (52, 211, 153)
C_INK = (17, 24, 39)

# Exact 14-cut timeline from assets/audio/timeline.json (56.76s)
CUTS = [
    (0,  0.00,  1.95, "split", None, [[("대학생들 뒤에 ", C_WHITE), ("미국", C_YELLOW), ("이 있다고요?", C_WHITE)]]),
    (1,  1.95,  7.46, "photo", ASSETS / "yonsei-campus.jpg", [[("조희대 대법원장 ", C_WHITE), ("탄핵 반대", C_YELLOW)], [("전국 ", C_WHITE), ("24개 대학", C_YELLOW), (" 거리 행진", C_WHITE)]]),
    (2,  7.46, 12.13, "video", ASSETS / "clips" / "assembly-drone-cc.mp4", [[("주최 측 “", C_WHITE), ("삼권분립·사법부 독립", C_YELLOW)], [("지키기 위한 자발적 행동”", C_WHITE)]]),
    (3, 12.13, 18.33, "video_kim", ASSETS / "clips" / "kim-minwoong-cc.mp4", [[("김민석 대표 친형 ", C_WHITE), ("김민웅", C_YELLOW), (" 대표,", C_WHITE)], [("전혀 다른 ", C_WHITE), ("주장", C_YELLOW), ("을 꺼냈습니다.", C_WHITE)]]),
    (4, 18.33, 22.52, "video_kim_blur", ASSETS / "clips" / "kim-minwoong-cc.mp4", [[("“", C_WHITE), ("반지성의 극치", C_YELLOW), ("이자", C_WHITE)], [("파시즘의 등장", C_YELLOW), (" 예고”", C_WHITE)]]),
    (5, 22.52, 25.79, "video_kim_blur", ASSETS / "clips" / "kim-minwoong-cc.mp4", [[("“", C_WHITE), ("미국의 뒷배 공작", C_YELLOW), ("을", C_WHITE)], [("의심해야 한다”", C_WHITE)]]),
    (6, 25.79, 29.95, "video_kim_blur", ASSETS / "clips" / "kim-minwoong-cc.mp4", [[("트럼프의 미국·극우·보수 교회", C_YELLOW), ("가", C_WHITE)], [("결합된 설계도라는 주장.", C_WHITE)]]),
    (7, 29.95, 33.43, "doc", None, [[("하지만 이를 뒷받침할", C_WHITE)], [("구체적 근거", C_YELLOW), ("는 제시되지 않았습니다.", C_WHITE)]]),
    (8, 33.43, 36.79, "photo_han", ASSETS / "han-2026.png", [[("하루 뒤, ", C_WHITE), ("한동훈 무소속 의원", C_YELLOW), ("이", C_WHITE)], [("정면으로 받아쳤습니다.", C_WHITE)]]),
    (9, 36.79, 39.10, "photo_han_blur", ASSETS / "han-2026.png", [[("“", C_WHITE), ("한강에 미국 항공모함", C_YELLOW), ("이라도", C_WHITE)], [("와 있나 봅니다.”", C_WHITE)]]),
    (10, 39.10, 44.93, "photo_han_blur", ASSETS / "han-2026.png", [[("“", C_WHITE), ("86운동권 정치 시대 끝났다", C_YELLOW)], [("민주당·대통령 ", C_WHITE), ("답하세요", C_YELLOW), ("”", C_WHITE)]]),
    (11, 44.93, 50.75, "video_dark", ASSETS / "clips" / "assembly-drone-cc.mp4", [[("동생 ", C_WHITE), ("김민석 대표", C_YELLOW), ("는", C_WHITE)], [("대학생과 ", C_WHITE), ("대화 제안", C_YELLOW)]]),
    (12, 50.75, 52.87, "photo", ASSETS / "supreme-court-2020.jpg", [[("학생들의 주장에", C_WHITE)], [("동의하지 않을 수 있습니다.", C_WHITE)]]),
    (13, 52.87, 56.76, "photo_dark", ASSETS / "supreme-court-2020.jpg", [[("외국의 개입을 의심한다면,", C_WHITE)], [("근거부터 제시", C_YELLOW), ("해야 하지 않을까요?", C_WHITE)]]),
]

# Shorts safe-zone layout: left=46, right=940 (keep right 140px clear of Shorts buttons!)
SAFE_L = 46
SAFE_R = 940
SAFE_W = SAFE_R - SAFE_L


def fnt(path, size):
    return ImageFont.truetype(path, size)


def draw_wrapped(d, text, x, y, max_w, font, fill, line_gap=14):
    words = text.split(" ")
    lines, cur = [], ""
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


def draw_top_meta(d, date_text, tag_text, tag_col):
    # Date pill
    f_d = fnt(FONT_BD, 32)
    dw = int(d.textlength(date_text, font=f_d)) + 44
    d.rounded_rectangle((SAFE_L, 64, SAFE_L + dw, 126), radius=12, fill=(10, 14, 24, 240))
    d.rectangle((SAFE_L, 64, SAFE_L + 10, 126), fill=C_YELLOW)
    d.text((SAFE_L + 26, 95), date_text, font=f_d, fill=C_YELLOW, anchor="lm")
    if tag_text:
        f_t = fnt(FONT_BD, 28)
        tw = int(d.textlength(tag_text, font=f_t)) + 40
        tx = SAFE_L + dw + 16
        d.rounded_rectangle((tx, 66, min(SAFE_R, tx + tw), 124), radius=28, fill=tag_col)
        d.text((tx + (min(SAFE_R, tx + tw) - tx) // 2, 95), tag_text, font=f_t, fill=C_WHITE, anchor="mm")


def draw_credit(d, text):
    d.rounded_rectangle((SAFE_L, 1468, SAFE_R, 1516), radius=10, fill=(6, 9, 14, 220))
    d.text((SAFE_L + 18, 1492), text, font=fnt(FONT_RG, 24), fill=(225, 234, 246), anchor="lm")


def draw_subtitle(d, lines, progress_ratio):
    d.rounded_rectangle((SAFE_L, 1538, SAFE_R, 1768), radius=24, fill=(6, 9, 15, 240), outline=(255, 255, 255, 75), width=3)
    base_font = fnt(FONT_BD, 54)
    ys = [1653] if len(lines) == 1 else [1612, 1694]
    cx = (SAFE_L + SAFE_R) / 2
    for li, spans in enumerate(lines[:2]):
        use_f = base_font
        tw = sum(d.textlength(t, font=use_f) for t, _ in spans)
        if tw > SAFE_W - 44:
            use_f = fnt(FONT_BD, 45)
            tw = sum(d.textlength(t, font=use_f) for t, _ in spans)
        x = cx - tw / 2
        y = ys[li]
        for txt, col in spans:
            d.text((x, y), txt, font=use_f, fill=col, anchor="lm", stroke_width=2, stroke_fill=(0, 0, 0, 200))
            x += d.textlength(txt, font=use_f)
    # Bottom progress bar
    d.rectangle((0, H - 12, W, H), fill=(255, 255, 255, 45))
    d.rectangle((0, H - 12, int(W * progress_ratio), H), fill=C_YELLOW)


def draw_sns_card(d, kicker1, kicker2, kicker_col, author, date_s, quote_main, quote_sub, accent_col, is_big=False):
    # Vertically centered stage (y=420..1240)
    d.text((SAFE_L, 480), kicker1, font=fnt(FONT_BD, 50), fill=C_WHITE, stroke_width=2, stroke_fill=(0, 0, 0, 200))
    d.text((SAFE_L, 548), kicker2, font=fnt(FONT_BD, 54), fill=kicker_col, stroke_width=2, stroke_fill=(0, 0, 0, 200))
    card_top = 640
    card_bot = 1140 if quote_sub else 1080
    d.rounded_rectangle((SAFE_L, card_top, SAFE_R, card_bot), radius=28, fill=(252, 253, 255, 250))
    d.rectangle((SAFE_L, card_top, SAFE_R, card_top + 14), fill=accent_col)
    d.text((SAFE_L + 36, card_top + 48), author, font=fnt(FONT_BD, 34), fill=C_INK)
    d.text((SAFE_R - 36, card_top + 48), date_s, font=fnt(FONT_BD, 28), fill=(107, 114, 128), anchor="ra")
    d.line((SAFE_L + 36, card_top + 102, SAFE_R - 36, card_top + 102), fill=(229, 231, 235), width=2)
    f_main = fnt(FONT_BD, 46 if is_big else 39)
    cy = draw_wrapped(d, quote_main, SAFE_L + 36, card_top + 132, SAFE_W - 72, f_main, C_INK, 18)
    if quote_sub:
        draw_wrapped(d, quote_sub, SAFE_L + 36, cy + 20, SAFE_W - 72, fnt(FONT_RG, 32), (75, 85, 99), 14)


def make_photo_bg(path, center_y=0.25, brightness=0.52, blur=0):
    ph = Image.open(path).convert("RGB")
    ph = ImageOps.fit(ph, (W, H), method=Image.Resampling.LANCZOS, centering=(0.5, center_y))
    if blur > 0:
        ph = ph.filter(ImageFilter.GaussianBlur(radius=blur))
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    ph = Image.blend(dark, ph, brightness).convert("RGBA")
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for y in range(0, H, 6):
        t = y / H
        a = int(205 * (1 - t / 0.25) + 65 * (t / 0.25)) if t < 0.25 else (int(75 + 165 * ((t - 0.56) / 0.44)) if t > 0.56 else 70)
        sd.rectangle((0, y, W, y + 6), fill=(6, 9, 15, min(242, a)))
    ph.alpha_composite(scrim)
    return ph


def make_hud_png(cut_idx, mode, src_path, sub_lines, progress_ratio):
    is_video_bg = mode.startswith("video") or mode == "split"
    if is_video_bg:
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    elif mode == "doc":
        img = Image.new("RGBA", (W, H), (*C_BG, 255))
        d0 = ImageDraw.Draw(img)
        for y in range(0, H, 6):
            t = y / H
            d0.rectangle((0, y, W, y + 6), fill=(int(24*(1-t)+9*t), int(34*(1-t)+13*t), int(56*(1-t)+21*t), 255))
    elif mode == "photo":
        img = make_photo_bg(src_path, center_y=0.45, brightness=0.52, blur=0)
    elif mode == "photo_dark":
        img = make_photo_bg(src_path, center_y=0.50, brightness=0.34, blur=0)
    elif mode == "photo_han":
        img = make_photo_bg(src_path, center_y=0.16, brightness=0.66, blur=0)
    elif mode == "photo_han_blur":
        img = make_photo_bg(src_path, center_y=0.16, brightness=0.34, blur=10)

    d = ImageDraw.Draw(img, "RGBA")

    if cut_idx == 0:
        # Center yellow divider line for split-hook
        d.rectangle((W // 2 - 4, 0, W // 2 + 4, H), fill=C_YELLOW)
        draw_top_meta(d, "2026.12.24–25", "정면 충돌", (225, 29, 72, 235))
        # Thumbnail-ready hook card
        d.rounded_rectangle((SAFE_L, 960, SAFE_R, 1340), radius=30, fill=(7, 10, 17, 235), outline=C_YELLOW, width=5)
        d.rounded_rectangle((SAFE_L + 34, 998, SAFE_L + 440, 1054), radius=10, fill=C_RED)
        d.text((SAFE_L + 237, 1026), "조희대 탄핵 반대 집회 논란", font=fnt(FONT_BD, 29), fill=C_WHITE, anchor="mm")
        d.text((SAFE_L + 34, 1084), "대학생 배후가 ", font=fnt(FONT_BD, 76), fill=C_WHITE)
        w1 = d.textlength("대학생 배후가 ", font=fnt(FONT_BD, 76))
        d.text((SAFE_L + 34 + w1, 1084), "미국?", font=fnt(FONT_BD, 76), fill=C_YELLOW)
        d.text((SAFE_L + 34, 1188), "한강에 ", font=fnt(FONT_BD, 76), fill=C_WHITE)
        w2 = d.textlength("한강에 ", font=fnt(FONT_BD, 76))
        d.text((SAFE_L + 34 + w2, 1188), "항공모함", font=fnt(FONT_BD, 76), fill=C_YELLOW)
        w3 = d.textlength("항공모함", font=fnt(FONT_BD, 76))
        d.text((SAFE_L + 34 + w2 + w3, 1188), " 왔나?", font=fnt(FONT_BD, 76), fill=C_WHITE)
        draw_credit(d, "자료: 촛불행동tv(CC BY) · 엠바고(CC BY 4.0)")

    elif cut_idx == 1:
        draw_top_meta(d, "2026.12.23", "사실", (16, 185, 129, 220))
        d.rounded_rectangle((SAFE_L, 1050, SAFE_R, 1380), radius=24, fill=(10, 15, 25, 236), outline=(255, 255, 255, 50), width=2)
        d.rectangle((SAFE_L, 1050, SAFE_L + 14, 1380), fill=C_YELLOW)
        d.text((SAFE_L + 42, 1094), "전국 24개 대학 학생들 거리 행진", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "조희대 대법원장 탄핵소추에 반대하며 서울 신촌에서 여의도 국회 앞까지 도보 행진·총궐기 집회 개최", SAFE_L + 42, 1168, SAFE_W - 84, fnt(FONT_RG, 34), C_MUTED, 14)
        draw_credit(d, "자료사진: 연세대 백양로(CC BY-SA 4.0 · 실제 12.23 집회 사진 아님)")

    elif cut_idx == 2:
        draw_top_meta(d, "전국 대학 총학생회 공동행동", "주최 측 입장", (16, 185, 129, 220))
        d.rounded_rectangle((SAFE_L, 1050, SAFE_R, 1380), radius=24, fill=(10, 15, 25, 236), outline=(255, 255, 255, 50), width=2)
        d.rectangle((SAFE_L, 1050, SAFE_L + 14, 1380), fill=C_YELLOW)
        d.text((SAFE_L + 42, 1094), "“삼권분립·사법부 독립 수호”", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "민주헌정질서 수호를 위한 전국 대학 총학생회 공동행동은 “충분한 숙의 없는 탄핵소추 규탄”과 “학생들의 자발적 총의”를 강조", SAFE_L + 42, 1168, SAFE_W - 84, fnt(FONT_RG, 34), C_MUTED, 14)
        draw_credit(d, "자료영상: 국회의사당 야경 드론 (공유마당 기증저작물 · CC BY)")

    elif cut_idx == 3:
        draw_top_meta(d, "2026.12.24", "개인 주장 · 당 공식입장 아님", (225, 29, 72, 235))
        d.rounded_rectangle((SAFE_L, 1050, SAFE_R, 1380), radius=24, fill=(10, 15, 25, 236), outline=(255, 255, 255, 50), width=2)
        d.rectangle((SAFE_L, 1050, SAFE_L + 14, 1380), fill=C_RED)
        d.text((SAFE_L + 42, 1094), "김민웅 촛불행동 상임대표", font=fnt(FONT_BD, 44), fill=C_WHITE)
        draw_wrapped(d, "김민석 더불어민주당 대표의 친형. 단, 당 공식 입장이 아닌 촛불행동 상임대표 개인 SNS 발언", SAFE_L + 42, 1168, SAFE_W - 84, fnt(FONT_RG, 34), C_MUTED, 14)
        draw_credit(d, "자료영상: 촛불행동tv (2026.12.19, YouTube CC BY)")

    elif cut_idx == 4:
        draw_top_meta(d, "2026.12.23–24 페이스북", "김민웅 주장 ①", (225, 29, 72, 235))
        draw_sns_card(d, "대학생 탄핵 반대 움직임에", "“반지성 · 파시즘” 비판", C_RED_HI,
                      "김민웅 (촛불행동 상임대표)", "2026.12.23–24",
                      "“조희대가 압제의 희생물인 것처럼 떠드는 것은 반지성의 극치이자, 자유주의의 옷을 입은 파시즘의 등장을 예고하고 있다.”",
                      None, C_RED)
        draw_credit(d, "출처: 김민웅 SNS 원문 발췌 (뉴시스·데일리안 2026.12.25–26)")

    elif cut_idx == 5:
        draw_top_meta(d, "2026.12.24 페이스북", "김민웅 주장 ②", (225, 29, 72, 235))
        draw_sns_card(d, "이어서 꺼낸 한 문장", "“미국의 뒷배 공작 의심”", C_YELLOW,
                      "김민웅 (촛불행동 상임대표)", "2026.12.24",
                      "“미국의 뒷배 공작을 의심해야 한다.”",
                      "“대학생들의 조희대 탄핵 규탄 움직임도 이런 틀 안에서 작동하고 있다”", C_RED, is_big=True)
        draw_credit(d, "출처: 김민웅 페이스북 (뉴시스 2026.12.26 · 매일신문 12.25)")

    elif cut_idx == 6:
        draw_top_meta(d, "2026.12.24 페이스북", "김민웅 주장 ③", (225, 29, 72, 235))
        draw_sns_card(d, "김민웅 대표가 지목한", "‘정권 전복 설계도’ 주장", C_RED_HI,
                      "김민웅 (촛불행동 상임대표)", "2026.12.24",
                      "“이재명 정부 전복 음모를 끊임없이 추진해 온 트럼프의 미국, 미국의 극우세력, 보수 기득권 한국교회가 결합된 설계도라는 점을 인식해야 한다.”",
                      None, C_RED)
        draw_credit(d, "출처: 김민웅 페이스북 원문 발췌 (뉴시스 2026.12.26 보도)")

    elif cut_idx == 7:
        draw_top_meta(d, "알고 보니 확인", "근거 검증", (16, 185, 129, 220))
        d.rounded_rectangle((SAFE_L, 540, SAFE_R, 1140), radius=30, fill=(15, 23, 42, 250), outline=C_YELLOW, width=5)
        cx = (SAFE_L + SAFE_R) // 2
        d.text((cx, 630), "미국 개입 의혹 · 근거 확인 결과", font=fnt(FONT_BD, 34), fill=C_YELLOW, anchor="mm")
        d.text((cx, 740), "구체적 근거·물증", font=fnt(FONT_BD, 66), fill=C_WHITE, anchor="mm")
        d.text((cx, 826), "제시되지 않음", font=fnt(FONT_BD, 66), fill=C_YELLOW, anchor="mm")
        draw_wrapped(d, "뉴시스·매일신문 등 복수 언론 모두 “미국의 뒷배 공작 주장을 뒷받침할 구체적인 근거는 제시하지 않았다”고 보도", SAFE_L + 50, 920, SAFE_W - 100, fnt(FONT_RG, 33), C_MUTED, 14)
        draw_credit(d, "출처: 뉴시스(2026.12.26) · 매일신문(2026.12.25) 확인")

    elif cut_idx == 8:
        draw_top_meta(d, "2026.12.25 19:12", "정면 반박", (37, 99, 235, 235))
        d.rounded_rectangle((SAFE_L, 1080, SAFE_R, 1380), radius=24, fill=(10, 15, 25, 236), outline=(96, 165, 250, 120), width=2)
        d.rectangle((SAFE_L, 1080, SAFE_L + 14, 1380), fill=C_BLUE_HI)
        d.text((SAFE_L + 42, 1124), "한동훈 무소속 국회의원", font=fnt(FONT_BD, 46), fill=C_WHITE)
        draw_wrapped(d, "페이스북 제목: “민주당. 한강에 미국 항공모함이라도 와 있나요”", SAFE_L + 42, 1200, SAFE_W - 84, fnt(FONT_BD, 35), C_YELLOW, 14)
        draw_credit(d, "자료사진: 엠바고 (2026.6.4, CC BY 4.0)")

    elif cut_idx == 9:
        draw_top_meta(d, "2026.12.25 19:12 페이스북", "한동훈 반박 ①", (37, 99, 235, 235))
        draw_sns_card(d, "‘미국 뒷배 공작’ 주장에", "한동훈의 정면 반박", C_BLUE_HI,
                      "한동훈 (무소속 국회의원)", "2026.12.25 19:12",
                      "“‘한강에 미국 항공모함’이라도 와 있나 봅니다.”",
                      "“학생들의 자발적인 대법원장 탄핵 반대 목소리를 두고 ‘미국의 뒷배 공작’이란다.”", C_BLUE, is_big=True)
        draw_credit(d, "출처: 한동훈 페이스북 원문 (뉴시스 2026.12.26 · 매일신문 12.25)")

    elif cut_idx == 10:
        draw_top_meta(d, "2026.12.25 19:12 페이스북", "한동훈 반박 ②", (37, 99, 235, 235))
        draw_sns_card(d, "“86운동권 시대 끝났다”", "민주당·대통령 입장 촉구", C_YELLOW,
                      "한동훈 (무소속 국회의원)", "2026.12.25 19:12",
                      "“부끄러운 줄 모르고 이런 망상까지 하는 걸 보니, 86운동권 정치의 시대는 분명 끝났다.”",
                      "“민주당 답하세요, 이재명 대통령 답하세요.”", C_BLUE)
        draw_credit(d, "출처: 한동훈 페이스북 원문 (뉴시스 2026.12.26 · 매일신문 12.25)")

    elif cut_idx == 11:
        draw_top_meta(d, "입장 구분 필수", "형제 엇갈린 태도", (16, 185, 129, 220))
        # Centered brother comparison cards
        d.rounded_rectangle((SAFE_L, 510, SAFE_R, 790), radius=24, fill=(36, 14, 24, 240), outline=(225, 29, 72, 180), width=3)
        d.rectangle((SAFE_L, 510, SAFE_L + 14, 790), fill=C_RED)
        d.text((SAFE_L + 42, 550), "형 · 김민웅 촛불행동 상임대표 (개인 주장)", font=fnt(FONT_BD, 32), fill=(253, 164, 175))
        draw_wrapped(d, "“반지성의 극치 · 미국의 뒷배 공작 의심”", SAFE_L + 42, 616, SAFE_W - 84, fnt(FONT_BD, 40), C_WHITE, 14)

        d.rounded_rectangle((SAFE_L, 840, SAFE_R, 1170), radius=24, fill=(8, 52, 42, 240), outline=(52, 211, 153, 190), width=3)
        d.rectangle((SAFE_L, 840, SAFE_L + 14, 1170), fill=C_GREEN)
        d.text((SAFE_L + 42, 882), "동생 · 김민석 더불어민주당 대표 (당 공식 태도)", font=fnt(FONT_BD, 32), fill=(110, 231, 183))
        draw_wrapped(d, "“굉장히 의미 있는 문제 제기” · 소통 부족 인정 및 대학생 대화 공개 제안", SAFE_L + 42, 948, SAFE_W - 84, fnt(FONT_BD, 39), C_WHITE, 14)
        draw_credit(d, "자료영상: 국회의사당(CC BY) · 조선일보·대구MBC 보도 확인")

    elif cut_idx == 12:
        draw_top_meta(d, "알고 보니 정리", "채널 의견", (51, 65, 85, 235))
        d.rounded_rectangle((SAFE_L, 1020, SAFE_R, 1380), radius=24, fill=(10, 15, 25, 236), outline=(255, 255, 255, 50), width=2)
        d.rectangle((SAFE_L, 1020, SAFE_L + 14, 1380), fill=C_YELLOW)
        d.text((SAFE_L + 42, 1064), "비판과 의심의 경계", font=fnt(FONT_BD, 46), fill=C_WHITE)
        draw_wrapped(d, "대학생들의 탄핵 반대 주장에 찬성할 수도, 반대할 수도 있습니다. 그러나 ‘외국 세력 개입’이라는 중대한 의혹은 차원이 다릅니다.", SAFE_L + 42, 1138, SAFE_W - 84, fnt(FONT_RG, 34), C_MUTED, 14)
        draw_credit(d, "자료사진: 서울연구원 대법원 청사 (2020.6.20, CC BY 4.0)")

    elif cut_idx == 13:
        draw_top_meta(d, "알고 보니 · 2026.12.26", None, (0, 0, 0, 0))
        d.rounded_rectangle((SAFE_L, 540, SAFE_R, 1120), radius=30, fill=(12, 17, 27, 242), outline=C_YELLOW, width=5)
        cx = (SAFE_L + SAFE_R) // 2
        d.text((cx, 640), "사실 · 주장 · 반론을 확인한 뒤 남는 질문", font=fnt(FONT_BD, 32), fill=C_YELLOW, anchor="mm")
        d.text((cx, 760), "외국의 개입을 의심한다면,", font=fnt(FONT_BD, 58), fill=C_WHITE, anchor="mm")
        d.text((cx, 852), "근거부터 제시해야", font=fnt(FONT_BD, 62), fill=C_YELLOW, anchor="mm")
        d.text((cx, 944), "하지 않을까요?", font=fnt(FONT_BD, 58), fill=C_WHITE, anchor="mm")
        draw_credit(d, "알고 보니 · 해설 음성: Gemini 3.8 Flash TTS (Zephyr)")

    draw_subtitle(d, sub_lines, progress_ratio)
    return img


def render():
    seg_files = []
    kim_clip = str(ASSETS / "clips" / "kim-minwoong-cc.mp4")
    han_img = str(ASSETS / "han-2026.png")

    for ci, st, en, mode, src, sub_lines in CUTS:
        dur = round(en - st, 3)
        hud_png = BUILD / f"hud_{ci:02d}.png"
        make_hud_png(ci, mode, src, sub_lines, min(1.0, en / TOTAL_DUR)).save(hud_png)
        seg_mp4 = BUILD / f"seg_{ci:02d}.mp4"

        if mode == "split":
            # Left half: Kim Min-woong CC BY video centered on face; Right half: Han 2026 photo; Overlay HUD
            fc = (
                "[0:v]scale=-2:1920,crop=540:1920:(iw-540)/2:0,eq=brightness=-0.10[L];"
                "[1:v]scale=540:1920:force_original_aspect_ratio=increase,crop=540:1920:0:0,eq=brightness=-0.08[R];"
                "[L][R]hstack=inputs=2[bg];"
                "[bg][2:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            )
            cmd = [
                FFMPEG, "-y",
                "-stream_loop", "-1", "-i", kim_clip,
                "-loop", "1", "-i", han_img,
                "-loop", "1", "-i", str(hud_png),
                "-t", f"{dur:.3f}",
                "-filter_complex", fc, "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS), "-pix_fmt", "yuv420p", str(seg_mp4)
            ]
        elif mode == "video":
            fc = "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=brightness=-0.16[bg];[bg][1:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            cmd = [
                FFMPEG, "-y", "-stream_loop", "-1", "-i", str(src),
                "-loop", "1", "-i", str(hud_png), "-t", f"{dur:.3f}",
                "-filter_complex", fc, "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS), "-pix_fmt", "yuv420p", str(seg_mp4)
            ]
        elif mode == "video_dark":
            fc = "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=brightness=-0.32[bg];[bg][1:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            cmd = [
                FFMPEG, "-y", "-stream_loop", "-1", "-i", str(src),
                "-loop", "1", "-i", str(hud_png), "-t", f"{dur:.3f}",
                "-filter_complex", fc, "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS), "-pix_fmt", "yuv420p", str(seg_mp4)
            ]
        elif mode == "video_kim":
            # Center on Kim Min-woong's face and crop out bottom donation ticker
            fc = "[0:v]scale=-2:2260,crop=1080:1920:(iw-1080)/2:40,eq=brightness=-0.14[bg];[bg][1:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            cmd = [
                FFMPEG, "-y", "-stream_loop", "-1", "-i", str(src),
                "-loop", "1", "-i", str(hud_png), "-t", f"{dur:.3f}",
                "-filter_complex", fc, "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS), "-pix_fmt", "yuv420p", str(seg_mp4)
            ]
        elif mode == "video_kim_blur":
            fc = "[0:v]scale=-2:2260,crop=1080:1920:(iw-1080)/2:40,boxblur=16:3,eq=brightness=-0.34[bg];[bg][1:v]overlay=0:0:format=auto,fps=30,format=yuv420p[out]"
            cmd = [
                FFMPEG, "-y", "-stream_loop", "-1", "-i", str(src),
                "-loop", "1", "-i", str(hud_png), "-t", f"{dur:.3f}",
                "-filter_complex", fc, "-map", "[out]", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-r", str(FPS), "-pix_fmt", "yuv420p", str(seg_mp4)
            ]
        else:
            cmd = [
                FFMPEG, "-y", "-loop", "1", "-t", f"{dur:.3f}", "-i", str(hud_png),
                "-vf", f"fps={FPS},format=yuv420p", "-an",
                "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", str(seg_mp4)
            ]

        subprocess.run(cmd, check=True, capture_output=True)
        seg_files.append(seg_mp4)
        print(f"[CUT {ci+1:02d}/14] {mode:14s} {st:5.2f}~{en:5.2f}s ({dur:.2f}s)")

    concat_txt = BUILD / "concat.txt"
    with open(concat_txt, "w", encoding="utf-8") as f:
        for p in seg_files:
            f.write(f"file '{str(p).replace(chr(92), '/')}'\n")

    voice_wav = ASSETS / "audio" / "voice-mix.wav"
    cmd_final = [
        FFMPEG, "-y",
        "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-i", str(voice_wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest",
        str(OUT_MP4)
    ]
    subprocess.run(cmd_final, check=True, capture_output=True)
    print(f"\n[DONE] Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)")


if __name__ == "__main__":
    render()
