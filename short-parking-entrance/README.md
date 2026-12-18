# 주차장 출구를 막은 차, 이제 견인될까?

[공개 쇼츠](https://youtube.com/shorts/iXt8KslZvzA) · 2026-12-18 · 63.1초

| 파일 | 내용 |
| --- | --- |
| [script.md](script.md) | 기획, 수정 대본, 법령 출처, 음성 제작 및 게시 기록 |
| [assets.md](assets.md) | 이미지 생성 지시, 원본 위치, 실제 녹음 문장과 WAV 편집 지점 |
| [cuts.json](cuts.json) | 공개본 14컷의 시각, 이미지, 자막과 강조 설정 |
| [draw.ps1](draw.ps1) | 이미지 자르기, 흑백 처리와 큰 자막을 포함한 Windows 카드 생성 |
| [build.ps1](build.ps1) | 카드 생성 및 FFmpeg 인코딩 |

## 재렌더링

Windows PowerShell에서 실행한다. 작업 폴더에 `grid.png`, `tow.png`, `parking-entrance-story-mix.wav`를 준비한다. 소스 위치는 [assets.md](assets.md)에 있다. FFmpeg 설치 경로가 PATH에 있으면 `-Ffmpeg` 옵션은 생략한다.

```powershell
.\short-parking-entrance\build.ps1 -WorkDirectory 'C:\workspace\algoo-boni-parking-render' -Ffmpeg 'C:\path\to\ffmpeg.exe'
```

출력은 작업 폴더의 `algoo-boni-parking-entrance.mp4`다. 1080×1920, 30fps, H.264/AAC로 인코딩한다. 게시본과 동일한 컷 데이터와 카드 생성 방식을 사용한다.

최종 `algoo-boni-parking-entrance.mp4`는 로컬 작업 폴더와 Library의 알고 보니 폴더에 보관한다.
