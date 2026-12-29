const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1300,height:900}})
page.on('pageerror',e=>console.log(e))
await page.goto(require('url').pathToFileURL(require('path').resolve('episode.html')).href)
await page.waitForSelector('.active',{timeout:4000})
const shot=async t=>{await page.evaluate(t=>move(t),t);return page.locator('#frame').screenshot()}
const first=await shot(.2)
if(first.equals(await shot(.65))||!first.equals(await shot(.2)))throw Error('water animation')
await page.evaluate(()=>{if(!window.renderWater)throw Error('water script')})
await page.click('#play');await page.waitForFunction(()=>pos>.3);await page.click('#play')
console.log(await page.evaluate(()=>[pos,playing]))
await page.fill('#seek','17.5');console.log(await page.innerText('#script'))
await page.selectOption('#rate','.25')
await page.click('#step')
if(!await page.evaluate(()=>speed===.25&&Math.abs(pos-17.5-1/30)<.001&&!playing))throw Error('frame step')
await page.selectOption('#rate','1')
await page.click('#reset');await page.waitForFunction(()=>pos===0&&!playing);await page.fill('#seek','35.8');await page.click('#play');await page.waitForFunction(()=>pos===36&&!playing);await page.evaluate(()=>{
let a=document.createElement('canvas');a.style.cssText='width:1008px;aspect-ratio:auto';a.width=1008;a.height=448
for(let i=0;i<16;i++){
buttons[Math.min(i,11)].click()
if(last!==Math.min(i,11))throw Error('cut')
move([1,4,7,10,14,16,20,23,27,29,33,35,13.42,19,24,36][i])
a.getContext('2d').drawImage($('frame'),i%8*126,Math.floor(i/8)*224,126,224)
}
document.body.innerHTML='';document.body.append(a)
})
await page.locator('canvas').screenshot({path:'proof.jpg'})
}finally{await browser.close()}
})()



