const {chromium}=require('playwright-core')
const fs=require('fs')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:1350,height:860},reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e))
await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
await p.screenshot({path:'review/desktop.jpg',quality:91})
for(let i=0;i<3;i++){
let data=await p.evaluate(()=>{const c=document.querySelector('canvas');if(!c)return '';return c.toDataURL()})
console.log(data.length)
await p.locator('#scene canvas').screenshot({path:'review/test-form'+i+'.png'})
await p.evaluate(()=>document.querySelector('#next').click())
}
await p.setViewportSize({width:390,height:844})
await p.screenshot({path:'review/mobile.jpg'})
if(await p.locator('#works a').count()){
await p.click('#menu');await p.click('nav a[href="#loja"]');await p.getByText('Plugins',{exact:true}).click()
console.log(await p.locator('article').count())
await p.click('#more');console.log(await p.locator('#works a:visible').count(),await p.evaluate(()=>document.body.scrollWidth))
}
}finally{await browser.close()}
})()

