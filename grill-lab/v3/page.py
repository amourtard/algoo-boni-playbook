import json
from build import sc,starts,P
data=json.dumps([[starts[i],s[-1]] for i,s in enumerate(sc)],ensure_ascii=False)
html="""<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>한입장부 01 | 열 접시의 차이</title>
<style>*{box-sizing:border-box}body{background:#111410;color:#fff4dd;font:16px 'Malgun Gothic',sans-serif;margin:20px auto;width:min(96%,1240px)}header,nav,section{display:flex;align-items:center;gap:12px;flex-wrap:wrap}header{justify-content:space-between;margin-bottom:14px}video{width:100%;max-height:68vh;background:#000;display:block}button,article{background:#252923;color:inherit;border:0;padding:11px 15px;border-radius:12px;font:inherit}button,.plate{cursor:pointer}button:hover,.on{background:#ffcf54;color:#101310}nav{margin:12px 0;gap:5px}#line{font-size:19px;min-height:38px}article{padding:20px;line-height:1.7}#plates{display:grid;grid-template-columns:repeat(10,1fr);gap:7px;margin:16px 0}.plate{background:#94e6bc;color:#151613;padding:9px 0;font-weight:bold}.pork{background:#ff784c}strong{font-size:26px}small,a{color:#cfccba}input{accent-color:#ffcf54}output{margin-left:auto}#back{background:#47493f}@media(max-width:720px){#plates{grid-template-columns:repeat(5,1fr)}button{font-size:14px}#line{min-height:70px}}</style>
<header><b>알고 보니　 /　 한입장부 01</b><small>검수본　·　효과음 포함　·　Zephyr 내레이션　·　AI 재연 없음</small></header>
<video id="v" controls playsinline preload="metadata" poster="cover.jpg" src="hanip-01.mp4"></video>
<nav id="cuts"></nav><p id="line"></p>
<article><section><b>접시를 눌러 부위를 바꿔 보세요</b><button id="back">초기화</button><output id="result"></output></section>
<div id="plates"></div>
<section>한 접시 <input id="g" type="range" min="80" max="200" step="5" value="150"><b id="weight"></b><span id="sum"></span></section>
<small>가상 매장 1인 19,900원 · 기타 변동비 3,000원 · 고정비 차감 전, 원 단위 반올림<br>일반 냉동 삼겹살 14,167원/kg · 앞다리살 8,500원/kg · <a href="https://www.kmta.or.kr/kr/price/pork.php?scode=3">한국육류유통수출협회 공장출고가</a>를 비교에 사용했습니다. 실제 납품가와 다를 수 있습니다.</small></article>
<script>
const script=DATA,$=id=>document.getElementById(id),v=$('v'),g=$('g'),chap=[[0,'처음'],[4,'가게 조건'],[8,'가격 근거'],[12,'열 접시 실험'],[19,'반전'],[23,'무게 바꾸기'],[27,'장부 해석'],[29,'결론']]
for(let [i,name] of chap){let b=document.createElement('button');b.textContent=name;b.onclick=()=>{v.currentTime=script[i][0];sync()};$('cuts').append(b)}
function sync(){let i=script.findLastIndex(x=>x[0]<=v.currentTime+.02);$('line').textContent=script[i][1];[...$('cuts').children].forEach((b,j)=>b.classList.toggle('on',j===chap.findLastIndex(x=>x[0]<=i)))}
v.ontimeupdate=v.onseeked=sync;sync()
let a
function reset(){a=Array.from({length:10},(_,i)=>i<4);g.value=150;calc()}
function calc(){let n=a.filter(Boolean).length,price=(n*14167+(10-n)*8500)*g.value/1000,left=16900-price
$('plates').replaceChildren();a.forEach((x,i)=>{let b=document.createElement('button');b.className='plate'+(x?' pork':'');b.textContent=x?'삼겹살':'앞다리';b.onclick=()=>{a[i]=!x;calc()};$('plates').append(b)})
$('result').textContent=(left<0?'적자 ':'잔액 ')+Math.round(Math.abs(left)).toLocaleString('ko-KR')+'원';$('result').style.color=left<0?'#ff8056':'#94e6bc';$('weight').textContent=g.value+'g';$('sum').textContent='삼겹살 '+n+'접시 · 앞다리살 '+(10-n)+'접시 · 총 '+g.value*10+'g'}
g.oninput=calc;$('back').onclick=reset;reset()
</script></html>"""
P('review.html').write_text(html.replace('DATA',data),encoding='utf8')
