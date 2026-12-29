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
const art=(window.renderWater?['dry.png','hills.png','cutaway.png']:['style-reference.png','valley.png']).map(src=>{let a=new Image();a.src=src;return a})
const ink='#0a2228',cream='#fff5dc',sun='#ffce76',aqua='#92f6ff',tau=Math.PI*2
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
function rect(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function path(d,s,w){c.lineWidth=w;c.strokeStyle=s;c.stroke(new Path2D(d))}
function ellipse(x,y,r,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,tau);c.fill()}
function text(msg,x,y,size,col=cream,align='center'){
 c.save();c.font='900 '+size+'px "Malgun Gothic",sans-serif';c.textAlign=align;c.shadowColor='#001419';c.shadowBlur=9;c.shadowOffsetY=3;c.strokeStyle='#071819b0';c.lineWidth=3;c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y);c.restore()
}
function shade(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,y,540,h,g)}
function photo(k){
 if(k===0)c.drawImage(art[0],0,0,540,960)
 else c.drawImage(art[1],k===1?0:666,0,664,1182,0,0,540,960)
}
function spray(t,tank){
 for(let i=0;i<85;i++){
 let a=(t*(1.2+i%5*.11)+i*.618)%1,x,y
 if(tank){x=320+Math.sin(i*9)*115*a;y=636-(110+i%7*22)*a+230*a*a}
 else{x=351+Math.sin(i*9)*129*a;y=569-(540+i%8*64)*a+770*a*a}
 c.globalAlpha=.93*(1-a);ellipse(x,y,1+i%3*.62,2+i%5,cream)
 }
 c.globalAlpha=1
 if(tank){
 for(let i=0;i<32;i++){let a=(i*.618+t*1.7)%1;ellipse(239+Math.sin(i*3)*27+85*a+12*Math.sin(Math.PI*a),408+214*a,1.5,5+i%7,'#fffce8b0')}
 for(let i=0;i<3;i++){let a=(t*.76+i/3)%1;c.beginPath();c.ellipse(330,641,160*a,35*a,0,0,tau);c.lineWidth=2;c.strokeStyle='rgba(255,250,220,'+(1-a)+')';c.stroke()}
 }
}
function flow(d,t,col=aqua,w=4){c.save();c.setLineDash([16,20]);c.lineDashOffset=-t;path(d,col,w);c.restore()}
function tag(x,y,str,col=cream){let w=str.length*19+30;rect(x-w/2,y-24,w,36,'#071b20ed',5);text(str,x,y,17,col)}
function landscape(t){
 photo(1)
 let d='M301 668 Q344 475 392 400 Q470 238 388 233'
 if(t<5.8||t>=28.3){path(d,ink,10);flow(d,t*106,sun,6);tag(353,141,'산 위 물탱크',sun);tag(182,619,'수격펌프')}
 else{
 path('M68 622 Q84 716 212 717',ink,14);flow('M68 622 Q84 716 212 717',t*110,aqua,7)
 path('M55 620 H216 M160 620 V716 M150 632 L160 620 L170 632 M150 704 L160 716 L170 704',cream,3)
 tag(144,581,'취수 지점');tag(218,669,'낙차',sun)
 }
}
function metal(x,w){let g=c.createLinearGradient(x,0,x+w,0);['#162d32','#7a9a8c','#2e635e','#103f43','#061c23','#b28a55'].forEach((v,i)=>g.addColorStop(i/5,v));return g}
function housing(x,y,w,h,r){rect(x-4,y-4,w+8,h+8,'#061519',r);rect(x,y,w,h,metal(x,w),r)}
function bolt(x,y){ellipse(x,y,9,9,'#061619');ellipse(x,y-1,7,7,'#dbab65');ellipse(x+1,y+1,5,5,'#694429')}
function diagram(t){
 photo(0);rect(0,0,540,960,'#051d22ed')
 for(let i=0;i<960;i+=30){rect(0,i,540,1,'#ccefe60b');rect(i,0,1,960,'#ccefe60b')}
 let z=t<28.3?t:9.5+((t-28.3)%1.05)/1.05*18.8
 let shut=ease((z-13.18)/.24)-ease((z-26)/.45),lift=ease((z-18)/.55)-ease((z-21.6)/.45)
 let pressure=shut*(1-ease((z-19)/2.7)),level=352-65*(ease((z-18.35)/3.3)-ease((z-22)/5.6))
 let main='M-35 635 H411 V505',out='M176 416 H328 L568 147'
 for(let [d,w] of [[main,86],[out,42],['M176 633 V395',78]]){
 path(d,'#021418',w+10);path(d,'#b79661',w+3);path(d,'#3c615b',w);path(d,'#061e29',w-14);path(d,'#126082',w-20)
 }
 housing(73,205,207,267,48);housing(63,218,228,29,7);housing(63,435,228,28,6)
 for(let y of [232,449])for(let x of [79,275])bolt(x,y)
 rect(98,248,156,186,'#09242a',16);rect(103,252,146,177,'#aa783c',13)
 rect(103,level,146,430-level,'#166c8c',8);rect(103,level,146,5,aqua,2)
 text('공기',176,(level+252)/2+6,17)
 if(z>18&&z<26)for(let x of [125,176,227])path('M'+x+' '+(level-32)+'v21 m-6 -6 l6 6 6 -6',sun,3)
 let waste='M-35 635 H380 Q411 635 411 604 V503'
 if(window.renderWater)valveJet(t,shut);if(shut<.99){
 flow(waste,24*(z-8.8)**2,aqua,6)
 if(!window.renderWater)for(let i=0;i<38;i++){
 let a=(i*.618+t*2)%1
 ellipse(411+Math.sin(i*5)*a*95,491-a*300+310*a*a,2,5,cream)}
 }
 if(pressure>0){c.globalAlpha=pressure*.7;path('M-10 635 H410 V545','#f57e32',61);c.globalAlpha=1
 for(let i=0;i<4;i++){let x=406-((z-13.2)*145+110*i)%440;path('M'+x+' 610 q-15 25 0 50',sun,4)}}
 if(lift>.1)flow('M-30 635 H150 Q176 635 176 610 V358',t*170,cream,7)
 flow('M252 416 H328 L568 147',t*67,aqua,4)
 // Disc below the waste seat and disc above the delivery seat
 for(let [x,y,dy] of [[411,502,35*(1-shut)],[176,540,-34*lift]]){
 rect(x-49,y-6,29,12,'#e3b36a');rect(x+20,y-6,29,12,'#e3b36a')
 let a=y+dy+(x===411?12:-12)
 rect(x-5,a-45,10,46,'#dda465');rect(x-33,a-7,66,14,'#402b1c',4);rect(x-31,a-6,62,9,sun,3)
 }
 if(window.renderWater)inside(t,z,pressure,level,lift,shut);if(z>=25.4)tag(404,351,shut>.7?"닫힘":"다시 열림",sun);else if(z<18)tag(409,341,shut>.7?'배수 밸브 닫힘':'배수 밸브 열림',sun)
 else tag(337,548,lift>.3?'송수 밸브 열림':'역류 차단',sun)
 if(z>=21.8&&z<25.4)tag(419,197,'물탱크로 ↑',aqua)
 if(t>=13.42&&t<13.62)rect(0,0,540,960,'rgba(255,221,150,'+(.45*(13.62-t)/.2)+')')
 text(t>=28.3?'반복 작동':t<12.2?'물의 가속':t<15?'순간 폐쇄':t<18?'수격 현상':t<21.8?'물의 유입':t<25.4?'공기의 팽창':'밸브 복귀',270,155,33,sun)
 text('작동 원리도   /   '+(t>=28.3?'반복 재연':'느린 재연'),270,724,16,'#aec7c1')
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
 c.setTransform(2,0,0,2,0,0);c.lineCap=c.lineJoin='round'
 if(window.renderWater)renderWater(t,i,s);else if(i===0||i===11){photo(0);spray(t,false)}
 else if(i===10){photo(2);spray(t,true)}
 else if(i===1||i===2||i===9)landscape(t)
 else diagram(t)
 shade(0,140,'#02191aa6','#02191a00');shade(680,280,'#00151a00','#001215ff')
 text('알고 보니',38,66,21,cream,'left');rect(39,79,31,3,sun)
 if(i===0)text('전기 없이?',270,167,46,sun)
 if(i===11)text('수격펌프',270,171,54,sun)
 let lines=msg.split('|')
 lines.forEach((a,j)=>text(a,270,790+j*46,31,j===1?sun:cream))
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
 pos=Math.min(36,Math.max(0,(now-start)*speed/1000));draw(pos)
 if(pos>=36)pause();else request=requestAnimationFrame(tick)
}
let request,speed=1
if($("rate")){
 $("rate").onchange=e=>{speed=+e.target.value;move(pos)}
 $("step").onclick=()=>{pause();move(Math.min(36,pos+1/30))}
}
function pause(){playing=false;cancelAnimationFrame(request);$('play').textContent='▶ 재생'}
function toggle(){
 if(playing)return pause()
 playing=true;move(pos>=36?0:pos);$('play').textContent='Ⅱ 일시정지';request=requestAnimationFrame(tick)
}
$('play').onclick=$('frame').onclick=toggle
$('reset').onclick=()=>{pause();move(0)}
$('seek').oninput=e=>move(+e.target.value)
document.onkeydown=e=>{if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}}
Promise.all(art.map(a=>a.decode())).then(()=>{ready=true;move(pos)}).catch(()=>$('script').textContent='원화 파일을 불러오지 못했습니다.')



