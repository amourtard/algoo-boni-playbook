from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess
import wave

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = r"C:\Program Files\VMS\ffmpeg.exe"
FONT = r"C:\Windows\Fonts\malgunbd.ttf"
EPISODES = {
    "cabinet": (
        "내각 구성 검증", "#F9D54A",
        [
            (0, "2년째 미완성?", "이재명 정부 내각", "최초 구성 날짜부터 확인", "검증 대상 · 온라인 주장"),
            (5.1, "2025.09.15", "1기 내각 구성 완료", "최교진 교육부 · 원민경 여성가족부", "연합뉴스 · 2025.09.15"),
            (15.5, "2026.11.23", "후임 후보자 4명 지명", "외교 · 통일 · 행안 · 문체", "청와대 브리핑 · 2026.11.23"),
            (26.5, "2026.12.14", "한준호 · 강유정", "행정안전부 · 문화체육관광부", "비즈니스포스트 · 2026.12.14"),
            (30.0, "2026.12.17", "임웅순 임명안 재가", "외교부 장관", "헤럴드경제 · 2026.12.17"),
            (34.2, "2026.12.18", "홍익표 보고서 기한", "통일부 후보자 청문보고서 재송부", "연합뉴스 · 2026.12.16"),
            (39.2, "날짜가 다르다", "최초 구성은 2025년 9월", "후임 인선은 자리별로 확인", "청와대 브리핑 · 연합뉴스"),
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
    voice = folder / "voice.wav"
    with wave.open(str(voice), "rb") as audio:
        duration = audio.getnframes() / audio.getframerate()

    entries = []
    for index, (start, display, headline, detail, source) in enumerate(frames):
        image = Image.new("RGB", (1080, 1920), "#10192A")
        draw = ImageDraw.Draw(image)

        def label(x, y, content, size, color, width=870, anchor="lm"):
            font = ImageFont.truetype(FONT, size)
            while draw.textlength(content, font=font) > width:
                size -= 2
                font = ImageFont.truetype(FONT, size)
            draw.text((x, y), content, font=font, fill=color, anchor=anchor)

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
    output = folder / f"algoo-boni-{name}-review.mp4"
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
