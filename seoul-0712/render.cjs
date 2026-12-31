const {chromium}=require('../ram-pump/node_modules/playwright-core'),{spawn}=require('child_process'),{once}=require('events')
process.chdir(__dirname)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--allow-file-access-from-files']})
 try{
 const page=await browser.newPage()
 await page.goto(require('url').pathToFileURL(require('path').resolve('episode.html')).href)
 await page.waitForSelector('.on')
 const fps=30,N=await page.evaluate(()=>end)*fps
 const ff=spawn('../ram-pump/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe','-loglevel error -y -f image2pipe -framerate 30 -vcodec mjpeg -i pipe:0 -i voice.m4a -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -color_range tv -c:a copy -movflags +faststart morning.mp4'.split(' '),{stdio:['pipe','ignore','inherit']})
 const done=once(ff,'exit')
 try{
 for(let i=0;i<N;i++){
 const frame=await page.evaluate(i=>{t=i/30;draw();return v.toDataURL('image/jpeg',.98).split(',')[1]},i)
 if(!ff.stdin.write(Buffer.from(frame,'base64')))await once(ff.stdin,'drain')
 if(i%600===0)console.log(i,N)
 }
 }finally{ff.stdin.end()}
 if((await done)[0])throw Error('encode failed')
 }finally{await browser.close()}
})()
