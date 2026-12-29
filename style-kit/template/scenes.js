// 견본: 세 가지 컷 유형(원화 첫 화면 → 단면 실험 → 이름 공개). 복사한 뒤 그림·대본·시간을 주제에 맞게 바꾼다.
const img=n=>{const i=new Image();i.src=n;return i}
const art={hero:img(KIT+'art/style-reference.png')} // 새 편에서는 같은 폴더의 원화를 쓴다: img('hero.png')

// 1. 원화 컷: 그림 한 장 + 느린 카메라 + 빛과 잎
function hero(t,T,u){view(mix(230,300,ease(u)),mix(430,520,ease(u)),mix(1.35,1.1,ease(u)));c.drawImage(art.hero,0,0,540,960);atmosphere(t);leaves(t)}

// 2. 단면 컷: 어두운 숲 + 쇠관 + 푸른 물. HIT초에 막히고 압력 색이 거슬러 퍼진다
const HIT=1.6,TUBE='M-40 470H330Q400 470 400 400V250'
function cutaway(t,T,u){
 const hit=T-HIT,cx=mix(330,270,ease(hit/.9)),cy=mix(380,400,ease(hit/.9)),z=mix(1.5,1.05,ease(hit/.9))
 darkWoods(cx,cy,z);c.save();c.translate(270,400+jolt(hit));c.scale(z,z);c.translate(-cx,-cy);c.lineCap='butt'
 metalStroke(TUBE,66);bore(TUBE,44);waterIn(TUBE,44,4000,0,T<HIT?T*260:HIT*260)
 if(hit>0){c.save();c.globalAlpha=.9;const n=640,k=ease(hit/.7)*n;c.setLineDash([k,4000]);const back='M400 250V400Q400 470 330 470H-40';for(const [w,col] of [[44,'#a5341c'],[35,'#dd6b22'],[18,'#ffb93f'],[6,'#ffe9a0']])path(back,col,w);c.restore()}
 const on=q=>q<HIT?1:0;if(hit<.5)jet(T,on,q=>clamp((HIT-q)/.08),400,250,60,210,900,34,24,.5)
 const y=hit<0?210:250;brass(362,y-(hit<0?60:8),76,14);c.restore()
 if(hit>.5)tag(270+(376-cx)*z,400+(320-cy)*z,'압력 ↑',sun,-1)
 sfx('쿵!',290,225,hit,92)
}

startFilm({
 title:'알고 보니 | 견본',chips:['톤 견본','음성 없음'],source:'견본입니다. 출처 링크를 여기에 적습니다.',
 voice:'',            // 'audio/voice-mix.wav'
 duration:12,art,
 cuts:[ // at은 style-kit/voice.py가 알려 주는 컷 시작 시각
  {at:0,name:'첫 화면',say:'눈을 의심할 장면을|*먼저* 보여 줍니다.',note:'원화 위로 천천히 물러나는 카메라',badge:'궁금증',draw:hero,title:T=>{if(T<3.2){c.save();c.globalAlpha=1-ease((T-2.7)/.5);bigTitle('조건 0 · 조건 0','상식과 반대로','움직인다?',126,T+.45);c.restore()}}},
  {at:4,name:'실험',say:'갑자기 막으면?|*쿵!* 압력이 치솟습니다.',note:'막히는 순간 확대에서 전체로 빠지고 압력 색이 퍼짐',badge:'실험',draw:cutaway},
  {at:8,name:'이름 공개',say:'원리를 한 문장으로.|그래서 *이름*입니다.',note:'첫 화면의 물건으로 돌아와 이름을 밝힘',badge:'알고 보니',draw:hero,title:T=>bigTitle('뜻풀이 · 한자','이름','',126,T)}]
})
