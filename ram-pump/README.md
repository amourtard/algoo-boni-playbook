수격펌프 3초 무음 만화 시안. npm install --no-save playwright-core @ffmpeg-installer/ffmpeg 후 Chrome 설치 환경에서 node render.cjs 실행. review.html에서 검수. 압력과 물의 이동은 의인화한 연출.

## 수격펌프 본편 · 무음 검수
episode.html을 Chrome에서 연다. episode.js, style-reference.png, valley.png가 같은 폴더에 있어야 한다. 36초 12컷, 원화 3장과 캔버스 애니메이션. AI 생성 재연 삽화, 음성 없음. Zephyr 녹음과 최종 렌더링 전 단계. 기존 review.html은 이전 3초 캐릭터 시안이다.
- 소재 찾기 참고 영상 https://youtube.com/watch?v=yO0TbEwSYbM 및 https://youtube.com/watch?v=YXSSZ0aBkPU
- 원리 검증 https://content.ces.ncsu.edu/hydraulic-ram-pumps
- 특정 양정 수치는 사용하지 않았다. 단면도는 밸브 작동 순서 설명용이며 실제 유량과 압력을 계산한 결과는 아니다.
- Chrome과 playwright-core가 있으면 node proof.cjs로 검수 동작을 확인한다.

## 실시간 물 애니메이션 개정판
episode.html은 dry.png와 hills.png의 마른 토출구에 water.js가 물줄기, 낙하 입자, 파문을 그린다. 외관은 2D 원화이고 유체는 시간 기반 연출이다. 재생 속도와 1/30초 이동을 지원한다. 기존 버전은 original.html이다.
8.8~28.3초 내부 단면은 cutaway.png에 water.js의 paintedSection으로 수면, 압력파, 밸브를 그린다.

## 물·낙차·압력 표시 수정판 (2026-12-29)
- 토출 물보라는 style-reference.png에서 떼어 낸 12장 반복 그림 splash.webp, 폭포와 계곡물은 valley.png에서 만든 valley-flow.webp를 쓴다. 두 파일은 `python make-water.py`(numpy, Pillow)로 다시 만든다.
- 2~4번 컷은 폭포에서 펌프로 내려가는 취수관이 보이는 valley.png를 쓴다. 3번 컷에 물 입구와 펌프의 높이 차를 표시하고, 4번 컷은 비탈 장면 뒤에 단면도로 넘어간다.
- 압력 색은 배수 밸브에서 시작해 관을 거슬러 퍼지고, 송수 밸브가 열릴 때만 그 위로 올라간다. 색과 속도는 설명용이다.

## 발명 이야기판 v2 · 무음 검수 (2026-12-29)
- 검수: episode-v2.html (film.js, water.js). 70.4초 15컷. 이전 36초판은 episode.html에 그대로 둔다.
- 참고 영상 yO0TbEwSYbM에서 가져온 것은 '문제가 생길 때마다 부품을 하나씩 붙인다'는 설명 방식과 계속 움직이는 카메라다. 대본, 장소, 구도, 장치 모양, 색은 새로 만들었고 참고 영상의 그림·음원·수치(45m, 30배 등)는 쓰지 않았다. 수도꼭지, 한자 풀이 컷은 우리 편에만 있다.
- 화면 틀과 검수 페이지는 short-kim-han-rally, short-2019do13328의 형식(상단 배지, 노란 강조 자막 상자, 하단 진행 막대, 컷 카드)을 따른다.
- 원리 확인: NC State Extension. 송수 밸브가 닫힐 때 생기는 약한 부압으로 배수 밸브가 다시 열린다는 점, 송수량이 양정/낙차에 반비례한다는 점을 반영했다. 수도관 '쿵' 소리 비유는 이 자료에 없는 일반 수격 현상 설명이다.
- rig-bg.webp, metal.webp, water-tile.webp는 `python make-rig-bg.py`로 다시 만든다.
- 배수 밸브 물은 0.8초 동안 세지다가 닫히며 끊기는 1.4초 박자다(14·15번 컷). 1·12번 컷의 작은 물보라도 '쿵' 박자에 맞춰 끊긴다. spill.webp와 valley-dry.webp는 `python make-spill.py`로 다시 만든다. 박자와 양은 설명용이다.
- 외부 평가 반영: 마당 수도 컷은 기존 원화 조각(한옥 벽·관·놋쇠 부품)으로 다시 구성했다(`python make-faucet.py` → faucet-bg/pipe/neck.webp, foam.webp). 배수 물줄기는 비대칭, 관 속 물결은 관 방향을 따라 흐른다. 자막 상자 아래 끝은 y=756(960 기준)으로 올렸다. 길이 70.4초는 유지했다.
- 송수·배수 밸브는 경첩 문짝(어두운 턱은 고정, 노란 문짝만 움직임)으로 그린다. 하단 진행바는 본편 화면에서 뺐고 재생 위치는 검수 페이지 조작부에서 본다.

## 음성 적용판 (2026-12-29)
- Google AI Studio Gemini 3.8 Flash TTS, 단일 화자 Zephyr, 스타일 지시 없음. 원본 audio/zephyr-raw.wav(76.45초), 적용본 audio/voice-mix.wav(1.18배, 66.1초, 약 -16.5 LUFS). WAV는 Git에 올리지 않는다.
- 대본은 script.txt. 컷 시각은 `python ../style-kit/voice.py`로 다시 잰다. 받아쓰기로 빠진 문장이 없음을 확인했다. 억양은 사람이 듣고 확인해야 한다.
- 배수 물은 한 줄기 궤적(jet)으로, 수도 장면은 나무 물통으로, 공기통은 바닥이 트인 T자 이음으로 다시 그렸다. `python make-stream.py` → stream.webp, tub.webp. spill.webp는 쓰지 않는다.
- 화면 안내 문구는 뺐다. AI 사용 표시는 게시할 때 설명란과 게시 설정에 넣는다.
- 이 톤의 공용 코드와 가이드: ../style-kit/GUIDE.md
- 최종 영상: algoo-boni-ram-pump.mp4 (로컬 보관, 1080×1920, 30fps, 66.1초, 75.1MB). 이 폴더에서 `node ../style-kit/render.cjs episode-v2.html algoo-boni-ram-pump.mp4 audio/voice-mix.wav`로 다시 만든다. 게시 전.
- 게시 전 할 일: 수도관 '쿵' 소리 비유의 출처 추가, 설명란 AI 사용 표시.
