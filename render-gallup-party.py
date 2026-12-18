from pathlib import Path
import subprocess
import wave

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent / "ep-poll"
FFMPEG = r"C:\Program Files\VMS\ffmpeg.exe"
FONT = r"C:\Windows\Fonts\malgunbd.ttf"
NAVY = "#101827"
WHITE = "#F2F6FC"
MUTED = "#AABAD2"
RED = "#FF7E82"
BLUE = "#76B8FF"
GOLD = "#FFDA6B"
STAGES = [0, 4.65, 9.7, 18.2, 29.5, 39.4]


def render_card(index, photo):
    background = Image.new("RGB", (1080, 1920), NAVY)
    has_photo = index in (0, 1, 4, 5)
    if has_photo:
        backdrop = ImageOps.fit(photo, background.size)
        background = Image.blend(backdrop, background, 0.48)
    draw = ImageDraw.Draw(background)

    def label(text, x, y, size, color=WHITE, anchor="lm", width=900):
        font = ImageFont.truetype(FONT, size)
        while draw.textlength(text, font=font) > width:
            size -= 2
            font = ImageFont.truetype(FONT, size)
        draw.text((x, y), text, font=font, fill=color, anchor=anchor)

    draw.rounded_rectangle((52, 96, 958, 278), 24, fill=NAVY)
    label("알고 보니", 78, 150, 54, GOLD)
    label("한국갤럽 12월 3주 정당 지지도", 78, 231, 41)
    draw.rectangle((74, 316, 958, 323), fill="#394862")
    draw.rectangle((74, 316, 74 + 884 * (index + 1) / len(STAGES), 323), fill=GOLD)
    draw.rounded_rectangle((54, 415, 971, 1338), 32, fill=NAVY)

    if index in (0, 1):
        label("수치상 첫 역전" if index == 1 else "33 대 32", 510, 560, 111, GOLD, "mm")
        for x, name, value, color in [(301, "국민의힘", "33%", RED), (724, "더불어민주당", "32%", BLUE)]:
            label(name, x, 791, 48, color, "mm", 385)
            label(value, x, 949, 139, color, "mm", 385)
        label("격차 1%p · 오차범위 안", 510, 1170, 53, WHITE, "mm")
    elif index == 2:
        label("1%p 차이", 510, 650, 150, GOLD, "mm")
        label("표본오차 ±3.1%p", 510, 883, 75, WHITE, "mm")
        label("95% 신뢰수준 · 양당 접전", 510, 1090, 51, MUTED, "mm")
    elif index == 3:
        label("같은 조사, 최근 3주", 89, 497, 60)
        xs = [252, 536, 819]
        for value in range(25, 41, 5):
            y = 1120 - (value - 25) * 33
            draw.line((149, y, 897, y), fill="#34445F", width=2)
            label(str(value), 98, y, 32, MUTED)
        for values, color, name, y_key in [([28, 30, 33], RED, "국민의힘", 1268),
                                           ([37, 34, 32], BLUE, "더불어민주당", 1310)]:
            points = [(x, 1120 - (value - 25) * 33) for x, value in zip(xs, values)]
            draw.line(points, fill=color, width=9)
            for j, ((x, y), value) in enumerate(zip(points, values)):
                draw.ellipse((x-12, y-12, x+12, y+12), fill=color)
                dy = 53 if (j < 2 and color == RED) or (j == 2 and color == BLUE) else -50
                label(f"{value}%", x, y+dy, 47, color, "mm")
            label(name, 162, y_key, 36, color)
        for j, x in enumerate(xs):
            label(f"12월 {j + 1}주", x, 1218, 36, WHITE, "mm")
    elif index == 4:
        label("전국 1,004명", 510, 590, 102, GOLD, "mm")
        label("12월 15~17일 · 전화면접", 510, 813, 61, WHITE, "mm")
        label("무당층 28%", 510, 1042, 88, WHITE, "mm")
        label("응답률 12.0%", 510, 1215, 49, MUTED, "mm")
    else:
        label("33% vs 32%", 510, 688, 112, GOLD, "mm")
        label("다음 조사에서도", 510, 925, 75, WHITE, "mm")
        label("이 흐름이 이어질까?", 510, 1080, 72, WHITE, "mm")
    draw.rounded_rectangle((53, 1375, 970, 1528), 18, fill=NAVY)
    label("한국갤럽 데일리 오피니언 제687호", 79, 1420, 34, MUTED)
    if has_photo:
        label("AI 재연 이미지", 79, 1483, 32)
    return background


def main():
    with Image.open(ROOT / "assembly.png") as source:
        photo = source.convert("RGB")
    with wave.open(str(ROOT / "voice.wav"), "rb") as voice:
        duration = voice.getnframes() / voice.getframerate()
    listing = []
    for index, start in enumerate(STAGES):
        filename = f"card-{index:02d}.png"
        render_card(index, photo).save(ROOT / filename)
        end = STAGES[index + 1] if index + 1 < len(STAGES) else duration
        listing.extend([f"file '{filename}'", f"duration {end - start:.4f}"])
    listing.append(f"file '{filename}'")
    (ROOT / "frames.txt").write_text("\n".join(listing) + "\n", encoding="ascii")
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "frames.txt",
         "-i", "voice.wav", "-vf", "fps=30", "-af", "loudnorm=I=-16:TP=-1.5:LRA=8",
         "-t", str(duration), "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
         "-pix_fmt", "yuv420p", "-threads", "4", "-c:a", "aac", "-b:a", "192k",
         "-ar", "48000", "-movflags", "+faststart", "algoo-boni-gallup-33-32-review.mp4"],
        cwd=ROOT, check=True,
    )


if __name__ == "__main__":
    main()
