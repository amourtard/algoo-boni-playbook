import wave,json,pathlib
w=wave.open('raw.wav')
bounds=[0,5.2,7.67,10.25,14.75,19.27,21.21,24.7,28.3,31.52,34.95,36.88,40,44.4,46.66,48.97,51.07]
time=[.35,6.55,12.4,17.7,25.6,32,37.05,46.7,52.3,60.6,66.2,70.6,79.25,84,87.5,91.4]
lines=pathlib.Path('script.txt').read_text(encoding='utf-8-sig').splitlines()
total=bytearray(48000*101)
cues=[]
for i,(s,line) in enumerate(zip(time,lines)):
 w.setpos(round(bounds[i]*24000))
 data=w.readframes(round((bounds[i+1]-bounds[i])*24000))
 j=round(s*48000)
 total[j:j+len(data)]=data
 cues.append([s,round(s+len(data)/48000,2),line])
with wave.open('timed.wav','wb') as out:
 out.setparams(w.getparams());out.writeframes(total)
pathlib.Path('cues.js').write_text('const cues='+json.dumps(cues,ensure_ascii=False,indent=1),encoding='utf8')
