// 「알고 보니」 원화 애니메이션 공용 코드. 주제별 그림은 각 편의 scenes.js에 만든다.
// 좌표는 540×960. 모든 그림은 시간 t(초)만으로 정해진다(Math.random·누적 상태 금지): 탐색·재생·렌더가 같은 화면을 낸다.
const KIT=document.currentScript.src.replace(/[^/]*$/,'')
document.body.innerHTML=`<main class="shell"><section class="player"><canvas id="frame" width="1080" height="1920"></canvas><audio id="voice" preload="auto"></audio>
<div class="panel controls"><div class="row"><button id="play">재생</button><button id="reset">처음</button><button id="step">+1프레임</button><select id="rate" aria-label="재생 속도"><option value=".25">0.25배</option><option value=".5">0.5배</option><option value="1" selected>1배</option></select><span id="time"></span></div><input id="seek" type="range" min="0" step=".01" value="0" aria-label="재생 위치"></div></section>
<aside><div class="panel"><h1 id="title"></h1><div class="row" id="chips"></div></div><div class="panel"><h2>현재 컷 내레이션 및 화면</h2><div class="now"><div><span id="current"></span><span id="range"></span></div><p id="script"></p><p id="note"></p></div></div>
<div class="panel"><h2>컷 목록</h2><div id="list"></div></div><div class="panel src" id="source"></div></aside></main>`
const $=id=>document.getElementById(id),c=$('frame').getContext('2d')

const ink='#0a1a1e',cream='#fff6e0',sun='#facc15',aqua='#96f4ff',tau=Math.PI*2,lenOf=i=>endOf(i)-cuts[i][0]
const SANS='Pretendard,SUIT,"Noto Sans KR","Malgun Gothic",sans-serif'
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x)),mix=(a,b,u)=>a+(b-a)*u
const pop=x=>x<=0?0:x>=1?1:1+Math.pow(2,-9*x)*Math.sin((x*8-.75)*tau/3)
const fract=n=>n-Math.floor(n),noise=n=>fract(Math.sin(n*37.91+13.8)*71371.1)
const twelve=t=>Math.floor(Math.max(0,t)*12+1e-6)%12
// 공용 재료: 어두운 숲 배경, 쇠 질감, 관 속 물결, 원화 물보라·거품·물줄기
const sheet=n=>{const i=new Image();i.src=KIT+'art/'+n;return i}
const rigBg=sheet('rig-bg.webp'),metal=sheet('metal.webp'),waterTile=sheet('water-tile.webp'),splash=sheet('splash.webp'),foamSheet=sheet('foam.webp'),streamTile=sheet('stream.webp')

// ---------- 기본 도형과 글자 ----------
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
const paths=new Map(),P=d=>{if(!paths.has(d))paths.set(d,new Path2D(d));return paths.get(d)}
function path(d,s,w){c.lineWidth=w;c.strokeStyle=s;c.stroke(new Path2D(d))}
function ellipse(x,y,r,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
function text(msg,x,y,size,col=cream,align='center',font=SANS,weight=800,edge=.09){
 c.save();c.font=weight+' '+size+'px '+font;c.textAlign=align;c.lineJoin='round'
 c.strokeStyle='rgba(5,12,18,.88)';c.lineWidth=Math.max(2,size*edge);c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y);c.restore()
}
function wash(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((s,j)=>g.addColorStop(j/(colors.length-1),s));return g
}
function shade(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,540,h,g)}
function cell(img,k,cols,w,h,x,y,W,H){c.drawImage(img,k%cols*w,Math.floor(k/cols)*h,w,h,x,y,W,H)}
// ---------- 화면 틀: 배지, 이름표, 자막, 제목, 효과 글자 ----------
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
// ---------- 카메라와 공기 ----------
// view(중심x, 중심y, 배율): 화면 밖이 비지 않도록 중심을 제한
function view(cx,cy,z){
 const hx=270/z,hy=480/z;cx=Math.min(540-hx,Math.max(hx,cx));cy=Math.min(960-hy,Math.max(hy,cy));c.translate(270,480);c.scale(z,z);c.translate(-cx,-cy)
}
// 부딪힌 뒤 0.35초 동안의 흔들림. age=부딪힌 뒤 지난 초
const jolt=(age,power=6)=>age>=0&&age<.35?(1-age/.35)*Math.sin(age*70)*power:0
function atmosphere(t){
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<3;i++){
 let x=395+35*i+15*Math.sin(.6*t+i)
 let beam=c.createLinearGradient(x,0,x-265,610)
 beam.addColorStop(0,'#ffdf813d');beam.addColorStop(1,'#ffc65200')
 c.beginPath();c.moveTo(x,0);c.lineTo(x+12,0);c.lineTo(x-190,610);c.lineTo(x-308,610);c.fillStyle=beam;c.fill()
 }
 for(let j=0;j<55;j++)ellipse(fract(noise(j)+t*.02)*540,fract(noise(j+71)-t*.045)*900,.4+noise(j+67)*1.4,1.4,'#ffdc8890')
 c.restore()
}
function leaves(t){
 for(let j=0;j<8;j++){
 let a=fract(t*.12+noise(j+50)),x=550-610*a+52*Math.sin(j+t*1.6),y=70+noise(j+9)*300+a*420
 c.save();c.translate(x,y);c.rotate(Math.sin(j+t*2.4)+.3)
 c.scale(1,Math.cos(t*4+j));c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(3,-10,13,0);c.quadraticCurveTo(-1,9,-12,0);c.fillStyle=j%2?'#adbc40':'#e4b531';c.fill()
 path('M-12 0 L10 0','#5f6429',1);c.restore()
 }
}
// 단면 컷의 배경: 카메라보다 느리게 움직이는 어두운 숲
function darkWoods(cx=270,cy=480,z=1){const k=1.16+.1*(z-1);c.save();c.translate(270-(cx-270)*.16,480-(cy-480)*.16);c.scale(k,k);c.drawImage(rigBg,-270,-480,540,960);c.restore();rect(0,0,540,960,'rgba(3,14,18,.22)')}
// ---------- 쇠와 황동 ----------
function metalStroke(d,w){
 const p=P(d);c.lineWidth=w+7;c.strokeStyle=ink;c.stroke(p)
 const m=c.createPattern(metal,'repeat');m.setTransform(new DOMMatrix().scale(.5));c.lineWidth=w;c.strokeStyle=m;c.stroke(p)
}
function bore(d,w){const p=P(d);c.lineWidth=w+6;c.strokeStyle='#d99a55';c.stroke(p);c.lineWidth=w+2;c.strokeStyle='#5a3218';c.stroke(p);c.lineWidth=w;c.strokeStyle='#06171b';c.stroke(p)}
function brass(x,y,w,h){
 rect(x-1.2,y-1.2,w+2.4,h+2.4,'#191819',3)
 rect(x,y,w,h,wash(x,y,x+w,y,'#693e25','#c18b4d','#ffe9a4','#b97a39','#673819','#edb459'),2)
 rect(x,y,w,1.5,'#fff2be',1);rect(x,y+h-2.5,w,2.5,'#4a281bb0',1)
}
// ---------- 물 ----------
const probe=document.createElementNS('http://www.w3.org/2000/svg','path')
const at=(d,l)=>{probe.setAttribute('d',d);return probe.getPointAtLength(l)}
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
function drop(x,y,r,dx,dy){
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
 let h=r*(1.12+Math.min(1.65,Math.hypot(dx,dy)/780))
 ellipse(0,0,h,r,'rgba(255,248,225,0.88)')
 ellipse(.1*r,.04*r,h*.74,r*.7,'rgba(98,154,178,0.82)')
 ellipse(-h*.36,-r*.36,h*.42,r*.28,'rgba(255,255,255,0.95)')
 c.restore()
}
// ---------- 재생기 ----------
// film({title, chips, source, voice, duration, art, cuts:[{at,name,say,note,badge,alert,draw(t,T,u)}]})
// say: '|' 줄바꿈(최대 2줄), *노란 강조*. draw의 t=전체 초, T=컷 안의 초, u=컷 진행 0~1
let film,buttons=[],pos=0,playing=false,start=0,last=-1,ready=false,request,speed=1
const endOf=i=>film.cuts[i+1]?.at??film.duration
const sec=t=>t.toFixed(1),clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(1).padStart(4,'0'),plain=m=>m.replace('|',' ').replaceAll('*','')
function draw(t){
 if(!ready)return
 const i=film.cuts.findLastIndex(k=>t>=k.at),k=film.cuts[i],e=endOf(i),T=Math.min(t,e-1e-4)-k.at
 c.setTransform(2,0,0,2,0,0);c.lineCap=c.lineJoin='round'
 c.save();k.draw(k.at+T,T,T/(e-k.at));c.restore()
 c.lineCap=c.lineJoin='round';drawSfx()
 shade(0,120,'rgba(6,9,15,.72)','rgba(6,9,15,0)');shade(590,370,'rgba(6,9,15,0)','rgba(6,9,15,.82)')
 pill(20,22,'알고 보니',false,true);pill(520,22,k.badge,true,false,k.alert?'rgba(225,29,72,.92)':undefined,k.alert?'transparent':'rgba(250,204,21,.6)',k.alert?'#fff':sun)
 k.title?.(T);caption(k.say)
 if(last!==i){
  buttons[last]?.classList.remove('active');buttons[i].classList.add('active');last=i
  $('current').textContent=`${i+1}. ${k.name}`;$('range').textContent=`${sec(k.at)}–${sec(e)}초`;$('script').textContent=plain(k.say);$('note').textContent='화면 구성: '+k.note
 }
 $('seek').value=t;$('time').textContent=clock(t)+' / '+clock(film.duration)
}
const voice=$('voice')
function move(t){pos=t;start=performance.now()-t*1000/speed;if(Math.abs(voice.currentTime-t)>.03)voice.currentTime=t;draw(t)}
function tick(now){
 if(!playing)return
 const own=(now-start)*speed/1000,heard=voice.currentTime
 // 화면 시계는 매끄럽게 가되, 소리와 0.05초 넘게 벌어지면 소리에 맞춘다
 if(!voice.paused&&voice.readyState>1&&Math.abs(own-heard)>.05)start=now-heard*1000/speed
 pos=Math.min(film.duration,Math.max(0,(now-start)*speed/1000));draw(pos)
 if(pos>=film.duration)pause();else request=requestAnimationFrame(tick)
}
function pause(){playing=false;voice.pause();cancelAnimationFrame(request);$('play').textContent='재생'}
function toggle(){
 if(playing)return pause()
 playing=true;move(pos>=film.duration-.02?0:pos);voice.playbackRate=speed;voice.play().catch(()=>{});$('play').textContent='일시정지';request=requestAnimationFrame(tick)
}
$('play').onclick=$('frame').onclick=toggle
$('reset').onclick=()=>{pause();move(0)}
$('seek').oninput=e=>move(+e.target.value)
$('rate').onchange=e=>{speed=voice.playbackRate=+e.target.value;move(pos)}
$('step').onclick=()=>{pause();move(Math.min(film.duration,pos+1/30))}
document.onkeydown=e=>{if(e.code==='Space'&&!/BUTTON|SELECT/.test(e.target.tagName)){e.preventDefault();toggle()}}
function startFilm(f){
 film=f;document.title=$('title').textContent=f.title;$('source').innerHTML=f.source||'';$('seek').max=f.duration;if(f.voice)voice.src=f.voice
 $('chips').innerHTML=[...(f.chips||[]),`9:16 · ${f.duration}초 · ${f.cuts.length}컷`].map(s=>`<span class="chip">${s}</span>`).join('')
 buttons=f.cuts.map((k,i)=>{const b=document.createElement('button');b.className='cut';b.innerHTML=`<span><b>CUT ${i+1}</b><b>${sec(k.at)}–${sec(endOf(i))}s</b></span>${k.name}`;b.onclick=()=>move(k.at);$('list').append(b);return b})
 const all=[rigBg,metal,waterTile,splash,foamSheet,streamTile,...Object.values(f.art||{})]
 return Promise.all(all.map(a=>a.decode())).then(async()=>{
  ready=true;$('frame').style.opacity=0 // 첫 재생에서 멈칫하지 않도록 컷마다 미리 그려 둔다
  for(let i=0;i<f.cuts.length;i++)for(const k of [.05,.32,.46,.58,.7]){if(playing)break;draw(mix(f.cuts[i].at,endOf(i),k));if(k>.6)await new Promise(requestAnimationFrame)}
  if(!playing)move(pos);$('frame').style.opacity=1
 }).catch(e=>{$('script').textContent='그림 파일을 불러오지 못했습니다: '+e.message})
}
