// Time-parametric emission: the cutoff travels up the stream instead of
// erasing water which has already left the nozzle.
const fract=n=>n-Math.floor(n),noise=n=>fract(Math.sin(n*37.91+13.8)*71371.1)
function drop(x,y,r,dx,dy){
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
 let h=r*(1.15+Math.min(1.8,Math.hypot(dx,dy)/750))
 ellipse(0,0,h,r,'#fff8db');ellipse(.1*r,.04*r,h*.77,r*.73,'#608da4')
 ellipse(-h*.37,-r*.37,h*.43,r*.28,'#ffffff');c.restore()
}
function ribbon(points,w,col){
 if(points.length<2)return
 c.beginPath()
 for(let sign of [1,-1])for(let j=0;j<points.length;j++){
 let [x,y,r]=points[sign===1?j:points.length-1-j]
 c.lineTo(x+sign*r*w,y)
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function fountain(t,x,y,scale,gate){
 c.save();c.translate(x,y);c.scale(scale,scale)
 // Individual filaments have independent velocities and break into droplets.
 for(let j=0;j<15;j++){
 let u=(j-7)/7,pts=[]
 for(let k=0;k<=42;k++){
 let age=k*.008,b=t-age,p=gate(b)
 if(!p){if(pts.length)break;continue}
 let vy=(1015+95*Math.sin(j*19)+50*Math.sin(12*b+j)-180*u*u)*p
 let vx=260*u+54*Math.sin(13*b+2*j)+58
 let a=age*age,Y=1240*a-vy*age
 if(Y>4)break
 let X=u*11+vx*age+Math.sin(k*.51+j+t*9)*age*12
 pts.push([X,Y,(1-k/44)**.64*(4+2*Math.cos(k*.32-t*17+j))])
 }
 ribbon(pts,1.25,'#ffedc5ec');ribbon(pts,.93,j%2?'#87bfd2de':'#477b91cf');ribbon(pts,.32,'#fffefaef')
 }
 for(let j=0;j<420;j++){
 let a=fract(t+noise(j)),b=t-a,v=gate(b)
 if(v===0)continue
 let vx=(noise(j+450)-.45)*570,vy=(580+noise(j+970)*575)*v
 let Y=1240*a*a-vy*a,X=vx*a
 if(Y>202||a<.055)continue
 let r=.65+2.8*noise(j+22)**3
 if(r<1.4)ellipse(X,Y,r,r*1.4,cream);else drop(X,Y,r,vx,2480*a-vy)
 }
 c.restore()
}
function pulse(t){
 let p=fract((t+.47)/1.24)
 return p<.58?.52+.48*Math.sin(p*2.6):0
}
function valleyScene(t,i){
 photo(1)
 fountain(t,334,654,.29,pulse)
 if(i===2){
 let d='M-10 570 Q21 730 65 729 L231 694'
 path(d,'#05191dcc',15);flow(d,t*96,aqua,6)
 path('M28 554 H143 V712 M135 700 L143 712 L151 700',cream,3)
 tag(111,532,'상류 · 개념도');tag(174,620,'낙차',sun)
 }else{
 let d='M307 671 L360 511 L444 276'
 path(d,'#072b38bc',10);flow(d,t*112,sun,5)
 tag(387,187,'산 위 물탱크',sun);tag(191,620,'수격펌프')
 }
 for(let j=0;j<65;j++){
 let f=fract(noise(j)+t*.58)
 ellipse(46+Math.sin(f*3)*110+noise(240+j)*46,808+150*f,noise(j+89)*8,.9,'#fff4d394')
 }
}
function tankScene(t){
 photo(2)
 for(let j=0;j<8;j++){
 let f=fract(t*.86+j/8)
 c.beginPath();c.ellipse(279,698,f*200,f*36,0,0,tau)
 c.strokeStyle='rgba(215,250,255,'+(.89*(1-f))+')';c.lineWidth=2;c.stroke()
 }
 for(let j=-7;j<=7;j++){
 let pts=[]
 for(let k=0;k<=50;k++){
 let a=k*.0097,b=t-a,y=265*a+840*a*a
 let x=279+j*(1.95-a)+2*Math.sin(15*b+j)+a*9*Math.sin(j*5+b*19)
 pts.push([x,442+y,1.9+.85*Math.sin(42*b+j)])
 }
 ribbon(pts,1.25,'#dfedf6bb');ribbon(pts,.8,j%3?'#447c94cd':'#fff7db')
 }
 for(let j=0;j<110;j++){
 let a=fract(t*1.9+noise(j))
 drop(279+(noise(j+87)-.5)*160*a,698-4*a*(1-a)*(8+noise(j+31)*34),1.1+noise(j)*1.4,140,a*550-275)
 }
}
function leaves(t){
 for(let j=0;j<9;j++){
 let a=fract(t*.135+noise(j+50)),x=550-610*a+64*Math.sin(j+t*2),y=70+noise(j+9)*300+a*420
 c.save();c.translate(x,y);c.rotate(Math.sin(j+t*3)+.3)
 c.scale(1,Math.cos(t*5+j));c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(3,-10,13,0);c.quadraticCurveTo(-1,9,-12,0);c.fillStyle=j%2?'#adbc40':'#e4b531';c.fill()
 path('M-12 0 L10 0','#5f6429',1);c.restore()
 }
}
function rebound(t){
 for(let j=0;j<90;j++){
 let a=fract(t*2+noise(j)),b=t-a*.5
 if(!pulse(b-.74))continue
 let x=349+noise(j+18)*63,y=782+(x-349)*.38
 drop(x+a*(noise(j+41)-.32)*156,y-4*a*(1-a)*(15+noise(j+8)*52),noise(j+6)*1.7+.4,110,a*430-215)
 }
}
function renderWater(t,i,s){
 c.save()
 if(i>=3&&i<=8){
 paintedSection(t,i)
 }else{
 let factor=1.04+.08*Math.sin(t*.86)+.08
 let x=260+75*Math.sin(.92*t),y=440+240*Math.cos(t*.78)
 c.translate(x,y);c.scale(factor,factor);c.translate(-x,-y)
 if(i===0||i===11){photo(0);fountain(t,347,584,1,pulse);rebound(t)}
 else if(i===10)tankScene(t)
 else valleyScene(t,i)
 atmosphere(t);leaves(t)
 }
 c.restore()
}



// Front section registered to the illustrated shell in 540 x 960 coordinates.
function wash(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((s,j)=>g.addColorStop(j/(colors.length-1),s));return g
}
function brass(x,y,w,h){
 rect(x-1.4,y-1.4,w+2.8,h+2.8,'#191819',3)
 rect(x,y,w,h,wash(x,y,x+w,y,'#693e25','#c18b4d','#ffe9a4','#b97a39','#673819','#edb459'),2)
 rect(x,y,w,1.6,'#fff2be',1);rect(x,y+h-3,w,3,'#4a281bb0',1)
}
function poppet(x,y,a,r){
 brass(x-5,a-39,10,40);brass(x-9,a-42,18,8)
 brass(x-r-5,y-5,r-8,10);brass(x+13,y-5,r-8,10)
 brass(x-21,a-5,42,10)
}
function paintedSection(t,i){
 c.drawImage(art[2],0,0,540,960)
 shade(0,175,'#021514cc','#02151400');shade(660,180,'#02151400','#021514ee')
 const shut=ease((t-13.18)/.24)-ease((t-26)/.45)
 const lift=ease((t-18)/.55)-ease((t-21.6)/.45)
 const pulsePower=shut*(1-ease((t-19)/2.7))
 const level=353-65*(ease((t-18.35)/3.3)-ease((t-22)/5.6))
 const blue=['#073445','#107397','#36adbc','#126788','#052743']
 const body='M-2 594 H139 Q146 594 146 586 V425 H204 V586 Q204 594 212 594 H366 Q382 594 382 580 V484 H430 V614 Q430 660 385 660 H-2Z'
 const delivery='M243 393 H323 L550 143 V188 L341 418 H243Z'
 c.save()
 let mask=new Path2D(body+' '+delivery)
 mask.roundRect(93,239,164,196,21)
 // Fill overlapping passages individually, then clip the moving highlights.
 c.fillStyle=wash(0,594,0,660,...blue);c.fill(new Path2D(body))
 rect(146,420,58,175,wash(146,0,204,0,...blue))
 rect(382,484,48,112,wash(382,0,430,0,...blue))
 c.fillStyle='#176e89';c.fill(new Path2D(delivery))
 rect(93,239,164,196,wash(0,239,0,level,'#231f21','#885324','#efb559'),21)
 c.clip(mask)
 let wave='M91 '+level
 for(let x=92;x<=260;x+=3)wave+=' L'+x+' '+(level+Math.sin(x*.09+t*5)*2+Math.cos(x*.19-t*6)*1.25)
 c.fillStyle=wash(0,level,0,435,'#84e6df','#2093aa','#0a4566')
 c.fill(new Path2D(wave+' V435 H91Z'));path(wave,'#fff8da',3)
 path('M94 429 V246 H103 V426 M246 426 V250','#fff5c728',6)
 for(let j=0;j<50;j++){
 let f=fract(noise(j)+t*(.2+.28*noise(50+j)))
 ellipse(100+noise(73+j)*148+Math.sin(j+t*3)*4,431-(425-level)*f,1.6,1.9,'#dcfffdad')
 }
 if(pulsePower>0){
 c.globalAlpha=pulsePower*.84;c.fillStyle=wash(0,570,0,662,'#bd4922','#ffb645','#803720');c.fill(new Path2D(body));c.globalAlpha=1
 for(let j=0;j<5;j++){
 let x=430-fract((t-13.18)*.51+j/5)*460
 path('M'+x+' 593q-23 33 0 67','#fff3aaa8',3)
 }}
 for(let j=0;j<9;j++){
 let d=j*4-16
 if(shut<1)flow('M-30 '+(627+d)+' H373 Q'+(406+d)+' '+(627+d)+' '+(406+d)+' 587 V479',13*j+20*(t-8.8)**2,'#d4ffff77',1+j%3)
 if(lift>.01)flow('M-20 '+(627+d)+' H135 Q'+(175+d)+' '+(627+d)+' '+(175+d)+' 586 V340',j*21+t*204,'#fff9cabc',2)
 flow('M256 '+(405+d*.6)+' H331 L556 '+(158+d*.6),t*96+j*15,'#baffffac',2)
 }
 c.restore()
 fountain(t,406,484,.51,b=>b<13.38||b>26.25?.55+.45*clamp((b-8.8)/4.5):0)
 poppet(406,500,510+35*(1-shut),24);poppet(175,540,530-35*lift,29)
 text('공기',175,(239+level)/2+7,18)
 if(i===7)for(let x of [123,175,227])path('M'+x+' '+(level-29)+'v18 m-6 -6 l6 6 6 -6',cream,2)
 if(i<=5||i===8)tag(404,345,shut>.7?'배수 밸브 닫힘':'배수 밸브 열림',sun)
 else tag(289,530,lift>.3?'송수 밸브 열림':'역류 차단',sun)
 if(i===7)tag(415,216,'물탱크로 ↑',aqua)
 if(t>=13.42&&t<13.6)rect(0,0,540,960,'rgba(255,220,150,'+(.35*(13.6-t)/.18)+')')
 text(['물의 가속','순간 폐쇄','수격 현상','물의 유입','공기의 팽창','밸브 복귀'][i-3],270,144,34,sun)
 text('작동 원리도   /   느린 재연',270,724,16,cream)
}
function atmosphere(t){
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<3;i++){
 let x=395+35*i+15*Math.sin(.8*t+i)
 let beam=c.createLinearGradient(x,0,x-265,610)
 beam.addColorStop(0,'#ffdf8145');beam.addColorStop(1,'#ffc65200')
 c.beginPath();c.moveTo(x,0);c.lineTo(x+12,0);c.lineTo(x-190,610);c.lineTo(x-308,610);c.fillStyle=beam;c.fill()
 }
 for(let j=0;j<60;j++)ellipse(fract(noise(j)+t*.022)*540,fract(noise(j+71)-t*.049)*900,.4+noise(j+67)*1.45,1.5,'#ffdc889c')
 c.restore()
}

