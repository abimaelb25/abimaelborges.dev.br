const {chromium}=require('playwright-core')
const fs=require('node:fs'),assert=require('node:assert/strict')
const root='https://abimaelborges.dev.br/'
const urls=[...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
const titles=new Set(),descriptions=new Set(),links=new Set()
const server=require('node:http').createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 const file='dist'+path+(path.endsWith('/')?'index.html':'')
 if(!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2'})[file.split('.').pop()]||'text/plain')
 fs.createReadStream(file).pipe(res)
})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin='http://127.0.0.1:'+server.address().port+'/'
 const page=await browser.newPage({viewport:{width:1200,height:800},reducedMotion:'reduce'})
 page.setDefaultTimeout(4500)
 page.on('pageerror',e=>console.error(e))
 await page.goto(origin)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:'assets/social.jpg',quality:93,style:'.controls{visibility:hidden}',clip:{x:0,y:100,width:1200,height:630}})
 fs.copyFileSync('assets/social.jpg','dist/assets/social.jpg')
 assert.equal(await page.locator('#works a:visible').count(),4)
 await page.click('#more')
 assert.equal(await page.locator('#works a:visible').count(),10)
 await page.click('#filters button:text-is("Skills")')
 assert.equal(await page.locator('#products article:visible').count(),1)
 await page.click('#works a:first-child')
 await page.screenshot({path:'review/projeto.jpg'})
 await page.setViewportSize({width:375,height:800})
 await page.click('#menu')
 await page.click('nav a:text-is("Loja")')
 assert.equal(page.url(),origin+'loja/')
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:780}})
 for(const url of urls){
 const res=await p.goto(url.replace(root,origin))
 assert.equal(res.status(),200)
 const data=await p.evaluate(()=>({
 title:document.title,desc:document.querySelector('meta[name=description]').content,
 canonical:document.querySelector('link[rel=canonical]').href,
 graph:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'],
 image:document.querySelector('meta[property="og:image"]').content,
 refs:[...document.querySelectorAll('a,link[rel=stylesheet],img,script[src]')].map(el=>el.href||el.src),
 h:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth-innerWidth
 }))
 assert.equal(data.canonical,url)
 assert.equal(data.h,1)
 assert.equal(data.graph[2].url,url)
 assert(!titles.has(data.title));titles.add(data.title)
 assert(!descriptions.has(data.desc));descriptions.add(data.desc)
 assert(fs.existsSync(data.image.replace(root,'dist/')))
 if(data.overflow>0)console.log('Overflow',url,data.overflow)
 for(const ref of data.refs.filter(r=>r.startsWith(origin))){
 const file=ref.split('#')[0].replace(origin,'dist/')
 assert(fs.existsSync(file),file)
 if(file.endsWith('/'))links.add(ref.split('#')[0].replace(origin,root))
 }
 if(url===root){
 assert.equal(await p.locator('#works a:visible').count(),10)
 assert.equal(await p.locator('#products article:visible').count(),8)
 }
 }
 assert.deepEqual(links,new Set(urls))
 console.log(titles.size,'unique pages, links, metadata, mobile + JS disabled OK')
 }finally{await browser.close();server.close()}
})()

