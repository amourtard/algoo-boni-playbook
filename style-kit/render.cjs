// 검수 페이지를 30fps MP4로 뽑는다. 편 폴더에서:
//   npm install --no-save playwright-core @ffmpeg-installer/ffmpeg     (처음 한 번, 크롬 필요)
//   node ../style-kit/render.cjs episode.html 결과.mp4 audio/voice-mix.wav
const {createRequire}=require('module'),http=require('http'),fs=require('fs'),path=require('path'),cp=require('child_process')
const need=createRequire(path.join(process.cwd(),'x.js')),{chromium}=need('playwright-core')
const [page='episode.html',out='video.mp4',voice='audio/voice-mix.wav']=process.argv.slice(2),FPS=30,TABS=4
const root=path.dirname(process.cwd()),type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'}
const ffmpeg=process.env.FFMPEG||need('@ffmpeg-installer/ffmpeg').path
;(async()=>{
 // 파일을 직접 열면 캔버스를 읽을 수 없어, 이 컴퓨터 안에서만 열리는 임시 서버로 읽는다
 const server=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f))return r.writeHead(404).end();r.writeHead(200,{'content-type':type[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)})
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const url=`http://127.0.0.1:${server.address().port}/${encodeURIComponent(path.basename(process.cwd()))}/${page}`
  const tabs=await Promise.all(Array.from({length:TABS},async()=>{const p=await browser.newPage();p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});await p.goto(url);await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&document.getElementById('frame').style.opacity==='1');return p}))
  const length=await tabs[0].evaluate(()=>typeof film!=='undefined'?film.duration:DURATION),frames=Math.round(length*FPS)
  const sound=fs.existsSync(voice)?['-i',voice,'-map','0:v','-map','1:a','-c:a','aac','-b:a','192k','-ar','48000']:[]
  const ff=cp.spawn(ffmpeg,['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','-',...sound,'-c:v','libx264','-preset','medium','-crf','17','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-t',String(length),'-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']})
  const shot=(p,i)=>p.evaluate(t=>{draw(t);return document.getElementById('frame').toDataURL('image/jpeg',.96).slice(23)},i/FPS)
  for(let i=0;i<frames;i+=TABS){
   const set=await Promise.all(tabs.slice(0,frames-i).map((p,j)=>shot(p,i+j)))
   for(const s of set)if(!ff.stdin.write(Buffer.from(s,'base64')))await new Promise(r=>ff.stdin.once('drain',r))
   if(i%300<TABS)console.log(`${i}/${frames}`)
  }
  ff.stdin.end();const code=await new Promise(r=>ff.once('exit',r));if(code)throw Error('ffmpeg '+code)
  console.log(out,length+'초',(fs.statSync(out).size/1e6).toFixed(1)+'MB')
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
