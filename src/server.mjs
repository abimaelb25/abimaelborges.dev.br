import seed from './seed.cjs'
import makePages from './pages.cjs'
import templates from './templates.json' with {type:'json'}
import {dashboard,editor,shell,groups,contact,confirmDelete} from './admin.mjs'
import {orders,download,ready} from './orders.mjs'
const respond=(body,status=200,type='text/html')=>new Response(body,{status,headers:{'Content-Type':type+'; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"frame-ancestors 'none'; object-src 'none'; base-uri 'none'; script-src 'self' https://challenges.cloudflare.com"}})
const go=path=>new Response(null,{status:303,headers:{Location:path,'Cache-Control':'no-store'}})
const reject=message=>{throw respond(shell('Confira os dados','<p>'+message+'</p><p>Volte à página anterior para corrigir.</p>'),400)}
async function read(req,max){
 if(Number(req.headers.get('content-length'))>max)reject('Envio muito grande.')
 const stream=req.body?.getReader(),parts=[]
 let size=0
 if(!stream)reject('Formulário vazio.')
 while(true){
  const {done,value}=await stream.read()
  if(done)break
  size+=value.length
  if(size>max){await stream.cancel();reject('Envio muito grande.')}
  parts.push(value)
 }
 return new Response(new Blob(parts),{headers:{'Content-Type':req.headers.get('content-type')||''}}).formData()
}
function field(form,key,max=1600,optional=false){
 const s=String(form.get(key)||'').trim()
 if((!optional&&!s)||s.length>max)reject('Confira o campo '+key+'.')
 return s
}
async function upload(env,file,key,old){
 if(!file?.size)return old
 const zip=key==='file'
 if(file.size>(zip?20:2)*1024*1024)reject('Arquivo acima do limite.')
 const sig=new Uint8Array(await file.slice(0,8).arrayBuffer())
 const prefix=bytes=>bytes.every((n,i)=>sig[i]===n)
 const ext=zip?(prefix([80,75,3,4])?'zip':''):prefix([255,216,255])?'jpg':prefix([137,80,78,71,13,10,26,10])?'png':''
 if(!ext)reject('Formato inválido. Selecione JPEG ou PNG para a capa e ZIP para entrega.')
 const id=crypto.randomUUID()+'.'+ext
 await env.FILES.put(id,file.stream())
 return id
}
async function change(env,form,old,remove){
 let p
 if(remove){
  if(!old)reject('Publicação não encontrada.')
  p={...old,status:'lixeira'}
 }else{
  const name=field(form,'name',90),slug=old?.slug||name.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+crypto.randomUUID().slice(0,6)
  p={id:old?.id,slug,name,portfolio:form.has('portfolio'),category:field(form,'category',20,true),mode:field(form,'mode',10),status:field(form,'status',15),url:field(form,'url',500,true),type:field(form,'type',100),solution:field(form,'solution'),problem:field(form,'problem'),tech:field(form,'tech',400),color:old?.color||'#f3dccb'}
  if(!Object.hasOwn(groups,p.category)||(!p.portfolio&&!p.category)||!['link','pago','gratis'].includes(p.mode)||!['rascunho','publicado'].includes(p.status))reject('Escolha galeria ou categoria de loja e uma forma de entrega.')
  if(p.url&&!/^https:\/\/[^\s]+$/i.test(p.url))reject('Use um link HTTPS.')
  if(p.url){try{p.url=new URL(p.url).href}catch{reject('Endereço inválido.')}}
  if(p.mode==='link')p.plan=field(form,'plan',70,true)
  if(p.mode==='pago'||p.plan){
   const price=field(form,'price',12).replace(',','.')
   if(!/^\d{1,6}(\.\d{1,2})?$/.test(price)||Number(price)<=0)reject('Informe um preço positivo com até duas casas decimais.')
   p.price=Number(price).toFixed(2)
  }
  if(p.mode!=='link'&&!old?.file&&!form.get('file')?.size&&p.status==='publicado')reject('Anexe o ZIP antes de publicar.')
  p.cover=await upload(env,form.get('cover'),'cover',old?.cover)
  p.file=await upload(env,form.get('file'),'file',old?.file)
 }
 const ver=Number(form.get('version'))
 if(ver!==(old?.version||0))reject('Publicação alterada em outra janela. Reabra o painel.')
 const result=await env.DB.prepare('INSERT INTO entries(slug,data,version,updated) VALUES(?,?,1,?) ON CONFLICT(slug) DO UPDATE SET data=excluded.data, version=entries.version+1,updated=excluded.updated WHERE entries.version=?').bind(p.slug,JSON.stringify(p),Date.now(),ver).run()
 if(!result.meta.changes)reject('Outra edição foi salva. Atualize a página.')
 return go('/admin/')
}
async function message(req,env,local){
 const f=await read(req,24000)
 if(!local){
  if(!env.TURNSTILE_SECRET)return respond('Formulário indisponível',503)
  const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET,response:field(f,'cf-turnstile-response',2048),remoteip:req.headers.get('CF-Connecting-IP')||undefined})})
  const result=await check.json()
  if(!result.success||result.hostname!==new URL(req.url).hostname||result.action!=='contato')return respond('Verificação inválida',403)
 }
 const email=field(f,'email',180)
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))reject('E-mail inválido.')
 await env.DB.prepare('INSERT INTO messages VALUES(?,?,?,?,?)').bind(crypto.randomUUID(),field(f,'name',100),email,field(f,'body',2500),Date.now()).run()
 return respond(shell('Mensagem recebida','<p>Obrigado pelo contato.</p>'))
}
export async function handle(req,env,authorize,local=false){
 try{
 const url=new URL(req.url),path=url.pathname,post=req.method==='POST',admin=path==='/admin'||path.startsWith('/admin/')
 if(post&&req.headers.get('origin')!==url.origin)return respond('Origem inválida',403)
 if(!post&&!['GET','HEAD'].includes(req.method))return respond('Método inválido',405)
 if(admin&&!await authorize(req,env))return respond('Acesso restrito.',403)
 if(/^\/(assets\/|style\.css$|app\.js$|robots\.txt$)/.test(path))return env.ASSETS.fetch(req)
 if(path==='/mensagem'&&post)return await message(req,env,local)
 if(path.startsWith('/pedido/'))return await orders(req,env,null,respond)
 const rows=(await env.DB.prepare('SELECT data,version FROM entries ORDER BY updated DESC').all()).results.map(r=>({...JSON.parse(r.data),version:r.version}))
 const edited=new Set(rows.map(r=>r.slug))
 rows.push(...seed.filter(s=>!edited.has(s.slug)))
 const p=rows.find(r=>r.slug===path.split('/').at(-1))
 if(admin){
  if(post){
   const f=await read(req,23*1024*1024)
   if(path==='/admin/apagar-mensagem'){
    await env.DB.prepare('DELETE FROM messages WHERE id=?').bind(field(f,'id',50)).run()
    return go('/admin/#mensagens')
   }
   if(['/admin/salvar','/admin/remover'].includes(path))return await change(env,f,rows.find(o=>o.slug===f.get('slug')),path.endsWith('remover'))
  }
  if(path==='/admin'||path==='/admin/')return respond(dashboard(rows,(await env.DB.prepare('SELECT * FROM messages ORDER BY created DESC').all()).results,local,ready(env)))
  if(path==='/admin/exportar')return respond(JSON.stringify(rows),200,'application/json')
  if(path==='/admin/novo')return respond(editor())
  if(p&&path.startsWith('/admin/editar/'))return respond(editor(p))
  if(p&&path.startsWith('/admin/excluir/'))return respond(confirmDelete(p))
  return respond('Página indisponível',404)
 }
 if(path.startsWith('/comprar/'))return await orders(req,env,p,respond)
 if(post)return respond('Método inválido',405)
 if(p?.status==='publicado'){
  if(path.startsWith('/baixar/')&&p.mode==='gratis'&&p.file)return await download(env,p.file,p.slug)
  if(path.startsWith('/midia/')&&p.cover){
   const obj=await env.FILES.get(p.cover)
   if(obj)return respond(obj.body,200,p.cover.endsWith('jpg')?'image/jpeg':'image/png')
  }
 }
 const {pages,render}=makePages(templates.base,rows,contact(env.TURNSTILE_SECRET&&env.TURNSTILE_SITE,local))
 if(path==='/sitemap.xml')return respond('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...pages.keys()].map(k=>'<url><loc>https://abimaelborges.dev.br/'+k+'</loc></url>').join('')+'</urlset>',200,'application/xml')
 const page=pages.get(path.slice(1))
 if(!page)return respond(shell('Página não encontrada','<a href="/">Voltar ao início</a>'),404)
 return respond(render(page).replace(/href="((?:\.\.\/|[a-z0-9-]+\/)*)index\.html"/g,(_,dir)=>'href="'+(dir||'./')+'"'))
 }catch(e){if(e instanceof Response)return e;if(local)console.error(e);return respond('Serviço temporariamente indisponível.',503)}
}


