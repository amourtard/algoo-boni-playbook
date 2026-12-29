const $=id=>document.getElementById(id), c=$('frame').getContext('2d')
const cuts=[
[0,'계곡의 펌프','이 펌프, 물을 계속|밖으로 뿜어냅니다.'],
[2.7,'산 위의 물탱크','그런데 물은 어떻게|저 위까지 올라갈까요?'],
[5.8,'동력의 정체','전기도 모터도 없이,|물의 낙차를 씁니다.'],
[8.8,'흐름이 빨라지면','물이 비탈을 내려와|배수 밸브로 빠져나갑니다.'],
[12.2,'닫히는 순간','물살이 빨라지면|배수 밸브가 탁 닫힙니다.'],
[15,'수격 현상','흐르던 물이 급히 멈추면|관 속 압력이 치솟죠.'],
[18,'열리는 물길','이 압력으로 다른 밸브가 열려|물 일부가 압력통에 들어갑니다.'],
[21.8,'공기의 힘','통 안에 눌린 공기가|물을 산 위로 밀어냅니다.'],
[25.4,'다시 처음으로','압력이 떨어지면|배수 밸브가 다시 열리죠.'],
[28.3,'자동으로 반복','이 동작을 반복하면|조금씩 물이 올라갑니다.'],
[31.5,'도착','많은 물이 내려오는 힘으로|적은 물을 끌어올리는 겁니다.'],
[34.2,'이름 공개','바로 수격펌프입니다.']]
const DURATION=36
const art=['dry.png','hills.png','cutaway.png','valley.png','splash.webp','valley-flow.webp'].map(src=>{let a=new Image();a.src=src;return a})
const [,,,valley,splash,valleyFlow]=art
const ink='#0a2228',cream='#fff6e0',sun='#ffd27d',aqua='#96f4ff',tau=Math.PI*2
const SERIF='"Noto Serif KR","Batang",serif',SANS='"Noto Sans KR","Malgun Gothic",sans-serif'
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function path(d,s,w){c.lineWidth=w;c.strokeStyle=s;c.stroke(new Path2D(d))}
function ellipse(x,y,r,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
function text(msg,x,y,size,col=cream,align='center',font=SANS,weight=800){
 c.save()
 c.font=weight+' '+size+'px '+font
 c.textAlign=align
 c.shadowColor='rgba(0,14,18,0.85)';c.shadowBlur=10;c.shadowOffsetY=2
 c.strokeStyle='rgba(5,18,20,0.68)';c.lineWidth=Math.max(2,size*.09)
 c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y)
 c.restore()
}
function shade(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,540,h,g)}
function photo(k){
 if(k===0)c.drawImage(art[0],0,0,540,960)
 else c.drawImage(art[1],k===1?0:666,0,664,1182,0,0,540,960)
}
function flow(d,t,col=aqua,w=4,dash=[16,20]){
 c.save();c.setLineDash(dash);c.lineDashOffset=-t;path(d,col,w);c.restore()
}
function tag(x,y,str,col=cream){
 c.save()
 c.font='700 15px '+SANS
 let tw=c.measureText(str).width,w=tw+26,h=30,bx=Math.min(528-w,Math.max(12,x-w/2)),by=y-20
 rect(bx,by,w,h,'rgba(7,22,26,0.82)',15)
 c.lineWidth=1.2;c.strokeStyle=col===sun?'rgba(255,210,125,0.48)':col===aqua?'rgba(150,244,255,0.48)':'rgba(255,246,224,0.34)'
 c.beginPath();c.roundRect(bx,by,w,h,15);c.stroke()
 c.restore()
 text(str,bx+w/2,by+20.5,15,col,'center',SANS,700)
}
const fmt=t=>'00:'+String(Math.floor(t)).padStart(2,'0')
let pos=0,playing=false,start=0,last=-1,ready=false
const buttons=cuts.map(([s,name],i)=>{
 let el=document.createElement('button');el.innerHTML='<small>'+fmt(s)+'</small>'+name
 el.onclick=()=>move(s);$('list').append(el);return el
})
function draw(t){
 if(!ready)return
 let i=cuts.findLastIndex(k=>t>=k[0]),[s,name,msg]=cuts[i]
 let e=i<cuts.length-1?cuts[i+1][0]:DURATION
 c.setTransform(2,0,0,2,0,0);c.lineCap=c.lineJoin='round'
 if(window.renderWater)renderWater(t,i,s,e)
 // Soft cinematic scrims (bottom scrim covers 9:16 safe-zone subtitles)
 shade(0,135,'rgba(2,18,19,0.68)','rgba(2,18,19,0)')
 shade(615,345,'rgba(0,15,18,0)','rgba(0,14,17,0.92)')
 // Brand mark (serif editorial style)
 text('알고 보니',36,62,20,cream,'left',SERIF,700)
 rect(37,72,28,2.5,sun,1)
 // Hook & Reveal titles (Noto Serif KR)
 if(i===0)text('전기 없이?',270,164,48,sun,'center',SERIF,900)
 if(i===11)text('수격펌프',270,168,54,sun,'center',SERIF,900)
 // Subtitles raised into Shorts/Reels UI safe zone (y=738, 782)
 let lines=msg.split('|')
 lines.forEach((a,j)=>text(a,270,738+j*44,29,j===1?sun:cream,'center',SANS,800))
 if(last!==i){
 if(last>=0)buttons[last].classList.remove('active')
 buttons[i].classList.add('active')
 let list=$('list'),offset=buttons[i].getBoundingClientRect().top-list.getBoundingClientRect().top
 if(offset<0||offset>list.clientHeight-48)list.scrollTop+=offset-list.clientHeight/2
 $('current').textContent=String(i+1).padStart(2,'0')+' / 12　'+name
 $('script').textContent=msg.replace('|',' ');last=i
 }
 $('seek').value=t;$('time').textContent=fmt(t)+' / 00:36'
}
function move(t){pos=t;start=performance.now()-t*1000/speed;draw(t)}
function tick(now){
 if(!playing)return
 pos=Math.min(DURATION,Math.max(0,(now-start)*speed/1000));draw(pos)
 if(pos>=DURATION)pause();else request=requestAnimationFrame(tick)
}
let request,speed=1
if($('rate')){
 $('rate').onchange=e=>{speed=+e.target.value;move(pos)}
 $('step').onclick=()=>{pause();move(Math.min(DURATION,pos+1/30))}
}
function pause(){playing=false;cancelAnimationFrame(request);$('play').textContent='▶ 재생'}
function toggle(){
 if(playing)return pause()
 playing=true;move(pos>=DURATION?0:pos);$('play').textContent='Ⅱ 일시정지';request=requestAnimationFrame(tick)
}
$('play').onclick=$('frame').onclick=toggle
$('reset').onclick=()=>{pause();move(0)}
$('seek').oninput=e=>move(+e.target.value)
document.onkeydown=e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}}
Promise.all(art.map(a=>a.decode())).then(()=>{ready=true;move(pos)}).catch(()=>$('script').textContent='원화 파일을 불러오지 못했습니다.')
