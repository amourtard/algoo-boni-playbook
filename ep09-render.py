from PIL import Image,ImageDraw,ImageFont
import subprocess as sp
from pathlib import Path
F='C:/Program Files/VMS/ffmpeg.exe'
rows=[
(0,'취임 1년 반','윤석열 36%','한국갤럽 조사',0),
(2.32,'취임 1년 반','이재명 29.4%','조원씨앤아이 조사',1),
(5.2,'두 숫자 사이','이렇게까지','벌어졌다고요?',2),
(9.65,'잠깐만요','조사기관이','서로 다릅니다',2),
(14.35,'20%대가 나온 조사','29.4%','무선전화 자동응답',1),
(18.8,'같은 기관으로 비교하면?','한국갤럽','전화 조사원 인터뷰',3),
(23.2,'2023년 11월','윤석열 36%','당시 대통령 직무 긍정률',3),
(28.5,'2026년 12월','이재명 35%','대통령 직무 긍정률',4),
(33.8,'한국갤럽 기준','35% 대 36%','이재명 대통령이 낮지만',5),
(35.65,'두 수치의 차이','단 1%p','퍼센트포인트',5),
(39,'각 갤럽 조사의 표본오차','±3.1%p','95% 신뢰수준',6),
(44.6,'시점이 다른 두 조사','1%p 차이로','우열을 단정할 수 있을까?',6),
(49,'여러분이 기자라면','어떤 숫자를','제목에 쓰시겠습니까?',7)]
W='#fffaf1';Y='#ffda44';B='#66beff';R='#ff817c';N='#10182b';G='#a9b9d2'
lst=[]
for i,(start,title,big,sub,m) in enumerate(rows):
 im=Image.new('RGB',(1080,1920),N);d=ImageDraw.Draw(im)
 def txt(x,y,s,n,c=W,w=885):
  while True:
   f=ImageFont.truetype('malgunbd.ttf',n)
   if d.textlength(s,font=f)<=w:break
   n-=2
  d.text((x,y),s,font=f,fill=c,anchor='mm',stroke_width=n//60)
 for y in range(0,1920,60):d.line((0,y,1080,y),fill='#152039')
 txt(190,153,'알고 보니',46,Y);txt(815,153,'여론조사  /  09',35,G)
 d.rectangle((90,220,975,227),'#34445b');d.rectangle((90,220,90+885*(i+1)/len(rows),227),Y)
 txt(520,355,title,60)
 txt(520,535,big,166,Y)
 txt(520,718,sub,73)
 for j in range(2):
  y=852+j*265
  a=('윤석열','한국갤럽   23.11.07–09','36%',R,36)
  b=('이재명','조원씨앤아이   26.12.12–14','29.4%',B,29.4)
  c=('이재명','한국갤럽   26.12.08–10','35%',B,35)
  name,source,num,col,val=([c,b] if m==7 else [a,b if m<3 else c])[j]
  if m==3 and j:num='?';val=0
  active=m in (2,5,6,7) or j==int(m in (1,4))
  if not active:col=G
  d.rounded_rectangle((78,y,957,y+238),28,'#202e47',outline=col if active else None,width=4)
  txt(267,y+65,name,62,col);txt(727,y+88,num,92,col)
  txt(323,y+151,source,32,W,444)
  d.rounded_rectangle((128,y+195,907,y+210),7,'#43516b')
  if val:d.rounded_rectangle((128,y+195,128+779*val/100,y+210),7,col)
 txt(519,1460,'서로 다른 조사기관  /  단순 비교 주의' if m<3 or m==7 else '한국갤럽  /  취임 약 1년 6개월 시점',41,Y)
 txt(519,1555,'자료   한국갤럽 · 조원씨앤아이   |   국정 긍정평가',31,G)
 im.save(f'{i}.png')
 end=rows[i+1][0] if i+1<len(rows) else 54.6
 lst.append(f"file '{i}.png'\nduration {end-start:.3f}")
Path('list.txt').write_text('\n'.join(lst)+f"\nfile '{i}.png'\n")
sp.run([F,'-y','-v','error','-f','concat','-safe','0','-i','list.txt','-i','voice.wav','-vf','setpts=PTS/1.12,fps=30','-af','atempo=1.12,loudnorm=I=-16:TP=-1.5:LRA=8,apad','-t','48.7','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-ar','48000','-movflags','+faststart','../algoo-boni-ep09-approval.mp4'],check=True)
