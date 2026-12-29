"""녹음 정리. 편 폴더에서: python ../style-kit/voice.py
읽음: script.txt(컷마다 한 줄), audio/zephyr-raw.wav  /  만듦: audio/voice-mix.wav, audio/cuts.json
1.18배(음높이 유지), -16 LUFS로 맞추고 컷 시작 시각과 받아쓰기를 보여 준다. 다른 빠르기: python voice.py 1.22"""
import difflib, json, re, subprocess, sys, wave
import numpy as np, imageio_ffmpeg
from faster_whisper import WhisperModel
sys.stdout.reconfigure(encoding='utf8')
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.18
LEAD, TAIL = .12, 1.3   # 말보다 컷이 먼저 바뀌는 시간, 마지막 말 뒤 여운
RAW = 'audio/zephyr-raw.wav'
lines = [l.strip() for l in open('script.txt', encoding='utf8') if l.strip()]
w = wave.open(RAW); sr = w.getframerate(); x = np.frombuffer(w.readframes(-1), np.int16).reshape(-1, w.getnchannels())[:, 0] / 32768
n = sr // 100; loud = np.sqrt((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1)) > .006
starts, quiet = [], 0   # 0.3초 이상 쉰 뒤 말이 시작되는 때
for i, v in enumerate(loud):
    if v and quiet >= 30: starts.append(i / 100)
    quiet = 0 if v else quiet + 1
model = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=8)
seg, _ = model.transcribe(np.interp(np.arange(0, len(x), sr / 16000), np.arange(len(x)), x).astype(np.float32), language='ko', word_timestamps=True)
clean = lambda s: re.sub(r'[^가-힣0-9a-zA-Z]', '', s)
heard, when = '', []
for s in seg:
    for q in s.words:
        k = clean(q.word); heard += k; when += [q.start + (q.end - q.start) * j / max(1, len(k)) for j in range(len(k))]
want = ''.join(map(clean, lines)); m = difflib.SequenceMatcher(None, want, heard, autojunk=False); place = {}
for b in m.get_matching_blocks():
    for j in range(b.size): place[b.a + j] = when[b.b + j]
cuts, p = [], 0
for i, l in enumerate(lines):
    near = next((place[j] - .12 * (j - p) for j in range(p, p + len(clean(l))) if j in place), None)
    if i and near is None: sys.exit(f'{i + 1}번째 줄을 녹음에서 찾지 못했습니다: {l}')
    t = 0 if not i else min(starts, key=lambda s: abs(s - near)); cuts.append(0 if not i else round(t / SPEED - LEAD, 2)); p += len(clean(l))
end = round(len(x) / sr / SPEED + TAIL, 1)
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-v', 'error', '-i', RAW, '-af', f'atempo={SPEED},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad=whole_dur={end}', '-t', str(end), '-ac', '1', 'audio/voice-mix.wav'], check=True)
json.dump({'speed': SPEED, 'duration': end, 'cuts': cuts}, open('audio/cuts.json', 'w'))
for t, l in zip(cuts, lines): print(f'{t:6.2f}  {l}')
print('전체 길이', end, '초')
if cuts != sorted(set(cuts)): print('!! 컷 시각이 겹칩니다. 녹음에 빠진 문장이 없는지 확인하세요.')
for op, a, b, d, e in m.get_opcodes():
    if op != 'equal': print(f'다르게 들린 곳: 대본 "{want[a:b]}" / 받아쓰기 "{heard[d:e]}"')
