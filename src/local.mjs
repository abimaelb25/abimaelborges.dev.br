import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import {handle} from './server.mjs'
import {execFile} from 'node:child_process'
export function localEnv(folder){
 fs.mkdirSync(folder,{recursive:true})
 const db=new DatabaseSync(folder+'/cms.sqlite')
 db.exec(fs.readFileSync('schema.sql','utf8'))
 const DB={prepare(sql){
  const s=db.prepare(sql)
  const bind=(...args)=>({all:()=>({results:s.all(...args)}),first:()=>s.get(...args),run:()=>({meta:s.run(...args)})})
  return {...bind(),bind}
 }}
 const FILES={async put(key,stream){fs.writeFileSync(folder+'/'+key,Buffer.from(await new Response(stream).arrayBuffer()))},get(key){return fs.existsSync(folder+'/'+key)?{body:fs.readFileSync(folder+'/'+key)}:null}}
 const ASSETS={fetch(req){
  const path=new URL(req.url).pathname
  const type={svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',js:'application/javascript',css:'text/css',woff2:'font/woff2',txt:'text/plain'}[path.split('.').pop()]
  return type&&fs.existsSync('public'+path)?new Response(fs.readFileSync('public'+path),{headers:{'Content-Type':type}}):new Response('',{status:404})
 }}
 return {DB,FILES,ASSETS,close:()=>db.close()}
}
export function serve(env,port,launch){
 const key=crypto.randomUUID(),session=crypto.randomUUID()
 let used=false
 const server=createServer(async(q,r)=>{
  try{
   const host='127.0.0.1:'+server.address().port
   if(q.headers.host!==host||!/^\/(?![\/\\])/.test(q.url)){r.writeHead(403);return r.end()}
   const u='http://'+host+q.url
   if(!used&&q.url==='/entrar/'+key){
    used=true
    r.writeHead(303,{'Set-Cookie':'painel='+session+'; HttpOnly; SameSite=Strict; Path=/admin; Max-Age=28800','Location':'/admin/','Referrer-Policy':'no-referrer','Cache-Control':'no-store'})
    return r.end()
   }
   if(q.url==='/admin/sair'){r.writeHead(303,{'Set-Cookie':'painel=; Path=/admin; Max-Age=0','Location':'/'});return r.end()}
   const req=new Request(u,{method:q.method,headers:q.headers,body:q.method==='POST'?q:undefined,duplex:'half'})
   const result=await handle(req,env,()=>q.headers.cookie?.split('; ').includes('painel='+session),true)
   r.writeHead(result.status,Object.fromEntries(result.headers))
   r.end(Buffer.from(await result.arrayBuffer()))
  }catch{r.writeHead(500);r.end()}
 })
 server.listen(port,'127.0.0.1',()=>launch('http://127.0.0.1:'+server.address().port+'/entrar/'+key))
 return server
}
if(process.argv[1]?.endsWith('local.mjs'))serve(localEnv('.local'),8789,url=>{
 console.log('Painel local. Feche esta janela para encerrar.')
 if(process.platform==='win32')execFile('rundll32.exe',['url.dll,FileProtocolHandler',url])
})


