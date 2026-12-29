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
function valveJet(t,shut){
 fountain(t,411,492,.5,b=>b<13.38||b>26.25?(.65+.34*clamp((b-8.8)/4.5)):0)
}
function inside(t,z,pressure,level,lift,shut){
 // Wave front, rising bubbles, and moving fluid in the accumulator.
 c.save();c.beginPath();c.rect(103,level,146,428-level);c.clip()
 for(let j=0;j<32;j++){
 let f=fract(noise(j)+t*(.28+noise(j+7)*.42))
 ellipse(111+noise(j+77)*128+Math.sin(j+t*4)*6,428-f*(428-level),2,2,'#b4f9ff95')
 }
 c.restore()
 if(pressure>.01){
 c.save();c.globalAlpha=pressure
 for(let j=0;j<5;j++){
 let a=fract(t*1.25+j/5)
 c.beginPath();c.ellipse(410-423*a,635,8,30,0,0,tau)
 c.lineWidth=3;c.strokeStyle='#fff1bc';c.stroke()
 }
 c.restore()
 }
 if(lift>.01)for(let j=0;j<28;j++)ellipse(153+noise(j)*46,620-fract(j/28+t*.85)*240,1,4,'#d4ffffae')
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
 diagram(t)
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


