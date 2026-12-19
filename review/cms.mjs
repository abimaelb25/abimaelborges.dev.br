import {serve,localEnv} from '../src/local.mjs'
import worker from '../src/worker.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import os from 'node:os'
const env=localEnv(fs.mkdtempSync(os.tmpdir()+'/ab-cms-'))
let server
const login=await new Promise(resolve=>{server=serve(env,0,resolve)})
const origin=new URL(login).origin
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1300,height:900}})
 p.setDefaultTimeout(3600)
 assert.equal((await fetch(origin+'/admin/')).status,403)
 await p.goto(login)
 await p.screenshot({path:'review/painel.jpg'})
 assert.equal(await p.locator('section.row').count(),10)
 await p.click('a[href="/admin/novo"]')
 for(const k of ['name','type','tech','solution','problem'])await p.fill('[name='+k+']','Teste '+k)
 await p.selectOption('[name=category]','templates')
 await p.uncheck('[name=portfolio]')
 await p.selectOption('[name=mode]','gratis')
 await p.setInputFiles('[name=file]',{name:'projeto.zip',mimeType:'application/zip',buffer:Buffer.from([80,75,3,4,5])})
 await p.click('[value=publicado]')
 console.log(p.url(),(await p.textContent('body')).slice(0,240));const item=(await (await p.request.get(origin+'/admin/exportar')).json())[0]
 const path='/loja/templates/'+item.slug+'/'
 const get=async path=>await (await fetch(origin+path)).text()
 console.log(item.slug,(await get(path)).slice(0,80));assert((await get(path)).includes('Baixar ZIP'))
 assert((await get('/sitemap.xml')).includes(path))
 assert((await get('/loja/')).includes('Teste name'))
 assert.equal((await fetch(origin+'/baixar/'+item.slug)).status,200)
 await p.click('a[href="/admin/excluir/'+item.slug+'"]')
 await p.click('button')
 assert.equal((await fetch(origin+path)).status,404)
 assert(!(await get('/sitemap.xml')).includes(path))
 await p.goto(origin+'/admin/editar/'+item.slug)
 await p.selectOption('[name=mode]','pago')
 await p.fill('[name=price]','49,90')
 await p.click('[value=publicado]')
 assert.equal((await fetch(origin+'/baixar/'+item.slug)).status,404)
 assert((await get(path)).includes('Comprar por R$ 49,90'))
 await p.goto(origin+'/contato/')
 await p.fill('input[name=name]','Cliente')
 await p.fill('input[name=email]','cliente@example.org')
 await p.fill('textarea','Meu pedido')
 await p.click('.inquiry button')
 await p.goto(origin+'/admin/')
 assert((await p.textContent('main')).includes('Meu pedido'))
 const request=(url,params={})=>worker.fetch(new Request('https://abimaelborges.dev.br'+url,params),env)
 assert.equal((await request('/admin/')).status,403)
 assert.equal((await request('/admin/salvar',{method:'POST'})).status,403)
 const buy=()=>request('/comprar/'+item.slug,{method:'POST',headers:{Origin:'https://abimaelborges.dev.br'}})
 assert.equal((await buy()).status,503)
 Object.assign(env,{MP_MODE:'test',MP_SELLER:'123',MP_TOKEN:'mock'})
 let ref,payment={collector_id:123,status:'pending',transaction_amount:49.9,currency_id:'BRL',live_mode:false,id:1234}
 global.fetch=async(url,opts)=>{
  if(opts.body){ref=JSON.parse(opts.body).external_reference;return Response.json({sandbox_init_point:'https://sandbox.mercadopago.com.br/test'})}
  return Response.json({results:[{...payment,external_reference:ref}]})
 }
 const start=await buy()
 assert.equal(start.status,303)
 const headers={cookie:start.headers.get('set-cookie').split(';')[0]}
 const file='/pedido/'+ref+'/arquivo'
 assert.equal((await request(file)).status,403)
 assert((await (await request(file,{headers})).text()).includes('Aguardando'))
 payment.status='approved'
 payment.transaction_amount=1
 assert((await (await request(file,{headers})).text()).includes('Aguardando'))
 payment.transaction_amount=49.90
 assert.equal((await request(file,{headers})).headers.get('Content-Type'),'application/zip')
 console.log('CMS, contact, denied access, free ZIP, mocked payment gates OK')
}finally{server.close();env.close();await browser.close()}


