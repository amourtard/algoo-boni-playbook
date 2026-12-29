const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
canvas.width=1080;canvas.height=1920
const ink='#102544',white='#fffdf1',blue='#19c7fa',gold='#ffce37',red='#ff5944',pi=Math.PI
function paint(f,l=5,s=ink){if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=s;c.stroke()}}
function oval(x,y,a,b,f,l=4){c.beginPath();c.ellipse(x,y,a,b,0,0,2*pi);paint(f,l)}
function box(x,y,w,h,f,r=7,l=5){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l)}
function line(p,s=ink,l=4,f){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);paint(f,l,s)}
function label(str,x,y,size,color=white,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.textAlign='center';c.font='1000 '+size+'px "Malgun Gothic"'
 c.lineWidth=size*.21;c.strokeStyle=ink;c.strokeText(str,1,4);c.strokeText(str,0,0);c.fillStyle=color;c.fillText(str,0,0);c.restore()
}
function burst(x,y,r){
let p=[];for(let i=0;i<26;i++){let a=i*pi/13,d=r*(i%2?.62:1);p.push(x+Math.cos(a)*d,y+Math.sin(a)*d*.77)}line([...p,...p.slice(0,2)],ink,4,gold)}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(pi*clamp(x))
function hero(x,y,t,q){
 c.save();c.translate(x,y);c.rotate(.09*Math.sin(t*10));c.scale(1/q,q)
 for(let sign of [-1,1]){
 line([sign*32,7,sign*58,Math.sin(t*19)*10-10],ink,7)
 oval(sign*58,Math.sin(t*19)*10-10,8,9,white,3)}
 c.beginPath();c.moveTo(-7,-70);c.bezierCurveTo(-4,-45,-47,-31,-47,3);c.bezierCurveTo(-47,65,46,60,46,4);c.bezierCurveTo(46,-28,13,-37,-7,-70)
 paint('#1484ed',6)
 oval(-3,-1,40,37,blue,0);oval(-22,-24,10,5,white,0)
 for(let a of [-1,1]){
 oval(a*28,12,9,5,'#ff899a',0)
 if(t>.38&&t<.59||t>2.55)line([a*22,1,a*16,-5,a*10,0],ink,5)
 else {oval(a*16,-3,6,11,ink,0);oval(a*16+2,-8,2,3,white,0)}}
 if(t<.4)oval(0,15,6,7,ink,0)
 else {oval(0,16,11,10,ink,0);oval(0,20,7,4,'#ff7776',0)}
 c.restore()
}
function draw(t){
 c.setTransform(2,0,0,2,0,0);c.lineJoin=c.lineCap='round'
 let u=ease((t-.52)/1.85),X=210+90*u+134*ease((t-2.25)/.32),Y=680-900*u-159*ease((t-2.04)/.28)+115*ease((t-2.53)/.31),cam=800*u
 let g=c.createLinearGradient(0,0,0,960);g.addColorStop(0,'#52c9ff');g.addColorStop(1,'#fefacf');c.fillStyle=g;c.fillRect(0,0,540,960)
 for(let i=0;i<8;i++){
 let x=i%2?470:40,y=(i*274+cam*.28)%1080-80
 for(let j=-1;j<=1;j++)oval(x+j*49,y+(j?18:0),52,j?24:48,white,0)}
 for(let i=-1;i<5;i++){let x=i*180,y=215+cam*.42+75*Math.cos(i*5)
 line([x-250,1100,x,y,x+260,1100],'#478baa',4,'#76bfc1')
 line([x-39,y+132,x,y,x+40,y+134,x+9,y+102,x-7,y+127,x-18,y+107],white,1,white)}
 c.save();c.translate(0,cam)
 for(let i=0;i<10;i++){
 let x=(i%2?530:6),y=880-i*162
 line([x,y,x,y-110],ink,12)
 for(let j=0;j<3;j++)line([x-88+j*13,y-20-j*45,x,y-144-j*45,x+88-j*13,y-20-j*45,x-88+j*13,y-20-j*45],ink,4,j===2?'#9ad957':'#39ad79')}
 box(-50,775,650,230,'#85cf54',80)
 box(-30,844,610,150,'#47dbef',55)
 for(let i=0;i<22;i++){let x=(i*97+90*t)%620-60;line([x,868+i%5*23,x+30,868+i%5*23],white,4)}
 // pump and elevated supply line
 line([-50,535,42,602,42,758,209,758],ink,56);line([-50,535,42,602,42,758,209,758],'#7095ae',45)
 box(84,605,99,115,gold,25);oval(133,608,49,18,red)
 box(120,690,26,70,'#829db8')
 box(61,702,219,118,red,26)
 box(72,715,194,81,'#ff8337',19,0)
 for(let x of [85,255])for(let y of [723,796])oval(x,y,7,7,white,3)
 let v=ease((t-.34)/.1)
 box(300,725,165,69,'#6794af',10);box(383,686,60,80,'#aacbd8')
 if(t<.46)for(let i=0;i<13;i++){let f=(t*2+i/13)%1;oval(414+f*110,670-350*f+425*f*f,9,15,blue,3)}
 box(406,646+v*33,14,49,'#dfeeee');box(369,631+v*33,89,21,gold)
 box(258,724,89,71,'#789bb5')
 // see-through delivery pipe
 let pipe=[210,739,210,680,300,-220,300,-379,434,-379,434,-317]
 for(let [s,l] of [[ink,117],['#cefbff',106],['#6cdcf8',82],['#39c4fa',66]])line(pipe,s,l)
 for(let i=0;i<20;i++){let f=((i/20+t*.25)%1);oval(210+90*f+Math.sin(i*4)*27,680-900*f,4,7,white,0)}
 for(let i=0;i<5;i++){let y=540-i*184,x=210+(680-y)/10
 line([x-57,y-6,x-57,y+10,x+55,y+21,x+57,y+5,x-57,y-6],ink,4,'#86a8bd')}
 box(131,671,151,34,gold)
 // outlet and splash
 box(368,-332,132,30,gold)
 box(359,-208,184,200,'#138abd',22)
 box(353,-213,194,29,white)
 for(let i=0;i<3;i++)line([385,-145+i*46,520,-145+i*46],'#78e7ff',9)
 if(t>2.62){box(399,-301,70,89*clamp((t-2.62)*6),blue,8,0)
 for(let i=0;i<15;i++){let f=(t*2+i*.21)%1;oval(434+Math.cos(i*7)*f*104,-219-220*f+234*f*f,6,9,blue,2)}}
 if(t>.52&&t<2.34)for(let i=0;i<15;i++){let x=i%2?80+i*5:340+i*7,y=Y+(i*157+t*910)%700-350;line([x,y,x-10,y+85],white,4)}
 let q=1-.32*Math.exp(-((t-.46)**2)/.005)+.19*Math.sin(pi*u)
 hero(X,Y+Math.sin(16*t)*4,t,q)
 if(t>.34&&t<.87){burst(392,545,111);label('철컥!',391,564,48,white,-.15)}
 if(t>2.62)label('콸콸!',421,-72,44,gold,.1)
 c.restore()
 label('전기 없이',270,149,49,white,-.04)
 label('물이 올라간다?!',270,219,55,gold,-.04)
 if(t<.34)label('어?',292,595,35,white,.12)
 if(t>1&&t<2.1)label('슈우욱!',122,565,42,white,-.22)
 return canvas.toDataURL('image/jpeg',.96).split(',')[1]
}

