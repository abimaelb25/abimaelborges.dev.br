const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1350,height:860},reducedMotion:'reduce'})
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 const shot=name=>p.screenshot({path:'review/'+name+'.jpg',quality:92})
 await shot('desktop')
 const still=async()=>{const snap=()=>p.locator('#ambient').evaluate(c=>c.toDataURL());const a=await snap();await p.waitForTimeout(350);return a===await snap()}
 console.log('Reduced',await still())
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.mouse.move(120,120)
 console.log('Moving',!await still())
 await p.emulateMedia({reducedMotion:'reduce'})
 console.log('Paused',await still())
 await p.click('header .pill')
 await shot('contact')
 await p.evaluate(()=>scrollTo(0,0))
 await p.setViewportSize({width:390,height:844})
 await shot('mobile')
 }finally{await b.close()}
})()
