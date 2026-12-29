// Time-parametric emission: the cutoff travels up the stream instead of
// erasing water which has already left the nozzle.
const fract=n=>n-Math.floor(n),noise=n=>fract(Math.sin(n*37.91+13.8)*71371.1)
function drop(x,y,r,dx,dy){
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx))
 let h=r*(1.12+Math.min(1.65,Math.hypot(dx,dy)/780))
 ellipse(0,0,h,r,'rgba(255,248,225,0.88)')
 ellipse(.1*r,.04*r,h*.74,r*.7,'rgba(98,154,178,0.82)')
 ellipse(-h*.36,-r*.36,h*.42,r*.28,'rgba(255,255,255,0.95)')
 c.restore()
}
// 12-frame sheets cut from the original paintings by make-water.py
function cell(img,k,cols,w,h,x,y,W,H){c.drawImage(img,k%cols*w,Math.floor(k/cols)*h,w,h,x,y,W,H)}
const twelve=t=>Math.floor(Math.max(0,t)*12+1e-6)%12
function fountain(t,x,y,scale,gate){
 c.save();c.translate(x,y);c.scale(scale,scale)
 // Averaging recent valve openings makes the column rise and sink back into
 // the nozzle, so it never leaves the mouth with a cut edge.
 let h=0
 for(let j=0;j<12;j++)h+=gate(t-j*.018)/12
 if(h>.02){
 let H=262*h,W=226*(.5+.5*h)
 c.globalAlpha=clamp((h-.06)*5)
 cell(splash,twelve(t),6,380,440,-W/2,-H*430/440,W,H)
 c.globalAlpha=1
 }
 for(let j=0;j<120;j++){
 let a=fract(t+noise(j)),v=gate(t-a)
 if(v===0||a<.09)continue
 let vx=(noise(j+450)-.46)*420,vy=(520+noise(j+970)*480)*v
 let Y=1240*a*a-vy*a
 if(Y>202)continue
 drop(vx*a,Y,.8+2.6*noise(j+22)**3,vx,2480*a-vy)
 }
 c.restore()
}
function pulse(t){
 let p=fract((t+.47)/1.24)
 // Surges with each stroke but never dries up while the narration says it keeps flowing
 return .5+.5*(p<.58?Math.sin(p/.58*Math.PI):0)
}
// valley.png, left panel: the drive pipe leaves the waterfall and falls to the pump.
const DRIVE='M73 622 C84 652 96 684 122 702 S176 716 214 718'
function valleyScene(t,i){
 const k=540/664
 c.drawImage(valley,0,0,664,1182,0,0,540,960)
 cell(valleyFlow,twelve(t*.8),4,664,612,0,570*k,540,612*k)
 if(i===1){
 let d='M317 648 L333 575 L362 476 L396 400 L433 334 L437 292 L404 240'
 path(d,'rgba(7,43,56,0.6)',7);flow(d,t*108,sun,3.5,[10,18])
 tag(384,152,'산 위 물탱크',sun);tag(252,566,'수격펌프')
 return
 }
 path(DRIVE,'rgba(6,40,54,0.5)',11);flow(DRIVE,t*120,aqua,4,[12,14])
 if(i===2){
 // Both levels start at the thing they measure: pipe inlet and pump valve
 let g=ease(t-cuts[2][0]-.3)
 c.save();c.setLineDash([7,6])
 path('M84 614 H'+(84+128*g)+' M284 706 H'+(284-128*g),'rgba(255,246,224,0.9)',2);c.restore()
 if(g>.6)path('M184 618 V702 M176 692 L184 703 L192 692 M176 628 L184 617 L192 628',sun,3.4)
 tag(68,592,'물 입구',aqua)
 if(g>.6)tag(184,592,'낙차',sun)
 }
}
function tankScene(t){
 photo(2)
 for(let j=0;j<8;j++){
 let f=fract(t*.86+j/8)
 c.beginPath();c.ellipse(279,698,f*200,f*36,0,0,tau)
 c.strokeStyle='rgba(215,250,255,'+(.89*(1-f))+')';c.lineWidth=2;c.stroke()
 }
 // Modest stream: painted water scrolling inside a tapering outline
 let left=[],right=[]
 for(let y=440;y<=700;y+=6){
 let v=(y-440)/260,w=13-4.5*Math.sqrt(v)+1.1*Math.sin(y*.045-t*15)*v
 let m=279+1.6*Math.sin(y*.026-t*9)*v
 left.push([m-w,y]);right.unshift([m+w,y])
 }
 let body=new Path2D('M'+left.concat(right).map(p=>p.join(' ')).join('L')+'Z')
 c.save();c.clip(body)
 let run=t*430%150
 for(let y=440-150+run,n=Math.floor(t*430/150);y<700;y+=150,n--){
 c.save();c.translate(279,y);if(n&1){c.translate(0,150);c.scale(1,-1)}
 c.drawImage(valley,1012,560,56,150,-15,0,30,150.5);c.restore()
 }
 c.restore()
 c.lineWidth=1.3;c.strokeStyle='rgba(16,42,56,0.75)';c.stroke(body)
 cell(splash,twelve(t),6,380,440,279-34,700-37,68,38)
 for(let j=0;j<45;j++){
 let a=fract(t*1.9+noise(j))
 drop(279+(noise(j+87)-.5)*160*a,698-4*a*(1-a)*(8+noise(j+31)*34),1.1+noise(j)*1.4,140,a*550-275)
 }
}
function leaves(t){
 for(let j=0;j<8;j++){
 let a=fract(t*.12+noise(j+50)),x=550-610*a+52*Math.sin(j+t*1.6),y=70+noise(j+9)*300+a*420
 c.save();c.translate(x,y);c.rotate(Math.sin(j+t*2.4)+.3)
 c.scale(1,Math.cos(t*4+j));c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(3,-10,13,0);c.quadraticCurveTo(-1,9,-12,0);c.fillStyle=j%2?'#adbc40':'#e4b531';c.fill()
 path('M-12 0 L10 0','#5f6429',1);c.restore()
 }
}
function rebound(t){
 for(let j=0;j<80;j++){
 let a=fract(t*2+noise(j)),b=t-a*.5
 let x=349+noise(j+18)*63,y=782+(x-349)*.38
 drop(x+a*(noise(j+41)-.32)*156,y-4*a*(1-a)*(15+noise(j+8)*52),noise(j+6)*1.7+.4,110,a*430-215)
 }
}
function camera(i,u){
 // Gentle, unidirectional Ken Burns per cut (no oscillating seasickness)
 let z=1,tx=0,ty=0
 if(i===0){z=1.01+0.045*u;tx=-8*u;ty=-6*u}
 else if(i===1){z=1.035;ty=10-22*u}
 else if(i===2){z=1.1+0.12*ease(u*1.4);tx=22+22*ease(u*1.4);ty=-34-30*ease(u*1.4)}
 else if(i===3){z=1.5+.18*u;tx=130-10*u;ty=-150-20*u}
 else if(i===10){z=1.01+0.045*u;ty=-8*u}
 else if(i===11){z=1.06-0.045*u;ty=-6*(1-u)}
 c.translate(270+tx,480+ty);c.scale(z,z);c.translate(-270,-480)
}
function renderWater(t,i,s,e){
 let u=clamp((t-s)/Math.max(0.01,e-s))
 c.save()
 // Cut 4 follows the water down the slope before opening the section view
 const slope=i===3&&u<.46
 if(i>=3&&i<=9&&!slope){
 paintedSection(t,i,s,e,u)
 }else{
 camera(i,u)
 if(i===0||i===11){photo(0);fountain(t,347,584,1,pulse);rebound(t)}
 else if(i===10)tankScene(t)
 else valleyScene(t,i)
 atmosphere(t);if(!slope)leaves(t)
 }
 c.restore()
 if(slope)text('물의 가속',270,136,34,sun,'center',SERIF,900)
}

// Front section registered to the illustrated shell in 540 x 960 coordinates.
function wash(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y)
 colors.forEach((s,j)=>g.addColorStop(j/(colors.length-1),s));return g
}
function brass(x,y,w,h){
 rect(x-1.2,y-1.2,w+2.4,h+2.4,'#191819',3)
 rect(x,y,w,h,wash(x,y,x+w,y,'#693e25','#c18b4d','#ffe9a4','#b97a39','#673819','#edb459'),2)
 rect(x,y,w,1.5,'#fff2be',1);rect(x,y+h-2.5,w,2.5,'#4a281bb0',1)
}
// Waste valve: seat flanges at top, disc underneath with downward guide stem so exit stays visually open
function wasteValve(x,y,shut){
 let a=y+8+28*(1-shut)
 brass(x-26,y-5,13,10);brass(x+13,y-5,13,10) // seat flanges
 brass(x-4,a+4,8,28) // downward guide stem
 brass(x-8,a+30,16,6) // lower stopper
 brass(x-20,a-4,40,9) // sealing disc
}
// Delivery valve: seat flanges at bottom, disc on top sliding along an upper cross-bridge guide
function deliveryValve(x,y,lift){
 let a=y-9-32*lift
 brass(x-29,y-48,58,6) // upper mechanical guide bridge
 brass(x-31,y-5,17,10);brass(x+14,y-5,17,10) // seat flanges
 brass(x-4,y-52,8,a-(y-52)) // guided stem passing through bridge
 brass(x-21,a-5,42,10) // check disc
}
// Map cut-relative progress (so voiceover timing edits never desync the physics)
function sectionState(t,i,s,e,u){
 let shut=0,lift=0,pulsePower=0,level=353,delivSpeed=0.25,impact=0,wasteFlow=0
 if(i===9){
 // Rapid repeating automatic cycle (~1.05s per cycle -> 3 full cycles in cut 10)
 let cy=fract((t-s)/1.05)
 shut=ease((cy-0.28)/0.07)-ease((cy-0.84)/0.1)
 lift=ease((cy-0.44)/0.1)-ease((cy-0.66)/0.09)
 pulsePower=shut*(1-ease((cy-0.48)/0.22))
 level=345-42*(ease((cy-0.44)/0.22)-ease((cy-0.66)/0.28))
 delivSpeed=0.7+1.8*ease((cy-0.6)/0.14)*(1-ease((cy-0.92)/0.08))
 impact=cy>=0.32&&cy<0.44?(0.44-cy)/0.12:0
 wasteFlow=shut<0.98?0.6+0.4*clamp(cy/0.28):0
 return {shut,lift,pulsePower,level,delivSpeed,impact,wasteFlow,phase:cy,repeat:true}
 }
 // Slow-motion educational cuts (i = 3..8) driven by cut-relative u in [0,1]
 if(i===3){ // 물의 가속
 shut=0;lift=0;pulsePower=0;level=353;delivSpeed=0.18;wasteFlow=0.35+0.65*u
 }else if(i===4){ // 순간 폐쇄
 shut=ease((u-0.32)/0.1)
 pulsePower=shut*ease((u-0.38)/0.25)*0.85
 impact=u>=0.39&&u<0.55?(0.55-u)/0.16:0
 delivSpeed=0.18;wasteFlow=shut<0.98?1:0
 }else if(i===5){ // 수격 현상
 shut=1;pulsePower=0.85+0.15*Math.sin(u*Math.PI);delivSpeed=0.2
 }else if(i===6){ // 물의 유입
 shut=1;lift=ease(u/0.18)-ease((u-0.88)/0.12)
 pulsePower=0.85*(1-ease(u/0.72))
 level=353-65*ease((u-0.08)/0.85)
 delivSpeed=0.3+0.7*u
 }else if(i===7){ // 공기의 팽창 (압력통 공기가 송수관으로 강하게 밀어냄)
 shut=1;lift=0;pulsePower=0
 level=288+56*ease(u)
 delivSpeed=1.0+1.8*Math.sin(Math.min(1,u*1.15)*Math.PI*0.85)
 }else if(i===8){ // 밸브 복귀
 shut=1-ease((u-0.18)/0.18)
 level=344+9*ease(u)
 delivSpeed=0.55*(1-0.6*u)
 wasteFlow=shut<0.95?0.45+0.45*u:0
 }
 return {shut,lift,pulsePower,level,delivSpeed,impact,wasteFlow,phase:u,repeat:false}
}
function paintedSection(t,i,s,e,u){
 const st=sectionState(t,i,s,e,u)
 const {shut,lift,pulsePower,level,delivSpeed,impact,repeat}=st
 // Subtle mechanical jolt on waste-valve slam
 c.save()
 if(impact>0){
 let jolt=Math.sin(impact*Math.PI*3)*3.2*impact
 c.translate(jolt*0.4,jolt)
 }
 c.drawImage(art[2],0,0,540,960)
 shade(0,165,'rgba(2,21,20,0.78)','rgba(2,21,20,0)')
 const blue=['#073445','#107397','#36adbc','#126788','#052743']
 const body='M-2 594 H139 Q146 594 146 586 V425 H204 V586 Q204 594 212 594 H366 Q382 594 382 580 V484 H430 V614 Q430 660 385 660 H-2Z'
 const delivery='M243 393 H323 L550 143 V188 L341 418 H243Z'
 c.save()
 let mask=new Path2D(body+' '+delivery)
 mask.roundRect(93,239,164,196,21)
 c.fillStyle=wash(0,594,0,660,...blue);c.fill(new Path2D(body))
 rect(146,420,58,175,wash(146,0,204,0,...blue))
 rect(382,484,48,112,wash(382,0,430,0,...blue))
 c.fillStyle=delivSpeed>1.2?'#1e85a3':'#15627b';c.fill(new Path2D(delivery))
 // Air pocket gets warmer/brighter when compressed
 let comp=clamp((353-level)/65)
 rect(93,239,164,196,wash(0,239,0,level,'#231f21',comp>.4?'#a56224':'#7e4d23',comp>.4?'#ffd06e':'#e4aa52'),21)
 c.clip(mask)
 let wave='M91 '+level
 for(let x=92;x<=260;x+=3)wave+=' L'+x+' '+(level+Math.sin(x*.09+t*5.5)*2+Math.cos(x*.19-t*6.5)*1.25)
 c.fillStyle=wash(0,level,0,435,'#84e6df','#2093aa','#0a4566')
 c.fill(new Path2D(wave+' V435 H91Z'));path(wave,'#fff8da',2.5)
 path('M94 429 V246 H103 V426 M246 426 V250','#fff5c724',6)
 for(let j=0;j<42;j++){
 let f=fract(noise(j)+t*(.18+.24*noise(50+j)))
 ellipse(100+noise(73+j)*148+Math.sin(j+t*3)*4,431-(425-level)*f,1.5,1.8,'rgba(220,255,253,0.58)')
 }
 if(pulsePower>0){
 // Pressure starts at the waste valve and runs back up the drive pipe.
 // Above the delivery valve it appears only while that valve is lifted.
 const front=i===4?430-440*ease((u-.4)/.42):-10
 const hot=wash(0,570,0,662,'#bd4922','#ffb645','#803720')
 c.save();c.beginPath();c.moveTo(front,540);c.lineTo(front,593);c.quadraticCurveTo(front-22,626,front,660);c.lineTo(front,670);c.lineTo(440,670);c.lineTo(440,540);c.closePath();c.rect(Math.max(front,380),507,60,33);c.clip()
 c.globalAlpha=pulsePower*.82;c.fillStyle=hot;c.fill(new Path2D(body));c.restore()
 if(i===4&&front>0)path('M'+front+' 593q-22 33 0 67','rgba(255,243,170,0.9)',4)
 if(lift>.02){
 c.save();c.beginPath();c.rect(140,436,70,104);c.clip()
 c.globalAlpha=pulsePower*.82*lift;c.fillStyle=hot;c.fill(new Path2D(body));c.restore()
 }
 for(let j=0;j<5;j++){
 let x=430-fract((t-s)*.65+j/5)*460
 if(x>front)path('M'+x+' 593q-22 33 0 67','rgba(255,243,170,0.68)',3)
 }
 }
 // Softer, organic multi-length flow streaks instead of uniform mechanical dashes
 for(let j=0;j<7;j++){
 let d=j*5-15,dash=[10+j%3*8,18+j%2*10]
 if(shut<0.99){
 let spd=repeat?t*240:14*j+18*(t-cuts[3][0])**1.65
 flow('M-30 '+(627+d)+' H373 Q'+(406+d)+' '+(627+d)+' '+(406+d)+' 587 V479',spd,'rgba(212,255,255,0.36)',1.5+j%2,dash)
 }
 if(lift>.02){
 flow('M-20 '+(627+d)+' H135 Q'+(175+d)+' '+(627+d)+' '+(175+d)+' 586 V340',j*21+t*220,'rgba(255,249,202,0.68)',2,[14,14])
 }
 // Delivery pipe flow responds directly to air-cushion push!
 let delivAlpha=0.22+0.55*clamp((delivSpeed-0.2)/1.8)
 flow('M256 '+(405+d*.55)+' H331 L556 '+(158+d*.55),t*(45+95*delivSpeed)+j*17,'rgba(186,255,255,'+delivAlpha+')',delivSpeed>1.1?2.6:1.6,[12+j%3*7,16])
 }
 c.restore()
 // Time-parametric waste valve fountain
 let gateFn=b=>{
 if(repeat){
 let cy=fract((b-s)/1.05)
 return cy<0.31||cy>0.88?0.58+0.42*clamp(cy/0.31):0
 }
 let shutTime=cuts[4][0]+(cuts[5][0]-cuts[4][0])*0.38
 let openTime=cuts[8][0]+(cuts[9][0]-cuts[8][0])*0.26
 return b<shutTime||b>openTime?0.52+0.48*clamp((b-cuts[3][0])/4.2):0
 }
 fountain(t,406,484,.5,gateFn)
 wasteValve(406,500,shut)
 deliveryValve(175,540,lift)
 // Expanding impact shock rings at waste valve seat instead of muddy full-screen wash
 if(impact>0){
 let p=1-impact
 for(let k=0;k<2;k++){
 let rp=clamp(p*1.2-k*0.18)
 if(rp<=0)continue
 c.save();c.beginPath()
 c.arc(406,502,16+rp*78,0,tau)
 c.strokeStyle='rgba(255,232,158,'+(0.82*(1-rp))+')'
 c.lineWidth=4.5*(1-rp)+1;c.stroke();c.restore()
 }
 }
 text('공기',175,(239+level)/2+6,17,cream,'center',SANS,700)
 if(i===7||(repeat&&delivSpeed>1.3)){
 let ay=level-28+Math.sin(t*12)*3
 for(let x of [125,175,225])path('M'+x+' '+ay+'v18 m-6 -6 l6 6 6 -6',sun,2.4)
 }
 // Cleanly positioned tags (no overlap with diagonal delivery pipe)
 if(i<=5||i===8||i===9)tag(436,412,shut>.7?'배수 밸브 닫힘':'배수 밸브 열림',sun)
 else tag(286,528,lift>.3?'송수 밸브 열림':'역류 차단',sun)
 if(i===7||(repeat&&delivSpeed>1.4))tag(428,196,'물탱크로 ↑',aqua)
 const titles=['물의 가속','순간 폐쇄','수격 현상','물의 유입','공기의 팽창','밸브 복귀','자동 반복']
 text(titles[i-3],270,136,34,sun,'center',SERIF,900)
 text('작동 원리도   /   '+(repeat?'연속 작동 재연':'느린 재연'),270,690,14,'rgba(225,240,236,0.85)','center',SANS,600)
 c.restore()
}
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
