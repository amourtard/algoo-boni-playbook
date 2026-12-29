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
