// 발명 이야기판: 문제 -> 부품 하나 -> 다음 문제. 물·밸브 그림은 water.js를 함께 쓴다.
const $=id=>document.getElementById(id),c=$('frame').getContext('2d')
// [시작, 컷 이름, 자막(|줄바꿈, *강조*), 화면 설명, 상단 배지]
const cuts=[
[0,'첫 화면: 산을 오르는 물','전기도 모터도 없는데|계곡물이 *산 위로* 올라갑니다.','계곡 펌프에서 산 위 물탱크까지 카메라가 관을 따라 올라감','전기 0'],
[4.13,'관만 이으면?','관만 이어서는|*물 입구 높이*까지만 오릅니다.','물이 입구 높이 선에서 멈춤','첫 시도'],
[7.91,'달리는 물','그런데 이 물을|*빠르게 달리게* 한 다음,','배수구로 물이 점점 빠르게 흐름','실험'],
[10.78,'쿵!','출구를 갑자기 막으면?|*쿵!* 압력이 치솟습니다.','젖혀 있던 막음판이 닫히고 압력이 관을 거슬러 퍼짐','실험'],
[15.49,'집에서도 나는 소리','수도꼭지를 확 잠글 때|*관이 쿵* 울리는 것도 같은 현상이죠.','마당 수도 손잡이를 잠그자 물이 끊기고 관이 울림','생활 속 수격'],
[20.68,'입구보다 높이','이 힘이 물을|입구보다 *더 높이* 밀어 올립니다.','물이 입구 높이 선을 넘어 솟음','실험'],
[24.56,'문제: 도로 내려온다','하지만 힘이 빠지면|물은 *도로 내려옵니다.*','올라간 물이 선까지 되돌아옴','문제 1'],
[28.07,'해결: 송수 밸브','그래서 *위로만 열리는 밸브.*|올라간 물을 붙잡아 둡니다.','송수 밸브가 조립되고 물이 갇힘','부품 1'],
[33.12,'해결: 배수 밸브','출구에는 *물살이 닫는 밸브.*|사람이 막을 필요가 없습니다.','빨라진 물살이 밸브를 밀어 닫음','부품 2'],
[38.02,'저절로 반복','쿵 치고 나면 압력이 살짝 떨어져|배수 밸브가 *저절로 열립니다.*','두 밸브가 번갈아 움직이며 물이 한 칸씩 오름','자동 반복'],
[42.96,'해결: 공기통','툭툭 끊기는 물은 *공기통*으로.|눌린 공기가 계속 밀어 줍니다.','공기통이 내려와 결합하고 물줄기가 이어짐','부품 3'],
[48.01,'산을 오르는 물','쿵, 쿵, 쿵.|물이 *조금씩 산을* 오릅니다.','박자에 맞춰 물이 관을 따라 오름','완성'],
[52.7,'도착','그렇게 산 위 물탱크에|*전기 없이* 물이 찹니다.','가는 물줄기가 탱크로 떨어짐','도착'],
[56.65,'공짜는 아니다','대신 높이 올릴수록 *양은 줄고,*|나머지는 흘려보내야 합니다.','물이 쏟아지다가 배수 밸브가 닫히며 끊기고, 다시 쏟아짐','대가'],
[61.15,'이름 공개','물이 때리는 힘으로 물을 올린다.|그래서 *수격펌프*입니다.','펌프 전경과 이름','알고 보니']]
const DURATION=66.1,endOf=i=>i<cuts.length-1?cuts[i+1][0]:DURATION
const art=['dry.png','hills.png','rig-bg.webp','valley.png','splash.webp','valley-flow.webp','metal.webp','water-tile.webp','valley-dry.webp','stream.webp','tub.webp','faucet-bg.webp','faucet-pipe.webp','faucet-neck.webp','foam.webp'].map(s=>{let a=new Image();a.src=s;return a})
const [,,rigBg,valley,splash,valleyFlow,metal,waterTile,valleyDry,streamTile,tubArt,faucetBg,faucetPipe,faucetNeck,foamSheet]=art
const ink='#0a1a1e',cream='#fff6e0',sun='#facc15',aqua='#96f4ff',tau=Math.PI*2,lenOf=i=>endOf(i)-cuts[i][0]
const SANS='Pretendard,SUIT,"Noto Sans KR","Malgun Gothic",sans-serif',SERIF=SANS
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x)),mix=(a,b,u)=>a+(b-a)*u
const pop=x=>x<=0?0:x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*8-.75)*tau/3)
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
const paths=new Map(),P=d=>{if(!paths.has(d))paths.set(d,new Path2D(d));return paths.get(d)}
function path(d,s,w){c.lineWidth=w;c.strokeStyle=s;c.stroke(new Path2D(d))}
function ellipse(x,y,r,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
function text(msg,x,y,size,col=cream,align='center',font=SANS,weight=800,edge=.09){
 c.save();c.font=weight+' '+size+'px '+font;c.textAlign=align;c.lineJoin='round'
 c.strokeStyle='rgba(5,12,18,.88)';c.lineWidth=Math.max(2,size*edge);c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y);c.restore()
}
function shade(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,540,h,g)}
function photo(k){k===0?c.drawImage(art[0],0,0,540,960):c.drawImage(art[1],666,0,664,1182,0,0,540,960)}
function flow(d,t,col=aqua,w=4,dash=[16,20]){c.save();c.setLineDash(dash);c.lineDashOffset=-t;path(d,col,w);c.restore()}

// ---------- 조립식 단면 장치 ----------
const DRIVE_D='M-90 486 L58 604 Q104 640 160 640 H376 Q420 640 420 596 V536'
const RISE_D='M250 640 V452 Q250 420 282 420 H362 Q384 420 398 403 L760 -28'
const INLET=440,L_INLET=200,L_FULL=960
const shell=['#0b1416','#c58a4a','#23383a']
function metalStroke(d,w){
 const p=P(d);c.lineWidth=w+7;c.strokeStyle=ink;c.stroke(p)
 const m=c.createPattern(metal,'repeat');m.setTransform(new DOMMatrix().scale(.5));c.lineWidth=w;c.strokeStyle=m;c.stroke(p)
}
function bore(d,w){const p=P(d);c.lineWidth=w+6;c.strokeStyle='#d99a55';c.stroke(p);c.lineWidth=w+2;c.strokeStyle='#5a3218';c.stroke(p);c.lineWidth=w;c.strokeStyle='#06171b';c.stroke(p)}
// 물결 그림을 관 방향대로 잘게 돌려 붙여, 굽은 관과 비탈에서도 결이 물길을 따라간다
let tilePattern
function tileFill(m){ // 웅덩이·공기통처럼 넓은 면
 if(!tilePattern){const k=document.createElement('canvas');k.width=400;k.height=88;k.getContext('2d').drawImage(waterTile,0,0);tilePattern=c.createPattern(k,'repeat')}
 tilePattern.setTransform(m);return tilePattern
}
const slices=new Map(),ST=6
function sliced(d){
 if(!slices.has(d)){probe.setAttribute('d',d);const n=probe.getTotalLength(),o=[];for(let l=0;l<n;l+=ST){const a=probe.getPointAtLength(l),b=probe.getPointAtLength(Math.min(n,l+ST));o.push([a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x),l])}slices.set(d,o)}
 return slices.get(d)
}
function waterIn(d,w,len,from=0,run=0,fade=0,out=0){
 const p=P(d),k=88/w,o=sliced(d);len=Math.min(len,o.length*ST)
 c.save();c.lineCap='butt';c.setLineDash([Math.max(0,len-from-fade-out),4000]);c.lineDashOffset=-from-fade;c.lineWidth=w;c.strokeStyle='#0b4a68';c.stroke(p);c.restore()
 for(const [x,y,a,l] of o){
  if(l<from||l>=len)continue
  const sw=Math.min(39,ST*1.7*k),sx=(((l-run)*k)%400+400)%400,wide=Math.min(ST*1.7,len-l+.5)
  c.save();if(fade)c.globalAlpha*=clamp((l-from)/fade);if(out)c.globalAlpha*=clamp((len-l)/out);c.translate(x,y);c.rotate(a);c.drawImage(waterTile,sx,0,sw*wide/(ST*1.7),88,-.5,-w/2,wide+.5,w);c.restore()
 }
}
// 손그림 물결: 관 안쪽에만 머무는 굵기 다른 선 세 가닥 (영역 자르기 없이 가볍게)
function streaks(d,w,off,alpha,len,from=0){
 const p=P(d);c.save()
 for(let j=0;j<3;j++){
  const k=(j-1)*w*.2,l=12+j*9,g=46+j*17,o=((off+j*31)%(l+g)+l+g)%(l+g),dash=[]
  // 물이 찬 길이까지만 그리는 점선
  let x=from+o-(l+g);dash.push(0,Math.max(0,x));for(;x<len;x+=l+g){const a=Math.max(from,x),b=Math.min(len,x+l);if(b>a)dash.push(b-a,Math.max(0,x+l+g-b))}
  dash.push(0,5000);c.setLineDash(dash);c.save();c.translate(k*.35,k);c.lineWidth=1.6+j%2;c.strokeStyle=`rgba(225,252,255,${alpha})`;c.stroke(p);c.restore()
 }
 c.restore()
}
const probe=document.createElementNS('http://www.w3.org/2000/svg','path')
const at=(d,l)=>{probe.setAttribute('d',d);return probe.getPointAtLength(l)}

const SFX=[] // 이번 프레임에 화면 좌표로 그릴 효과 글자
function sfx(str,x,y,age,size=84){if(age>=0&&age<.75)SFX.push([str,x,y,age,size])}
function drawSfx(){
 for(const [str,x,y,a,size] of SFX.splice(0)){
  c.save();c.globalAlpha=1-ease((a-.45)/.3);c.translate(x,y);c.rotate(-.13);const k=.55+.45*pop(a/.4);c.scale(k,k)
  c.beginPath();for(let j=0;j<22;j++){const r=(j%2?.72:1.12+.14*noise(j+7))*size,b=j/22*tau;c.lineTo(Math.cos(b)*r*1.15,Math.sin(b)*r*.8-size*.3)}
  c.closePath();c.fillStyle='rgba(225,29,72,.94)';c.fill();c.lineWidth=5;c.strokeStyle=ink;c.stroke()
  text(str,0,0,size,'#fff','center',SANS,900,.16);c.restore()
 }
}

// 컷마다 장치 상태를 계산. T는 컷 안의 초, u는 0~1
const CY=1.32,GATE=2.05,WASTE=2.6 // 막음판이 닫히는 때(4번 컷), 물살이 배수 밸브를 닫는 때(9번 컷): 음성의 '쿵!'과 '닫는'에 맞춤
function rigState(i,t){
 const [s]=cuts[i],e=endOf(i),T=t-s,u=T/(e-s)
 const r={gate:0,shut:1,waste:'cap',check:false,lift:0,L:L_INLET,press:0,front:-200,run:0,speed:0,chamber:0,level:330,hit:-1,jet:0,surge:0,T,u}
 if(i===1){r.L=mix(4,L_INLET,ease(T/2.1))+(T>2?9*Math.exp(-(T-2)*1.6)*Math.sin((T-2)*7):0);r.speed=T<2.1?170:0;r.run=t*r.speed}
 if(i===2){const a=clamp(T/(lenOf(2)-.2));r.waste='gate';r.shut=0;r.speed=1;r.run=40*T+70*T*T;r.L=mix(L_INLET,110,ease(a));r.jet=.35+.65*a}
 if(i===3||i===5||i===6){
  r.waste='gate'
  if(i===3){const h=GATE;r.hit=T-h;r.shut=clamp((T-h+.14)/.14);r.speed=r.shut<1?1:0;r.run=T<h?40*(T+lenOf(2))+70*(T+lenOf(2))**2:0;r.jet=T<h?1:0
   r.press=T>h?.96*ease((T-h)/.12):0;r.front=440-540*ease((T-h)/.75);r.L=110+(T>h?26*ease((T-h-.5)/.9):0)}
  if(i===5){r.press=1-ease((T-1)/1.3);r.L=mix(136,560,1-(1-clamp((T-.25)/1.9))**2.4);r.speed=T<2.3?1:0;r.run=T*330;r.surge=1-ease((T-1.7)/.8)}
  if(i===6){r.L=mix(560,L_INLET,ease((T-.35)/1.9))+(T>2.2?7*Math.exp(-(T-2.2)*2)*Math.sin((T-2.2)*8):0);r.speed=T>.35&&T<2.2?-1:0;r.run=-T*300;r.press=0}
 }
 if(i===7){ // 밸브 조립 뒤 두 번 밀어 올림
  r.waste='gate';r.check=true;r.build=clamp(T/.8)
  const push=q=>ease((T-q)/.6),lft=q=>ease((T-q)/.1)-ease((T-q-.68)/.14)
  r.lift=lft(1.5)+lft(3.3);r.L=L_INLET+190*push(1.55)+190*push(3.35)
  r.press=clamp(ease((T-1.45)/.1)-ease((T-1.9)/.4)+ease((T-3.25)/.1)-ease((T-3.7)/.4));r.hit=T>3.2?T-3.25:T-1.45
  const open=(T>.75&&T<1.45)||(T>2.55&&T<3.25);r.shut=open?0:1;r.jet=open?.8:0;r.front=440-540*ease((T-(T>3?3.25:1.45))/.16)
  r.speed=open||r.lift>.1?1:0;r.run=T*330;r.surge=r.lift
 }
 if(i===8){
  r.check=true;r.waste='valve';r.wbuild=clamp(T/.8);const h=WASTE
  r.L=580;r.shut=T<.8?1:T<1?1-ease((T-.8)/.2):.0+.18*ease((T-WASTE+1.3)/1)+.82*ease((T-h+.13)/.13)
  r.hit=T-h;const f=Math.max(0,T-1);r.speed=T>1&&T<h?1:0;r.run=30*f+95*f*f;r.jet=T>1&&T<h?.35+.65*clamp(f/1.4):0
  r.press=T>h?.95*ease((T-h)/.1)*(1-ease((T-h-.8)/.7)):0;r.front=440-540*ease((T-h)/.45);r.lift=ease((T-h-.45)/.15)-ease((T-h-1.2)/.2);r.L+=90*ease((T-h-.45)/.7);r.surge=r.lift
 }
 if(i===9||i===10){
  r.check=true;r.waste='valve'
  const q=T/CY,n=Math.floor(q),y=q-n
  r.shut=ease((y-.42)/.06)-ease((y-.86)/.08);r.lift=ease((y-.5)/.06)-ease((y-.74)/.07);r.hit=(y-.47)*CY
  r.press=(ease((y-.46)/.04)-ease((y-.62)/.14));r.front=440-540*ease((y-.46)/.1);r.speed=y<.46||y>.9||r.lift>.1?1:0
  r.run=t*260;r.jet=y<.44?.55+.45*clamp(y/.4):0;r.surge=r.lift
  if(i===9)r.L=Math.min(L_FULL,670+290/Math.floor(lenOf(9)/CY+.24)*(n+ease((y-.5)/.26)))
  else{
   r.L=L_FULL;r.chamber=clamp((T-.15)/.75);const on=ease((T-1.1)/.5)
   r.level=372-on*(52*ease((T-1)/2.4)+20*(ease((y-.5)/.24)-ease((y-.74)/.6)*.8-(y<.4?0:0)))
   r.air=on*clamp((372-r.level)/70);r.push=on*(.6+.4*clamp(1-r.lift));r.surge=on?.9:0
  }
 }
 return r
}
function jetGate(i){return b=>{ // 분수는 과거 시각의 밸브 상태로 계산해 끊긴 물도 자연스럽게 떨어짐
 if(b<cuts[i][0])return i===3?1:i===10?rigState(9,b).jet:0
 return rigState(i,b).jet
}}
// 카메라: 각 컷의 [중심x, 중심y, 배율] 시작 -> 끝
const CAM={1:[[150,520,.74],[190,505,.8]],2:[[60,560,1.02],[330,560,1.25]],3:[[395,575,1.7],[215,560,1.05]],
5:[[250,520,1.25],[395,420,.98]],6:[[395,420,.98],[275,450,1.08]],7:[[250,560,2],[275,450,1.05]],
8:[[420,560,2.05],[330,560,1.25]],9:[[320,540,1.28],[300,470,.98]],10:[[262,444,1.06],[300,440,.96]]}
function camAt(i,u,T){
 const [a,b]=CAM[i];let k=i===7?ease((T-1.2)/1.3):i===8?ease((T-WASTE+.1)/.9):i===3?ease((T-GATE-.05)/1.1):ease(u*1.08)
 return a.map((v,j)=>mix(v,b[j],k)*(j===2?1+.025*u:1))
}
function rigScene(t,i){
 const e=endOf(i),r=rigState(i,t),{T,u}=r;let [cx,cy,z]=camAt(i,u,T)
 // 앞 컷과 이어지는 단면 컷은 0.45초 동안 카메라가 날아가며 연결
 if(CAM[i-1]&&T<.45){const p=camAt(i-1,1,endOf(i-1)-cuts[i-1][0]),k=ease(T/.45);cx=mix(p[0],cx,k);cy=mix(p[1],cy,k);z=mix(p[2],z,k)}
 const jolt=r.hit>=0&&r.hit<.35?(1-r.hit/.35)*Math.sin(r.hit*70)*7:0
 const X=x=>270+(x-cx)*z+jolt*.4,Y=y=>400+(y-cy)*z+jolt
 // 배경은 천천히 움직여 깊이를 만든다
 const bz=1.16+.1*(z-1);c.save();c.translate(270-(cx-270)*.16+jolt*.3,480-(cy-480)*.16+jolt*.3);c.scale(bz,bz);c.drawImage(rigBg,-270,-480,540,960);c.restore()
 rect(0,0,540,960,'rgba(3,14,18,.22)')
 c.save();c.translate(X(0),Y(0));c.scale(z,z);c.lineCap='butt';c.lineJoin='round'
 basin(t)
 const W=44,chIn=r.chamber>=1
 metalStroke(DRIVE_D,W+22);metalStroke(RISE_D,W+16);bore(RISE_D,W-6);bore(DRIVE_D,W)
 if(r.chamber>0)chamberShell(r)
 // 이음 자리
 c.lineWidth=W-6;c.strokeStyle='#06171b';c.stroke(P('M250 640 V600'))
 const drift=t*14
 waterIn(DRIVE_D,W,4000,0,r.speed&&(r.jet||i===1||r.surge>.1||i===6)?r.run:drift)
 waterIn(RISE_D,W-6,r.L,6,i===10?t*200:i===6||r.surge>.1||i===1?r.run:0,26)
 if(r.press>0){
  c.save();c.beginPath();c.rect(r.front,300,900,500);c.clip();c.globalAlpha=r.press*.9
  for(const [k,col] of [[1,'#a5341c'],[.8,'#dd6b22'],[.42,'#ffb93f'],[.14,'#ffe9a0']]){c.lineWidth=W*k;c.strokeStyle=col;c.stroke(P('M-90 486 L58 604 Q104 640 160 640 H376 Q420 640 420 596 V'+(r.waste==='valve'?566:537)))}
  c.restore()
  // 압력색은 닫힌 송수 밸브 아래까지만, 밸브가 열리거나 밸브가 없으면 위로 번진다
  const up=r.check?mix(70,Math.min(r.L,chIn?168:210),r.lift):Math.min(r.L,i===5?r.L:120)
  if(r.front<250){c.save();c.globalAlpha=r.press*.72;c.setLineDash([Math.max(0,up-20),4000]);c.lineDashOffset=-20;for(const [k,col] of [[1,'#a5341c'],[.8,'#dd6b22'],[.42,'#ffb93f']]){c.lineWidth=(W-6)*k;c.strokeStyle=col;c.stroke(P(RISE_D))}c.restore()}
  if(r.front>-90&&r.front<372){const y=r.front>104?640:640-(104-r.front)*.79;path(`M${r.front} ${y-24}q-15 24 0 48`,'#fff3b0',5)}
 }
 // 물결
 if(r.speed){
  const toRiser=i===1||i===5||i===6||r.lift>.1&&r.shut>.5
  streaks(DRIVE_D,W,r.run,.6,toRiser?350:690)
 }
 {const v=i===10?r.push||0:i===1||i===5?r.speed:i===6?Math.abs(r.speed):r.lift
  if(v>.02)streaks(RISE_D,W-8,i===10?t*230:r.run,.6*clamp(v),r.L-6,26)}
 if(chIn)chamberNeck(r,t,W)
 surface(r,t,W-6)
 if(r.chamber>0)chamberInside(r,t)
 if(r.check)checkValve(r)
 // 출구
 fountain(t,420,539,.4,jetGate(i))
 outlet(r,i)
 if(r.hit>=0&&r.hit<.5&&i!==7){const p=r.hit/.5;for(let k=0;k<2;k++){c.beginPath();c.arc(420,560,20+(p*1.1-k*.2)*110*(p>k*.2),0,tau);c.strokeStyle=`rgba(255,236,160,${.85*(1-p)})`;c.lineWidth=6*(1-p)+1;c.stroke()}}
 c.restore()
 // 화면 좌표 표시
 if([1,5,6,7].includes(i)){
  const g=i===1?ease((T-1.5)/.7):1,y=Y(INLET),x0=Math.max(0,X(-70)),x1=540
  if(g>0){c.save();c.setLineDash([10,8]);path(`M${x0} ${y}H${mix(x0,x1,g)}`,sun,2.6);c.restore();if(g>.7)tag(i===1?430:78,y-16,'물 입구 높이',sun)}
 }
 if(i===1&&T>2.5){const k=pop((T-2.5)/.4);c.save();c.translate(X(250),Y(372));c.scale(k,k);text('여기서 멈춤',0,0,30,'#fff','center',SANS,900,.2);c.restore()}
 if(i===2)speedLabel(T)
 if(i===5&&T>1.5)tag(X(470),Y(250)-26,'입구보다 높다!',sun)
 if(i===7&&T>.5)tag(X(277),Y(560),r.lift>.3?'열림 ↑':'닫힘: 못 내려감',r.lift>.3?aqua:sun,1)
 if(i===8&&T>.8)tag(X(389),Y(566),r.shut>.9?(z>1.5?'탁! 저절로 닫힘':'닫힘'):'물살이 밀어 올림 ↑',r.shut>.9?sun:aqua,-1)
 if(i===9){tag(X(389),Y(530),r.shut>.5?'배수 닫힘':'배수 열림',r.shut>.5?sun:aqua,-1);tag(X(223),Y(560),r.lift>.3?'송수 열림':'송수 닫힘',r.lift>.3?aqua:sun,-1)}
 if(i===10&&T>1.3)tag(X(250),Y(182),'눌린 공기',sun)
 const strong=i===3||i===8
 if(r.hit>=0&&(strong||i===7||i===9))sfx(i===8?'탁!':'쿵!',strong?290:i===7?400:440,strong?225:i===7?240:270,r.hit,strong?92:50)
}
function speedLabel(T){const v=ease(T/(lenOf(2)-.3));c.save();c.translate(270,182);for(let j=0;j<3;j++){c.globalAlpha=clamp(v*3-j+.25);path(`M${-52+j*42} -18l24 18l-24 18`,sun,8)}c.restore();text(v<.4?'천천히':v<.8?'빠르게':'더 빠르게!',270,142,34,'#fff','center',SANS,900,.18)}
function basin(t){ // 물 입구: 바위 웅덩이
 c.save();rect(-420,INLET+2,352,92,tileFill(new DOMMatrix().translateSelf(t*30%400,INLET).scaleSelf(1.05)),0);rect(-420,INLET+2,352,92,wash(0,440,0,530,'rgba(160,240,240,.25)','rgba(4,40,60,.65)'),0)
 let w=`M-420 ${INLET}`;for(let x=-420;x<=-68;x+=6)w+=` L${x} ${INLET+Math.sin(x*.07+t*4)*2.2}`;path(w,'#f2ffff',3)
 c.strokeStyle=ink;c.lineWidth=5
 const s=P('M-440 424 L-400 520 L-90 528 L-64 428 Q-44 418 -34 440 L-2 540 Q-20 640 -120 700 H-460Z');c.save();c.clip(s);c.drawImage(art[0],0,1330,640,342,-470,412,480,300);c.restore();c.stroke(s);c.restore()
}
function surface(r,t,w){ // 관 속 물의 윗면
 if(r.L>=L_FULL||r.L<8)return
 const a=at(RISE_D,r.L),b=at(RISE_D,r.L-4),th=Math.atan2(a.y-b.y,a.x-b.x)
 c.save();c.translate(a.x,a.y);c.rotate(th);path(`M0 ${-w/2+1}Q${5+3*Math.sin(t*9)} 0 0 ${w/2-1}`,'#f4ffff',4.5)
 if(r.surge>.05){c.rotate(Math.PI/2);c.globalAlpha=clamp(r.surge*1.3);cell(splash,twelve(t),6,380,440,-26,-58*r.surge,52,60*r.surge+1)}
 c.restore()
}
// 경첩 문짝 밸브: 어두운 턱은 고정, 밝은 문짝만 (x,y)의 경첩을 축으로 돈다
function ledge(x,y,w,h){c.fillStyle='#34474d';c.strokeStyle=ink;c.lineWidth=2.5;c.beginPath();c.roundRect(x,y,w,h,2);c.fill();c.stroke();path(`M${x+2} ${y+2.2}h${w-4}`,'rgba(190,215,215,.55)',1.4)}
function flap(x,y,len,a){
 c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.roundRect(-1,-4.5,len+1,9,3);c.lineWidth=5;c.strokeStyle=ink;c.stroke();c.fillStyle=wash(0,-4.5,0,4.5,'#fff0a8','#ffcb3d','#d98f1c');c.fill();c.restore()
 ellipse(x,y,7,7,ink);ellipse(x,y,5,5,'#8a9ba0');ellipse(x-1.2,y-1.4,1.8,1.8,'#eef6f6')
}
function checkValve(r){ // 턱이 아래에 있어 위로만 젖혀진다
 const b=r.build??1;c.save();if(b<1){c.translate((1-pop(b))*-150,0);c.globalAlpha=clamp(b*3)}
 ledge(230,567,10,10);ledge(257,567,13,10);flap(234,561,34,-1.36*r.lift);c.restore()
}
function outlet(r,i){
 if(r.waste==='cap'){brass(388,522,64,16);brass(406,512,28,11);return}
 if(r.waste==='gate'){ // 옆으로 젖혀지는 뚜껑: 위쪽 송수관과 솟는 물을 모두 비켜난다
  c.save();c.translate(458,531);c.rotate(1.8*(1-r.shut**2));brass(-76,-7,76,14);brass(-43,-27,10,21);brass(-56,-35,36,10);c.restore()
  ellipse(458,531,7.5,7.5,ink);ellipse(458,531,5,5,'#8a9ba0');return}
 // 턱이 위에 있어, 물살에 밀려 올라간 문짝이 걸리며 출구를 막는다
 const b=r.wbuild??1;c.save();if(b<1){c.translate(0,(1-pop(b))*-150);c.globalAlpha=clamp(b*3)}
 ledge(397,545,12,10);ledge(429,545,14,10);flap(402,561,39,1.4*(1-r.shut));c.restore()
}
const chY=r=>(1-ease(r.chamber))*-420
function chamberShell(r){
 c.save();c.translate(0,chY(r));const m=c.createPattern(metal,'repeat');m.setTransform(new DOMMatrix().scale(.55))
 const box=(x,y,w,h,k,f)=>{c.beginPath();c.roundRect(x,y,w,h,k);c.fillStyle=f;c.fill();c.lineWidth=4;c.strokeStyle=ink;c.stroke()}
 if(r.chamber<1)box(220,372,60,34,3,m);box(164,196,172,184,[62,62,20,20],m);box(156,366,188,20,5,m)
 for(const x of [170,330])brass(x-6,361,12,9)
 c.beginPath();c.roundRect(179,211,142,154,[48,48,10,10]);c.fillStyle='#06171b';c.fill();c.lineWidth=5;c.strokeStyle='#d99a55';c.stroke()
 c.restore()
}
// 공기통 목: 관과 같은 폭으로 이어지고 바닥이 트인 T자 이음
function chamberNeck(r,t,W){
 const w=W-6,open=r.level<360,top=open?336:361,m=c.createPattern(metal,'repeat');m.setTransform(new DOMMatrix().scale(.5))
 // 바깥 쇠관을 공기통 받침까지 잇고, 이음 고리와 볼트를 단다
 c.lineWidth=W+23;c.strokeStyle=ink;c.stroke(P('M250 446V384'));c.lineWidth=W+16;c.strokeStyle=m;c.stroke(P('M250 450V384'))
 c.beginPath();c.roundRect(208,382,84,13,4);c.fillStyle=m;c.fill();c.lineWidth=3.5;c.strokeStyle=ink;c.stroke()
 for(const x of [214,286])brass(x-4,384,8,9)
 // 안쪽 통로: 위로는 공기통, 옆으로는 송수관
 bore('M250 456V361',w)
 c.lineWidth=w+6;c.strokeStyle='#d99a55';c.stroke(P('M269 420H300'));c.lineWidth=w+2;c.strokeStyle='#5a3218';c.stroke(P('M268 420H300'))
 c.lineWidth=w;c.strokeStyle='#06171b';c.stroke(P('M240 420H302'))
 waterIn(`M250 470V${top}`,w,470-top,0,t*(60+150*r.lift),20,open?22:0)
 waterIn('M244 420H330',w,86,0,t*200,24,24)
 if(r.press*r.lift>.02){c.save();for(const [k,col] of [[1,'#a5341c'],[.8,'#dd6b22'],[.42,'#ffb93f']]){c.globalAlpha=1;const g=c.createLinearGradient(0,446,0,384);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=r.press*r.lift*.72;c.lineWidth=w*k;c.strokeStyle=g;c.stroke(P('M250 472V384'))}c.restore()}
}
function chamberInside(r,t){
 c.save();c.translate(0,chY(r));c.save();c.beginPath();c.roundRect(181,213,138,150,[46,46,8,8]);c.clip()
 c.fillStyle=wash(0,213,0,r.level,'#3a2420','#9a5a26',r.air>.6?'#ffcf66':'#e0a452');c.fillRect(181,213,138,150)
 if(r.chamber>=1){let w='M178 '+r.level;for(let x=181;x<=322;x+=4)w+=` L${x} ${r.level+Math.sin(x*.1+t*6)*2.4}`
  const q=new Path2D(w+' V372H178Z');c.fillStyle=tileFill(new DOMMatrix().translateSelf(t*26%400,r.level).scaleSelf(.8));c.fill(q);c.fillStyle=wash(0,r.level,0,365,'rgba(120,230,235,.35)','rgba(7,52,78,.45)');c.fill(q);path(w,'#fff8da',3)
  if(r.lift>.05){c.globalAlpha=r.lift;cell(splash,twelve(t),6,380,440,226,r.level-8,48,Math.max(4,370-r.level));c.globalAlpha=1}
  if(r.push>.3)for(const x of [206,250,294])path(`M${x} ${r.level-34+Math.sin(t*10)*3}v18m-7-7l7 7 7-7`,'#fff6cf',4)}
 path('M196 350V250Q198 230 214 226','rgba(255,255,255,.22)',7);c.restore()
 c.restore()
}

// ---------- 원화 장면 ----------
const K=540/664
// since: 마지막 '쿵'(배수 밸브가 닫힌 순간) 뒤 지난 초. 닫혀 있는 동안에는 물이 끊긴다
function valleyArt(t,since){
 c.drawImage(valley,0,0,664,1182,0,0,540,960);cell(valleyFlow,twelve(t*.8),4,664,612,0,570*K,540,612*K)
 c.drawImage(valleyDry,325*K,705*K,80*K,160*K)
 const out=q=>q<.3?0:.35+.65*(q-.3)/(BEAT-.3)
 let h=0;for(let j=0;j<6;j++){const q=since-j*.02;h+=out(q<0?q+BEAT:q)/6}
 if(h>.03){const H=44*h,W=30*(.6+.4*h);c.globalAlpha=clamp(h*5);cell(splash,twelve(t),6,380,440,365*K-W/2,855*K-H,W,H*1.02);c.globalAlpha=1}
}
// ---------- 배수 밸브: 차츰 세지다가 탁 닫혀 끊기는 물 ----------
const OPEN=.8,OUT_CY=1.4 // 한 번 도는 1.4초 가운데 0.8초만 열린다
const outflow=T=>{if(T<0)return 0;const q=T%OUT_CY;return q<OPEN?.3+.7*ease(q/OPEN*.9+.1):0}
// 물줄기 한 가닥. emit(때)=그때 나온 물의 세기, edge(때)=끊긴 자리에서 0. 물결은 물과 함께 움직인다
function jet(t,emit,edge,x0,y0,vx,vy,g,w0,w1,life,floor=1e4){
 const D=.014,at=a=>{const s=emit(t-a);return [x0+vx*s*a,y0-vy*s*a+g*a*a/2]}
 for(let a=life;a>=0;a-=D){
  const e=edge(t-a);if(e<=.02||!emit(t-a)||!emit(t-a-D))continue
  const [x,y]=at(a);if(y>floor&&a>.3)continue;const [X,Y]=at(a+D),n=Math.hypot(X-x,Y-y),w=mix(w0,w1,a/life)*(.55+.45*emit(t-a))*(.12+.88*e**.6)*(1+.05*Math.sin((t-a)*41))
  const sx=((a-t)*330%220+220)%220,run=Math.max(5,n*1.5)
  c.save();c.globalAlpha=Math.min(1,e*1.7);c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));c.drawImage(streamTile,sx,0,Math.min(39,330*D*1.5),96,-1,-w/2,run+1,w);c.restore()
 }
}
const FLY=.87,LAND=[447,748] // 솟은 물이 바위에 닿기까지의 시간과 자리
function outletScene(t,T){
 photo(0)
 const shutAge=T%OUT_CY-OPEN,open=q=>q>=0&&q%OUT_CY<OPEN
 const emit=q=>open(q)?.8+.2*ease(q%OUT_CY/OPEN*1.3):0,edge=q=>open(q)?clamp(Math.min(q%OUT_CY,OPEN-q%OUT_CY)/.17):0
 // 한 줄기로 솟아 오른쪽 바위로 떨어지고, 곁가지 두 가닥이 바로 옆을 따른다
 jet(T,emit,edge,343,590,92,262,1100,10,18,FLY,LAND[1]);jet(T,emit,edge,349,588,115,300,1100,31,46,FLY,LAND[1]);jet(T,emit,edge,354,590,134,282,1100,9,15,FLY,LAND[1]-6)
 // 출구 가장자리에서 튀는 물
 let h=0;for(let j=0;j<8;j++)h+=outflow(T-j*.016)/8
 if(h>.02){const H=26*h,W=62;c.globalAlpha=clamp(h*4);cell(splash,twelve(t),6,380,440,349-W/2,592-H,W,H);c.globalAlpha=1}
 // 착수 거품은 물이 닿은 뒤 커지고, 물이 끊긴 뒤 잠시 남았다가 꺼진다
 let wet=0;for(let j=0;j<14;j++)wet+=outflow(T-FLY+.1-j*.022)/14
 const hit=outflow(T-FLY)
 if(wet>.02)for(const [dx,dy,w,k] of [[0,0,124,0],[-46,10,64,4]]){
  const x=LAND[0]+dx,y=LAND[1]+dy,W=w*(.55+.45*wet),n=(twelve(t)+k)%12;c.globalAlpha=clamp(wet*1.8);cell(foamSheet,n,6,265,130,x-W/2,y-W*.27,W,W*.49)
  if(hit>0)cell(splash,n,6,380,440,x-W*.42,y-W*.46*hit,W*.84,W*.5*hit);c.globalAlpha=1}
 for(let j=0;j<80;j++){ // 물이 실제로 나온 때, 닿은 때에만 방울이 튄다
  const near=j%3===0,a=fract(t*1.1+noise(j))*.8;if(!outflow(T-a-(near?0:FLY)))continue
  const x0=near?349:LAND[0]-8,y0=near?584:LAND[1]-6,vx=near?70+(noise(j+450)-.5)*190:(noise(j+450)-.55)*230,vy=(near?250:130)+noise(j+970)*130,g=near?1100:760
  drop(x0+vx*a,y0-vy*a+g*a*a/2,.7+1.9*noise(j+22)**2,vx,g*a-vy)
 }
 return shutAge
}
function view(cx,cy,z){ // 화면 밖이 비지 않도록 중심을 제한
 const hx=270/z,hy=480/z;cx=Math.min(540-hx,Math.max(hx,cx));cy=Math.min(960-hy,Math.max(hy,cy));c.translate(270,480);c.scale(z,z);c.translate(-cx,-cy)
}
// 원화 속 송수관 중심선(valley.png 좌표)을 따라 속이 보이는 관을 덧그린다
const PIPE=(()=>{
 const q=[[377,886],[384,868],[387,835],[390,797],[394,770],[401,740],[406.5,716],[414,694],[422,672],[427.5,652],[431.5,636],[436,617],[441,598],[449,575],[456,553],[462.5,537],[471,520],[486,497],[496,482],[504,471],[510,455],[517.5,434],[523,420],[534,394],[537.5,377.5],[539.5,361],[537.5,352],[533,344.5],[522.5,326],[510,311],[502.5,300],[496,294],[489,294]].map(p=>p.map(v=>v*K)),o=[]
 for(let i=0;i<q.length-1;i++){const [A,B,C,D]=[q[Math.max(0,i-1)],q[i],q[i+1],q[Math.min(q.length-1,i+2)]]
  for(let k=0;k<5;k++){const u=k/5,f=j=>.5*(2*B[j]+(C[j]-A[j])*u+(2*A[j]-5*B[j]+4*C[j]-D[j])*u*u+(3*B[j]-A[j]-3*C[j]+D[j])*u*u*u);o.push({x:f(0),y:f(1)})}}
 let l=0;o.forEach((p,i)=>{if(i)l+=Math.hypot(p.x-o[i-1].x,p.y-o[i-1].y);p.l=l;const n=o[Math.min(o.length-1,i+1)],m=o[Math.max(0,i-1)],h=Math.hypot(n.x-m.x,n.y-m.y);p.tx=(n.x-m.x)/h;p.ty=(n.y-m.y)/h})
 o.forEach(p=>{p.u=p.l/l;p.w=mix(5.6,3.7,p.u)});o.len=l;return o
})()
function pipeAt(u){const l=clamp(u)*PIPE.len;let i=PIPE.findIndex(p=>p.l>=l);if(i<1)return PIPE[0];const a=PIPE[i-1],b=PIPE[i],k=(l-a.l)/(b.l-a.l);return {x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),tx:b.tx,ty:b.ty,w:mix(a.w,b.w,k),u:clamp(u)}}
// 관을 따라 u0~u1 구간을 칠한다. half(p): 반폭, off: 중심에서 비켜난 정도(반폭 비율)
function tube(u0,u1,half,col,off=0){
 if(u1-u0<.002)return
 const v=[pipeAt(u0),...PIPE.filter(p=>p.u>u0&&p.u<u1),pipeAt(u1)];c.beginPath()
 v.forEach(p=>{const h=half(p)+off*p.w;c.lineTo(p.x-p.ty*h,p.y+p.tx*h)});v.reverse().forEach(p=>{const h=-half(p)+off*p.w;c.lineTo(p.x-p.ty*h,p.y+p.tx*h)})
 c.closePath();c.fillStyle=col;c.fill()
}
const BEAT=.67 // 내레이션의 '쿵, 쿵, 쿵' 간격
// head: 물이 찬 높이(0~1), since: 마지막 '쿵' 뒤 지난 초
function climb(t,head,since){
 const wave=mix(-.12,head-.02,clamp(since/.34)),hot=since<.34?1:1-ease((since-.34)/.3)
 const bulge=p=>since<.4?1+.32*Math.exp(-(((p.u-wave)/.05)**2)):1
 tube(0,1,p=>p.w*bulge(p)+1.5,ink);tube(0,1,p=>p.w*bulge(p)+.4,'#aebcbc');tube(0,1,p=>p.w*.16,'#f4f7ee',.9)
 tube(0,1,p=>p.w*.8*bulge(p),'#071d26')
 tube(0,head,p=>p.w*.76*bulge(p),'#0d6c98');tube(0,head,p=>p.w*.5*bulge(p),'#219cc6',.1);tube(0,head,p=>p.w*.13,'#9beafa',.42)
 // 위로 흐르는 붓자국: 길이와 위치가 제각각인 가는 결
 const run=head*1.15+t*.03
 for(let j=0;j<26;j++){const q=fract(noise(j+300)+run*(.8+.4*noise(j+340)))*1.05,len=.018+.03*noise(j+320),a=q-len,b=Math.min(q,head-.004)
  if(a>0&&b>a){const m=(a+b)/2;tube(a,b,p=>p.w*.11*Math.max(0,1-Math.abs(p.u-m)/(b-a)*2),j%3?'rgba(205,247,255,.85)':'rgba(7,70,104,.8)',(noise(j+360)-.5)*.95)}}
 // 쿵 하고 밀려 올라가는 물마루
 if(hot>0)for(const [r,al] of [[.09,.14],[.075,.16],[.06,.18],[.045,.22],[.03,.3],[.016,.45]])tube(Math.max(0,wave-r),Math.min(head,wave+r*.5),p=>p.w*.74*bulge(p),`rgba(214,250,255,${al*hot})`)
 // 이음쇠
 for(let j=0;j<18;j++){const p=pipeAt(j/18+.006),h=p.w+2.6;c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ty,p.tx));rect(-2.6,-h-.7,5.2,2*h+1.4,ink,1.4);rect(-1.7,-h,3.4,2*h,wash(0,-h,0,h,'#6d7476','#eef0e4','#9aa3a2','#474f52'),1);c.restore()}
 if(head<.995){ // 물머리: 거품과 튀는 방울
  const p=pipeAt(head),push=since>.16&&since<.62?Math.sin((since-.16)/.46*Math.PI):0;c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.ty,p.tx)+Math.PI/2)
  ellipse(0,0,p.w*.76,1.7+push,'#f6ffff');if(push>.05){const h=20*push,w=15;cell(splash,twelve(t),6,380,440,-w/2,-h+1,w,h)}
  c.restore()
 }
}
function wheel(x,y,a){ // 눕혀 본 밸브 손잡이
 const R=74,q=25,pt=b=>[x+Math.cos(b)*R,y+Math.sin(b)*q]
 const ring=(from,to)=>{for(const [w,col,dy] of [[19,ink,0],[13,'#8e2c1f',0],[7,'#b8452c',-2],[2.4,'#f3a878',-4.5]]){c.beginPath();c.ellipse(x,y+dy,R,q,0,from,to);c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
 c.lineCap='butt';ring(Math.PI,tau);c.lineCap='round'
 for(let j=0;j<4;j++){const [X,Y]=pt(a+j*Math.PI/2);path(`M${x} ${y}L${X} ${Y}`,ink,13);path(`M${x} ${y}L${X} ${Y}`,'#a03a26',7.5);path(`M${x} ${y-2}L${X} ${Y-2}`,'#d9794f',2)}
 c.lineCap='butt';ring(0,Math.PI)
 ellipse(x,y-1,17,10,ink);ellipse(x,y-2,14,7.5,'#b9853f');ellipse(x-3,y-4,7,3,'#ffe3a0')
 for(let j=0;j<16;j++){const b=noise(j+610)*tau;ellipse(x+Math.cos(b)*R,y+Math.sin(b)*q+2,1.2+2.4*noise(j+630),1.4,'rgba(60,24,14,.55)')}
}
const SHUT_TAP=2.35,TAP_X=401,TAP_Y=414,POOL=574
function faucetScene(t,T){
 // 배경·관·놋쇠·물통은 원화 조각, 손잡이와 물만 코드로 움직인다
 const h=SHUT_TAP,hit=T-h,sh=hit>0&&hit<.9?Math.sin(hit*75)*7*(1-hit/.9):0,turn=ease((T-h+.5)/.5),fall=.34
 c.save();view(275,440,1.03+.04*T/5.2);c.drawImage(faucetBg,0,0,540,960)
 // 물통
 const k=.95,ox=-46,oy=POOL-180*k;c.save();c.translate(0,2*(oy+520*k));c.scale(1,-1);c.drawImage(tubArt,0,440,664,82,ox,oy+440*k,664*k,82*k);c.restore();c.drawImage(tubArt,ox,oy,664*k,522*k)
 // 수면의 물결: 물이 닿는 동안만 새로 생긴다
 for(let j=0;j<7;j++){const f=fract(T*.8+j/7),born=T-f/.8;if(born>h+fall)continue;c.beginPath();c.ellipse(TAP_X-24*f,POOL+4,16+f*150,4+f*30,0,0,tau);c.strokeStyle=`rgba(215,245,250,${.7*(1-f)**1.4})`;c.lineWidth=2.4-f;c.stroke()}
 const emit=q=>q<h?1-.45*ease((q-h+.4)/.4):0,edge=q=>clamp((h-q)/.05)
 jet(T,emit,edge,TAP_X,TAP_Y-4,0,-330,760,37,29,fall)
 const wet=1-ease((hit-fall)/.45)
 if(wet>0){c.globalAlpha=wet;cell(foamSheet,twelve(t),6,265,130,TAP_X-50,POOL-22,100,48);if(hit<fall)cell(splash,twelve(t),6,380,440,TAP_X-42,POOL-46,84,52);c.globalAlpha=1}
 for(let j=0;j<34;j++){const a=fract(t*1.3+noise(j))*.5;if(T-a>h+fall)continue;const vx=(noise(j+450)-.5)*210,vy=130+noise(j+970)*110;if(620*a*a-vy*a>14)continue;drop(TAP_X+vx*a,POOL-4-vy*a+620*a*a,.7+1.5*noise(j+22)**2,vx,1240*a-vy)}
 if(hit>.8){const a=(hit-.8)%1.1;if(a<.52)drop(TAP_X+4,TAP_Y+6+590*a*a,2.8,0,300)}
 // 떨리는 관
 c.save();c.translate(sh*.5,sh-46);c.drawImage(faucetPipe,-80,258,532,229.6)
 brass(288,166,16,40);c.drawImage(faucetNeck,262,194,68,100)
 c.save();c.translate(296,182);c.scale(.8,.8);wheel(0,0,.35+turn*2.3);c.restore()
 if(hit>0&&hit<1.5){const p=ease(hit/.55);c.save();c.globalCompositeOperation='screen';c.globalAlpha=1-ease((hit-.5)/.9)
  for(const [w,col] of [[60,'rgba(255,120,30,.34)'],[34,'rgba(255,160,50,.5)'],[10,'rgba(255,236,170,.9)']]){c.setLineDash([590*p,2000]);path('M401 456V395Q401 324 326 324H-80',col,w)}c.restore()}
 c.restore()
 if(hit>0&&hit<1)for(let j=0;j<3;j++){const p=clamp(hit*1.6-j*.18);if(p>0&&p<1)for(const sx of [-1,1]){c.beginPath();c.arc(186,278,52+p*70,sx<0?2.55:-.58,sx<0?3.73:.58);c.strokeStyle=`rgba(255,240,170,${.95*(1-p)})`;c.lineWidth=6;c.stroke()}}
 atmosphere(t);c.restore()
 if(hit>=0)sfx('쿵!',140,430,hit,70)
}
const f11=T=>(T-.12)%BEAT
function painted(t,i){
 const s=cuts[i][0],T=t-s,u=T/(endOf(i)-s);let snap=-1;c.save()
 if(i===0){const k=ease((T-.5)/3.3);view(mix(285,345,k),mix(735,300,k),mix(1.75,1.35,k));valleyArt(t,(t+.3)%BEAT);climb(t,1,(t+.3)%BEAT)}
 else if(i===11){ // 한 번 칠 때마다 물머리가 한 칸 오르고 카메라가 따라간다
  const B=Math.max(0,T-.12),n=Math.floor(B/BEAT),f=B-n*BEAT,step=q=>clamp(.14+.172*(Math.floor(q/BEAT)+ease((q%BEAT-.15)/.28)))
  let eye=0;for(let j=0;j<8;j++)eye+=step(Math.max(0,B-j*.09))/8
  const p=pipeAt(eye),z=mix(1.75,2.05,ease(u)),j=f<.25?(1-f/.25)*Math.sin(f*75)*2.2:0
  view(mix(p.x-18,p.x-8,u),mix(p.y+20,p.y+30,u)+j,z);valleyArt(t,f);climb(t,step(B),f)}
 else if(i===12){view(285,600,1.27+.07*u);tankScene(t)}
 else if(i===13){const q=T%OUT_CY-OPEN,j=q>0&&q<.22?(1-q/.22)*Math.sin(q*80)*2.4:0;view(mix(356,350,u),mix(688,680,u)+j,mix(1.8,1.73,u));outletScene(t,T);snap=T>0?q:-1}
 else{view(mix(300,285,u),mix(566,552,ease(u)),mix(1.24,1.18,ease(u)));outletScene(t,T)}
 atmosphere(t);leaves(t);c.restore()
 if(i===13&&snap>=0)sfx('탁!',112,330,snap,50)
 if(i===11)sfx('쿵!',112,330,T<.12?-1:f11(T),50)
}

// ---------- 채널 공통 화면 틀 ----------
function pill(x,y,str,right,dot,bg='rgba(9,13,21,.88)',border='rgba(255,255,255,.26)',col='#fff'){
 c.save();c.font='800 16px '+SANS;const w=c.measureText(str).width+(dot?42:28);if(right)x-=w
 rect(x,y,w,34,bg,17);c.lineWidth=1.4;c.strokeStyle=border;c.beginPath();c.roundRect(x,y,w,34,17);c.stroke()
 if(dot)ellipse(x+17,y+17,4.5,4.5,sun);c.fillStyle=col;c.textAlign='left';c.fillText(str,x+(dot?28:14),y+22.7);c.restore();return w
}
// side: 1이면 x가 왼쪽 끝, -1이면 x가 오른쪽 끝. 짧은 선으로 대상을 가리킨다
function tag(x,y,str,col=cream,side=0){c.save();c.font='800 17px '+SANS;const w=c.measureText(str).width+28;if(side){path(`M${x} ${y-5.5}h${side*16}`,col,2.5);x+=side*(16+w/2)}const bx=Math.min(528-w,Math.max(12,x-w/2));rect(bx,y-22,w,33,'rgba(9,13,21,.9)',9);rect(bx,y-22,4,33,col,2);c.fillStyle=col;c.textAlign='center';c.fillText(str,bx+w/2+2,y+.8);c.restore()}
function caption(msg){
 const lines=msg.split('|').map(l=>l.split('*'));c.save();c.font='900 28px '+SANS
 const wide=lines.map(l=>c.measureText(l.join('')).width),k=Math.min(1,476/Math.max(...wide)),w=Math.max(...wide)*k+40,h=26+lines.length*38,y=756-h
 rect(270-w/2,y,w,h,'rgba(7,10,17,.86)',13);c.lineWidth=1.3;c.strokeStyle='rgba(255,255,255,.24)';c.beginPath();c.roundRect(270-w/2,y,w,h,13);c.stroke()
 c.font='900 '+28*k+'px '+SANS;c.textAlign='left'
 lines.forEach((l,j)=>{let x=270-wide[j]*k/2;l.forEach((s,n)=>{c.fillStyle=n%2?sun:'#fff';c.fillText(s,x,y+41+j*38);x+=c.measureText(s).width})});c.restore()
}
function bigTitle(kick,a,b,y,T){
 const k=.8+.2*pop(T/.45);c.save();c.translate(36,y);c.scale(k,k);c.font='900 18px '+SANS;const w=c.measureText(kick).width+24
 rect(0,-34,w,32,'#e11d48',6);c.fillStyle='#fff';c.textAlign='left';c.fillText(kick,12,-11.5)
 text(a,0,48,50,'#fff','left',SANS,900,.17);if(b)text(b,0,108,50,sun,'left',SANS,900,.17);c.restore()
}
let pos=0,playing=false,start=0,last=-1,ready=false,request,speed=1
const sec=t=>t.toFixed(1),clock=t=>'00:00'.slice(0,0)+String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(1).padStart(4,'0')
const plain=m=>m.replace('|',' ').replaceAll('*','')
const buttons=cuts.map(([s,name],i)=>{const b=document.createElement('button');b.className='cut';b.innerHTML=`<span><b>CUT ${i+1}</b><b>${sec(s)}–${sec(endOf(i))}s</b></span>${name}`;b.onclick=()=>move(s);$('list').append(b);return b})
function draw(t){
 if(!ready)return
 const i=cuts.findLastIndex(k=>t>=k[0]),[s,name,msg,note,badge]=cuts[i],T=t-s
 c.setTransform(2,0,0,2,0,0);c.lineCap=c.lineJoin='round'
 if(CAM[i])rigScene(Math.min(t,endOf(i)-1e-4),i);else if(i===4)faucetScene(t,T);else painted(t,i)
 c.lineCap=c.lineJoin='round';drawSfx()
 shade(0,120,'rgba(6,9,15,.72)','rgba(6,9,15,0)');shade(590,370,'rgba(6,9,15,0)','rgba(6,9,15,.82)')
 pill(20,22,'알고 보니',false,true);pill(520,22,badge,true,false,/^문제|^대가/.test(badge)?'rgba(225,29,72,.92)':undefined,/^문제|^대가/.test(badge)?'transparent':'rgba(250,204,21,.6)',/^문제|^대가/.test(badge)?'#fff':sun)
 if(i===0&&T<3.4){c.save();c.globalAlpha=1-ease((T-2.9)/.5);bigTitle('전기 0 · 모터 0','물이 산을','거꾸로 오른다?',126,T+.45);c.restore()}
 if(i===14)bigTitle('물 수 水 · 칠 격 擊','수격펌프','',126,T)
 caption(msg)


 if(last!==i){
  buttons[last]?.classList.remove('active');buttons[i].classList.add('active');last=i
  $('current').textContent=`${i+1}. ${name}`;$('range').textContent=`${sec(s)}–${sec(endOf(i))}초`;$('script').textContent=plain(msg);$('note').textContent='화면 구성: '+note
 }
 $('seek').value=t;$('time').textContent=clock(t)+' / '+clock(DURATION)
}
const voice=$('voice')
function move(t){pos=t;start=performance.now()-t*1000/speed;if(Math.abs(voice.currentTime-t)>.03)voice.currentTime=t;draw(t)}
function tick(now){
 if(!playing)return
 const own=(now-start)*speed/1000,heard=voice.currentTime
 // 화면 시계는 매끄럽게 가되, 소리와 0.05초 넘게 벌어지면 소리에 맞춘다
 if(!voice.paused&&voice.readyState>1&&Math.abs(own-heard)>.05)start=now-heard*1000/speed
 pos=Math.min(DURATION,Math.max(0,(now-start)*speed/1000));draw(pos)
 if(pos>=DURATION)pause();else request=requestAnimationFrame(tick)
}
function pause(){playing=false;voice.pause();cancelAnimationFrame(request);$('play').textContent='재생'}
function toggle(){
 if(playing)return pause()
 playing=true;move(pos>=DURATION-.02?0:pos);voice.playbackRate=speed;voice.play().catch(()=>{});$('play').textContent='일시정지';request=requestAnimationFrame(tick)
}
$('play').onclick=$('frame').onclick=toggle
$('reset').onclick=()=>{pause();move(0)}
$('seek').max=DURATION;$('seek').oninput=e=>move(+e.target.value)
$('rate').onchange=e=>{speed=voice.playbackRate=+e.target.value;move(pos)}
$('step').onclick=()=>{pause();move(Math.min(DURATION,pos+1/30))}
document.onkeydown=e=>{if(e.code==='Space'&&!/BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();toggle()}}
Promise.all(art.map(a=>a.decode())).then(async()=>{
 ready=true;$('frame').style.opacity=0
 // 첫 재생에서 멈칫하지 않도록 컷마다 미리 그려 둔다
 for(let i=0;i<cuts.length;i++)for(const k of [.05,.32,.46,.58,.7]){if(playing)break;draw(mix(cuts[i][0],endOf(i),k));if(k>.6)await new Promise(requestAnimationFrame)}
 if(!playing)move(pos)
 $('frame').style.opacity=1
}).catch(()=>$('script').textContent='원화 파일을 불러오지 못했습니다.')
