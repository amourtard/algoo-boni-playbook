const fs=require('fs'),cp=require('child_process')
process.chdir(__dirname)
const old=JSON.parse(fs.readFileSync('cues.js','utf8').split('=')[1])
const times=[[5,.52],[1,5.12],[3,8],[6,12.55],[7,16.35],[8,20.05],[11,24],[12,28.45],[13,34]]
const cues=times.map(([i,s])=>[s,+(s+old[i][1]-old[i][0]).toFixed(2),old[i][2]])
fs.writeFileSync('lines38.js','const cues='+JSON.stringify(cues,null,2))
const filters=times.map(([i,s],j)=>'[0:a]atrim=start='+old[i][0]+':end='+old[i][1]+',asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st='+(cues[j][1]-s-.035)+':d=0.035,apad=pad_len=1824000,adelay='+Math.round(s*1000)+'[v'+j+']')
filters.push('[1:a]aformat=channel_layouts=mono,volume=0.55,afade=t=out:st=37:d=1[fx]', '[fx]'+times.map((_,j)=>'[v'+j+']').join('')+'amix=inputs=10:duration=first:dropout_transition=0,volume=10,loudnorm=I=-16:TP=-1.5:LRA=9[out]')
cp.execFileSync('../ram-pump/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe',['-loglevel','error','-y','-i','voice.m4a','-i','foley.m4a','-filter_complex',filters.join(';'),'-map','[out]','-t','38','-ar','48000','-b:a','144k','mix38.m4a'])

