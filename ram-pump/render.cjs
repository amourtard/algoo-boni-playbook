const {chromium}=require('playwright-core'),fs=require('fs'),cp=require('child_process');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1080,height:1920}})
await page.setContent('<style>body{margin:0}</style>')
await page.addScriptTag({path:'scene.js'})
let ff=cp.spawn(require('@ffmpeg-installer/ffmpeg').path,['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','sample.mp4'],{stdio:['pipe','inherit','inherit']})
for(let i=0;i<90;i++){
let data=Buffer.from(await page.evaluate(i=>draw(i/30),i),'base64')
if(i%15===0)fs.writeFileSync(i+'.jpg',data)
if(!ff.stdin.write(data))await new Promise(r=>ff.stdin.once('drain',r))
}
ff.stdin.end();await new Promise(r=>ff.once('exit',r))
}finally{await browser.close()}
})()
