const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:1300,height:900}})
page.on('pageerror',e=>console.log(e))
await page.goto(require('url').pathToFileURL(require('path').resolve('episode.html')).href)
await page.waitForSelector('.active',{timeout:4000})
await page.click('#play');await page.waitForFunction(()=>pos>.1);await page.click('#play')
console.log(await page.evaluate(()=>[pos,playing]))
await page.fill('#seek','17.5');console.log(await page.innerText('#script'))
await page.click('#reset');await page.waitForFunction(()=>pos===0&&!playing);await page.fill('#seek','35.8');await page.click('#play');await page.waitForFunction(()=>pos===36&&!playing);await page.evaluate(()=>{
let a=document.createElement('canvas');a.style.width='1008px';a.width=1008;a.height=896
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

