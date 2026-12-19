const {chromium}=require('playwright-core')
const fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1350,height:860},reducedMotion:'reduce'})
 await p.setContent('<style>*{margin:0}svg{display:block;width:100%}</style>'+fs.readFileSync('assets/favicon.svg','utf8'))
 for(const size of [180,48,32,16]){
  await p.setViewportSize({width:size,height:size})
  await p.screenshot({omitBackground:true,path:'assets/icon-'+size+'.png'})
 }
 await p.setViewportSize({width:1350,height:860})
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 for(let i=0;i<3;i++){
  const result=await p.evaluate(()=>{
   document.querySelector('#next').click()
   return [Number(document.querySelector('#num').textContent)-1,document.querySelector('#scene canvas').toDataURL().split(',')[1]]
  })
  if(result[1].length<45000)throw Error('Canvas vazio')
  fs.writeFileSync('assets/form'+result[0]+'.png',Buffer.from(result[1],'base64'))
 }
 }finally{await b.close()}
})()
