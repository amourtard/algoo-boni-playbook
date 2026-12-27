from pathlib import Path
import os, subprocess, math, random, sys, wave, struct, json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from functools import lru_cache
from imageio_ffmpeg import get_ffmpeg_exe
os.chdir(Path(__file__).parent)
ff=get_ffmpeg_exe()
# duration, belly count, total plates, phase, caption, narration
sc=[
(3.2,4,10,0,'열 접시를 먹어도 돈이 남았습니다.','혼자 열 접시를 먹었는데도 돈이 남았습니다.'),
(3.5,5,10,0,'그런데 딱 한 접시를 바꿨더니…','그런데 딱 한 접시를 바꿨더니,'),
(2.9,5,10,0,'가게가 손해를 봅니다.','가게가 손해를 봅니다.'),
(3.7,5,10,1,'추가 주문도 안 했는데, 왜 그럴까요?','추가 주문도 안 했는데, 왜 그럴까요?'),
(4.1,0,1,2,'오늘은 1인 19,900원짜리 가상의 고깃집입니다.','오늘은 일 인당 만 구천구백 원짜리 가상의 고깃집입니다.'),
(4.1,0,10,2,'굽기 전 한 접시 150g, 열 접시면 1.5kg이죠.','굽기 전 한 접시 백오십 그램, 열 접시면 일 점 오 킬로그램이죠.'),
(4.6,0,10,3,'반찬과 소스, 연료비로 3,000원을 잡아 볼게요.','반찬과 소스, 연료비로 삼천 원을 잡아 볼게요.'),
(3.3,0,10,3,'고기에 쓸 수 있는 돈은 16,900원.','고기에 쓸 수 있는 돈은 만 육천구백 원.'),
(4.3,0,10,4,'고깃값은 한국육류유통수출협회의 시세표를 참고했습니다.','고깃값은 한국육류유통수출협회의 시세표를 참고했습니다.'),
(4.6,0,10,4,'일반 냉동 앞다리살은 1kg에 8,500원.','일반 냉동 앞다리살은 일 킬로그램에 팔천오백 원.'),
(4.6,10,10,4,'같은 조건의 삼겹살은 14,167원입니다.','같은 조건의 삼겹살은 만 사천백육십칠 원입니다.'),
(4.8,10,10,4,'공장출고가를 비교용으로 썼습니다. 가게마다 납품가는 다릅니다.','공장 출고가를 비교용으로 썼습니다. 가게마다 납품가는 다릅니다.'),
(4,0,10,5,'먼저 앞다리살만 열 접시 담아 볼까요?','먼저 앞다리살만 열 접시 담아 볼까요?'),
(3.6,0,10,5,'고깃값은 12,750원입니다.','고깃값은 만 이천칠백오십 원입니다.'),
(3.6,0,10,5,'반찬값까지 빼고 4,150원이 남습니다.','반찬값까지 빼고 사천백오십 원이 남습니다.'),
(4,1,10,5,'이제 한 접시를 삼겹살로 바꿉니다.','이제 한 접시를 삼겹살로 바꿉니다.'),
(4.4,1,10,5,'무게는 그대로인데 원가가 약 850원 올라갔죠.','무게는 그대로인데 원가가 약 팔백오십 원 올라갔죠.'),
(3,2,10,5,'두 접시를 바꾸면 약 2,450원.','두 접시를 바꾸면 약 이천사백오십 원.'),
(3,3,10,5,'세 접시면 약 1,600원.','세 접시면 약 천육백 원.'),
(3.6,4,10,5,'네 접시면 약 750원이 남습니다.','네 접시면 약 칠백오십 원이 남습니다.'),
(3.5,4,10,6,'여기서 한 접시 더 바꾸면 얼마일까요?','여기서 한 접시 더 바꾸면 얼마일까요?'),
(3.7,5,10,5,'다섯 접시째, 약 100원 적자입니다.','다섯 접시째, 약 백 원 적자입니다.'),
(4.3,10,10,5,'전부 삼겹살이라면 약 4,351원이 모자랍니다.','전부 삼겹살이라면 약 사천삼백오십일 원이 모자랍니다.'),
(4.3,5,10,7,'그럼 삼겹살 다섯 접시가 모든 가게의 기준일까요?','그럼 삼겹살 다섯 접시가 모든 가게의 기준일까요?'),
(4.5,5,10,7,'한 접시를 150g에서 120g으로 줄여 보죠.','한 접시를 백오십 그램에서 백이십 그램으로 줄여 보죠.'),
(4.6,5,10,8,'똑같이 반반씩 열 접시인데 이번엔 약 3,300원이 남습니다.','똑같이 반반씩 열 접시인데 이번엔 약 삼천삼백 원이 남습니다.'),
(4.5,5,10,8,'접시마다 30g 차이가 모여 고기 300g이 줄었거든요.','접시마다 삼십 그램 차이가 모여 고기 삼백 그램이 줄었거든요.'),
(4.4,5,10,9,'여기까지는 한 손님이 낸 돈에서 변동비만 뺀 금액입니다.','여기까지는 한 손님이 낸 돈에서 변동비만 뺀 금액입니다.'),
(4.3,5,10,9,'가게 전체로 보면 임대료와 고정 인건비도 내야 하죠.','가게 전체로 보면 임대료와 고정 인건비도 내야 하죠.'),
(4.2,4,10,10,'그래서 열 접시라는 말만 듣고는 답을 알 수 없습니다.','그래서 열 접시라는 말만 듣고는 답을 알 수 없습니다.'),
(4.4,5,10,10,'어떤 고기를, 몇 그램씩 담았는지가 답을 바꿉니다.','어떤 고기를, 몇 그램씩 담았는지가 답을 바꿉니다.'),
(4,5,10,11,'여러분은 첫 접시에 어떤 부위를 담으시겠어요?','여러분은 첫 접시에 어떤 부위를 담으시겠어요?')]
P=Path
P('zephyr.txt').write_text('\n'.join(a[-1] for a in sc),encoding='utf8')
def won(n,g=150):return (16900000-g*(8500*(10-n)+14167*n))/1000
def money(v):return ('+' if v>0 else '-' if v<0 else '')+f'{int(abs(v)+.5):,}원'
assert [money(won(i)) for i in (0,4,5,10)]==['+4,150원','+750원','-100원','-4,351원']
assert money(won(5,120))=='+3,300원'
C='#fff4dd';D='#171913';O='#ff7344';Y='#ffcf54';G='#94e6bc';L='#b9b7ab'
@lru_cache(None)
def ft(n):return ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',n)
def txt(x,y,s,n,c=C,w=1150,a='lm'):
 while ft(n).getlength(s)>w:n-=1
 d.text((x,y),s,font=ft(n),fill=c,anchor=a,stroke_width=n//49,stroke_fill=c)
def box(x,y,w,h,c,r=12):d.rounded_rectangle((x,y,x+w,y+h),r,c)
def dot(x,y,r,c):d.ellipse((x-r,y-r,x+r,y+r),c)
@lru_cache(None)
def pork(b):
 m=Image.new('RGBA',(184,82));p=ImageDraw.Draw(m);rng=random.Random(114+b)
 pp=[(4,15),(43,3),(100,8),(159,2),(180,13),(175,63),(146,77),(94,72),(30,80),(6,69)]
 p.polygon(pp,'#7f331a');p.polygon([(x,y-4) for x,y in pp],'#ec8240' if b else '#b3552f')
 for j in range(500):
  x=rng.randint(10,169);y=rng.randint(14,62);r=rng.randint(1,3)
  p.ellipse((x,y,x+r,y+r),rng.choice(['#813b20','#f79a4d','#d76d31','#ffd697']))
 for off in ([18,47] if b else [20]):
  p.line([(x,off+int(4*math.sin(x*.07))) for x in range(8,174)],'#ffe0a2',10 if b else 3)
 for x in range(20,161,30):p.line((x,11,x-11,65),'#6c3018',5)
 return m
@lru_cache(None)
def tray(b):
 t=Image.new('RGBA',(188,188));p=ImageDraw.Draw(t)
 for r,col in [(92,'#100f0d'),(88,'#ded4bf'),(85,'#fff2d6'),(75,'#cbbfaa'),(72,'#e9ddc6')]:p.ellipse((94-r,94-r,94+r,94+r),col)
 for u,v,a in [(91,72,13),(98,113,-7)]:
  m=pork(b).resize((115,52)).rotate(a,Image.Resampling.BICUBIC,expand=True);t.alpha_composite(m,(u-m.width//2,v-m.height//2))
 p.ellipse((124,119,172,167),O if b else G);p.text((148,141),'삼' if b else '앞',font=ft(25),anchor='mm',fill=D)
 return t
def grill():
 global im,d
 im=Image.new('RGB',(650,650),'#100f0e');d=ImageDraw.Draw(im)
 for r,col in [(323,'#56534a'),(315,'#d0b685'),(310,'#413a31'),(292,'#131311'),(278,'#772818')]:dot(325,325,r,col)
 rng=random.Random(81)
 for _ in range(680):
  a=rng.random()*6.28;b=rng.random()**.5*260;dot(325+math.cos(a)*b,325+math.sin(a)*b,rng.randint(6,19),rng.choice(['#ffb847','#ff6828','#39211a','#ad3724']))
 for i in range(-270,271,19):
  l=(278**2-i*i)**.5
  for p in [(325+i,325-l,325+i,325+l),(325-l,325+i,325+l,325+i)]:
   d.line(p,'#251b17',9);d.line(p,'#726050',2)
 for k,(x,y,a) in enumerate([(320,300,-10),(308,201,9),(305,409,10),(141,331,75),(501,280,75),(460,454,55),(202,152,36),(352,105,-5),(262,517,-8)]):
  m=pork(k%2).rotate(a,Image.Resampling.BICUBIC,expand=True);im.paste(m,(x-m.width//2,y-m.height//2),m)
 for k in range(6):
  a=2+k*.13;x=325+244*math.cos(a);y=325+244*math.sin(a)
  dot(x,y,17,'#5e9e3b');dot(x,y,12,'#e2ee8b');dot(x,y,7,'#597023')
 mask=Image.new('L',im.size);ImageDraw.Draw(mask).ellipse((1,1,649,649),255,255);im.putalpha(mask);return im
pan=grill()
bg=Image.new('RGB',(1280,720),'#171815');p=ImageDraw.Draw(bg)
for r in range(1100,0,-4):
 q=1-r/1100;p.ellipse((1010-r,330-r,1010+r,330+r),(int(20+52*q),int(23+17*q),int(21+2*q)))
def start():
 global im,d
 im=bg.copy();d=ImageDraw.Draw(im)
def header(i):
 box(55,35,136,43,Y,21);txt(123,55,'알고 보니',22,D,125,'mm')
 txt(210,55,'한입장부   /   01',21,L);txt(1222,55,'무한리필   ·   가상 매장 실험',21,L,560,'rm')
photo=Image.open('pork.jpg').convert('RGB')
mask=Image.new('L',(1280,720));md=ImageDraw.Draw(mask)
for x in range(1280):md.line((x,0,x,720),int(255*min(1,max(0,(x-280)/530))))
def hot(t):
 z=int(1080+48*math.sin(t*.49));m=photo.resize((z,int(z*2/3)+45),Image.Resampling.BILINEAR)
 sheet=bg.copy();sheet.paste(m,(1280-z,-10));im.paste(sheet,(0,0),mask)
def grid(n,count,f,prev):
 for k in range(count):
  x=78+230*(k%5);y=151+172*(k//5)
  if count==1:x,y=540,196
  swap=min(n,prev)<=k<max(n,prev)
  z=1 if not swap else min(1,max(0,f*2-(k-min(n,prev))/max(1,abs(n-prev))))
  m=tray(int(k<(prev if z<.5 else n)))
  sz=int(171+19*math.sin(z*math.pi));m=m.resize((sz,sz))
  im.paste(m,(x+(171-sz)//2,y+int((171-sz)/2-19*math.sin(z*math.pi))),m)
def frame(j,u,t):
 start();dur,n,c,phase,cap,_=sc[j];prev=sc[j-1][1];f=min(1,u*dur*1.55)
 if phase in [0,11]:
  hot(t);txt(62,175,'무한리필  19,900원',37,Y)
  txt(58,285,['열 접시 먹고','한 접시만','같은 열 접시'][min(2,j)] if not phase else '첫 접시는',83,C,597)
  txt(55,402,['남는다?','바꿨는데','적자?'][min(2,j)] if not phase else '어떤 고기?',113,G if j==0 else O,606)
  txt(65,537,'앞다리살   ↔   삼겹살' if not phase else '한입장부   /   무한리필 편',31)
 elif phase in [1,2,5,6]:
  grid(n,c,f,prev)
  txt(640,116,'삼겹살  '+str(n)+'접시     /     앞다리살  '+str(10-n)+'접시' if phase!=2 else '굽기 전 중량 기준',29,C,900,'mm')
  if phase==2:msg='한 접시 150g' if c==1 else '150g × 10접시 = 1.5kg'
  elif phase in [1,6]:msg='무게는 똑같이 1.5kg' if phase==1 else '한 접시를 더 바꾸면?'
  elif n==10:msg='삼겹살 1.5kg    /    잔액 '+money(won(n))
  else:msg='고깃값 '+f'{int(16900-won(n)+.5):,}원'+'    /    잔액 '+money(won(n))
  txt(640,547,msg,46,O if phase==5 and n>4 else G,1140,'mm')
  if phase==5:txt(640,593,'고정비 차감 전  ·  원 단위 반올림',19,L,1100,'mm')
 elif phase in [3,4,7,8,9,10]:
  h,rows,footer={
   3:('고기에 쓸 수 있는 돈',[('1인 결제액','19,900원'),('반찬·소스·연료','-3,000원')],'잔액  16,900원'),
   4:('고기 1kg, 얼마나 다를까?',[('냉동 앞다리살','8,500원'),('냉동 삼겹살','14,167원')],'한국육류유통수출협회  ·  일반 냉동 공장출고가 예시'),
   7:('반반씩 열 접시',[('한 접시 150g','총 1.5kg'),('한 접시 120g','총 1.2kg')],'10접시 × 30g 차이 = 300g'),
   8:('접시가 작아지면',[('150g × 10','-100원'),('120g × 10','+3,300원')],'같은 부위 구성  ·  고정비 차감 전'),
   9:('이 돈이 다 이익일까?',[('결제액 - 변동비','공헌이익'),('공헌이익 합계 - 고정비','영업이익')],'단순 모형  ·  세금, 손질 손실 등 제외'),
   10:('같은 열 접시, 다른 결과',[('삼겹 4  /  앞다리 6','+750원'),('삼겹 5  /  앞다리 5','-100원')],'한 접시 150g  ·  고정비 차감 전')}[phase]
  txt(640,161,h,57,C,1100,'mm')
  for k,(a,b) in enumerate(rows):
   y=239+135*k;off=int(45*(1-f))*(1 if k else -1)
   box(100+off,y,1080,113,'#f4e9d4' if not k else '#ffce61',22)
   txt(153+off,y+54,a,37,D,537);txt(1120+off,y+54,b,55,D,397,'rm')
  txt(640,554,footer,29,Y,1170,'mm')
 if phase not in [0,11]:header(j)
 else:txt(65,63,'알고 보니    /    가상 매장 실험',22,L)
 box(40,619,1200,76,'#080a09',18);txt(640,654,cap,34,C,1140,'mm')
 box(0,713,max(1,int(t/total*1280)),7,O,0)
 return im
start();hot(1);txt(60,115,'19,900원 무한리필',49,Y,580);txt(52,277,'딱 한 접시',104,C,583);txt(54,429,'바꿨더니',112,C,598);txt(59,583,'이익 → 손해',85,O,582);im.save('cover.jpg',quality=96)
marks=[0,3.5,6.1,8.2,11.5,16.6,22.1,26,29.6,34.9,39.3,43.4,49.1,52.2,55.7,59.4,62.7,67,70.4,73.1,76.3,79.6,82.7,87.6,91.9,96,101.3,105.7,110.8,115.4,119.9,124.5,128.3]
assert len(marks)==len(sc)+1
sc=[(round(marks[i+1]-marks[i],1),*a[1:]) for i,a in enumerate(sc)]
total=sum(a[0] for a in sc)
starts=[round(sum(a[0] for a in sc[:j]),2) for j in range(len(sc))]
board=Image.new('RGB',(960,720))
for k,j in enumerate([0,3,6,9,19,21,25,30]):
 v=frame(j,.9,starts[j]+1);board.paste(v.resize((320,180)),(320*(k%3),180*(k//3)))
board.paste(Image.open('cover.jpg').resize((320,180)),(640,360));board.crop((0,0,960,540)).save('board.jpg',quality=94)
print(total,flush=True)

import array
def effects():
 rate=24000
 samples=array.array('h')
 rng=random.Random(88)
 for j,(dur,n,c,ph,*_) in enumerate(sc):
  last=0
  for i in range(round(dur*rate)):
   t=i/rate;r=rng.uniform(-1,1);v=0
   if ph in (0,11):
    v=(r-last)*(.025+.012*math.sin(t*4))+(r*.17 if rng.random()<.005 else 0)
   if ph in (1,2,5,6) and j not in (13,14,16):
    a=t-.12
    if a>0:v+=.13*math.exp(-a*17)*(math.sin(a*7131)+.48*math.sin(a*12008)+r*.23)
   if j in (2,21,25):
    v+=.15*math.sin(6.283*(250*t-60*t*t))*math.exp(-t*6)
   if j in (6,8,23,27,29):v+=r*.09*math.exp(-((t-.125)/.055)**2)
   samples.append(int(v*30000*min(1,t*100,(dur-t)*40)));last=r
 with wave.open('fx.wav','wb') as out:
  out.setparams((1,2,rate,0,'NONE','NONE'));out.writeframes(samples.tobytes())
if 'render' in sys.argv:
 effects()
 fps=10
 p=subprocess.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r',str(fps),'-i','-','-i','fx.wav','-i','voice.wav','-filter_complex','[2:a]loudnorm=I=-16:TP=-2:LRA=9,aresample=48000[vo];[1:a]volume=0.42[fx];[fx][vo]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.91[out]','-map','0:v','-map','[out]','-vf','fps=30','-c:v','libx264','-crf','16','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','hanip-01.mp4'],stdin=subprocess.PIPE)
 for j,(dur,n,c,ph,*_) in enumerate(sc):
  for i in range(round(dur*fps)):
   if i<8 or ph in [0,11] or i%4==0:
    data=frame(j,i/fps/dur,starts[j]+i/fps).tobytes()
   p.stdin.write(data)
 p.stdin.close();assert p.wait()==0
