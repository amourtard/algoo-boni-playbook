from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import wave

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = r"C:\Program Files\VMS\ffmpeg.exe"
FONT = r"C:\Windows\Fonts\malgunbd.ttf"
EPISODES = {
    "cabinet": (
        "교육부 장관 공석", "#F9D54A",
        [
            (0, "수능 사흘 뒤 사퇴", "교육부 장관의 빈자리", "지금 누가 맡고 있을까?", "연합뉴스 · 2026.11.22"),
            (8.9, "11월 22일", "최교진 장관 면직", "수능 관리 혼란 뒤 사의", "연합뉴스 · 매일신문 · 2026.11.22"),
            (18.6, "장관 직무대행", "최은옥 교육부 차관", "교육부 공식 보도자료에서 확인", "교육부 · 2026.12.03"),
            (25.6, "12월 16일", "후임 공석 이어져", "교육부 장관 자리 한 달 가까이 공석", "더팩트 · 2026.12.16"),
            (33.9, "2025년 9월", "첫 내각 구성 완료", "이후 최교진 장관이 물러나며 공석", "연합뉴스 · 2025.09.15 및 2026.11.22"),
        ],
    ),
    "k-bonus": (
        "전 국민 현금 지원 검증", "#76E1BF",
        [
            (0, "전 국민 현금?", "지지율 20%대 기사", "국민배당은 언제 처음 나왔나", "조선일보 · 2026.12.18"),
            (8.0, "2026.11.30", "김민석이 공개 제안", "반도체 초과세수 → 국민배당·K보너스", "연합뉴스 · 한겨레 · 2026.11.30"),
            (18.2, "2026.12.17", "현금 지급도 검토", "권칠승 정책위의장 · 당 유튜브", "한국경제 · 2026.12.17"),
            (27.4, "야당 반응", "총선용 선심 정책 비판", "국민의힘", "한국경제TV · 2026.12.17"),
            (31.2, "구상은 11월부터", "11.30 → 12.17 → 12.18", "공개 제안 → 현금 언급 → 단독 보도", "연합뉴스 · 한국경제 · 조선일보"),
            (38.0, "얼마? 언제?", "지급액·지급일", "확정 발표 확인 안 됨", "2026.12.18 오전 확인 기준"),
            (45.6, "현재 확인 단계", "여당 제안 · 지급 방식 검토", "국민배당과 K보너스", "한국경제 · 조선일보"),
        ],
    ),
}


def render(name):
    topic, accent, frames = EPISODES[name]
    folder = ROOT / f"ep-{name}"
    voice = folder / ("voice-v2.wav" if name == "cabinet" else "voice.wav")
    with wave.open(str(voice), "rb") as audio:
        duration = audio.getnframes() / audio.getframerate()

    with Image.open(ROOT / "ep-cabinet" / "broll-source.png") as diptych:
        mid = diptych.width // 2
        left, right = (0, mid) if name == "cabinet" else (mid, diptych.width)
        photo = diptych.crop((left + 2, 0, right - 2, diptych.height))

    entries = []
    for index, (start, display, headline, detail, source) in enumerate(frames):
        image = Image.new("RGB", (1080, 1920), "#10192A")
        show_photo = index % 2 == 0
        if show_photo:
            offset_x = 0.25 if index == 0 else 0.68
            backdrop = ImageOps.fit(photo, image.size, centering=(offset_x, 0.49))
            image = Image.blend(backdrop, image, 0.33)
        draw = ImageDraw.Draw(image)

        def label(x, y, content, size, color, width=870, anchor="lm"):
            font = ImageFont.truetype(FONT, size)
            while draw.textlength(content, font=font) > width:
                size -= 2
                font = ImageFont.truetype(FONT, size)
            draw.text((x, y), content, font=font, fill=color, anchor=anchor)

        if show_photo:
            draw.rounded_rectangle((58, 90, 810, 273), radius=24, fill="#10192A")
            draw.rounded_rectangle((55, 536, 983, 724), radius=24, fill="#10192A")
            draw.rounded_rectangle((58, 1379, 965, 1516), radius=18, fill="#10192A")
            label(77, 1490, "AI 재연 이미지", 30, "#FBFBFB")
        else:
            for y in range(240, 1650, 86):
                draw.line((0, y, 1080, y), fill="#172238")
        draw.rectangle((0, 0, 1080, 10), fill=accent)
        label(77, 151, "알고 보니", 58, accent)
        label(77, 236, topic, 44, "#DBE5F3")
        draw.rectangle((77, 315, 960, 322), fill="#35425A")
        draw.rectangle((77, 315, 77 + 883 * (index + 1) / len(frames), 322), fill=accent)
        label(77, 630, display, 126, accent)
        draw.rounded_rectangle((76, 788, 964, 1192), radius=24, fill="#202D45")
        draw.rectangle((76, 817, 83, 1162), fill=accent)
        label(112, 909, headline, 71, "#FFFFFF", width=812)
        label(112, 1060, detail, 52, "#D8E6F3", width=812)
        label(77, 1440, source, 32, "#BBC8D9")
        filename = f"card-{index:02d}.png"
        image.save(folder / filename)
        end = frames[index + 1][0] if index + 1 < len(frames) else duration
        entries.extend([f"file '{filename}'", f"duration {end - start:.4f}"])

    entries.append(f"file '{filename}'")
    (folder / "frames.txt").write_text("\n".join(entries) + "\n", encoding="ascii")
    output = folder / f"algoo-boni-{name}-review-v2.mp4"
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", "frames.txt",
         "-i", "voice.wav", "-vf", "fps=30", "-af", "loudnorm=I=-16:TP=-1.5:LRA=8",
         "-t", str(duration), "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
         "-pix_fmt", "yuv420p", "-threads", "4", "-c:a", "aac", "-b:a", "192k",
         "-ar", "48000", "-movflags", "+faststart", str(output)],
        cwd=folder, check=True,
    )
    print(output)


if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(render, EPISODES))
