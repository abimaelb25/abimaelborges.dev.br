import {shell} from './admin.mjs'
export const ready=e=>Boolean(e.MP_TOKEN&&e.MP_SELLER&&['test','live'].includes(e.MP_MODE))
export async function download(env,key,slug){
 const item=await env.FILES.get(key)
 if(!item)return new Response('Arquivo indisponível',{status:404})
 return new Response(item.body,{headers:{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="'+slug+'.zip"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
export async function orders(req,env,p,respond){
 const {pathname,origin}=new URL(req.url)
 const live=env.MP_MODE==='live'
 if(!ready(env))return respond(shell('Checkout indisponível','<p>Os pagamentos ainda não estão habilitados.</p>'),503)
 const api=async(path,data)=>{
  const res=await fetch('https://api.mercadopago.com'+path,{method:data?'POST':'GET',headers:{Authorization:'Bearer '+env.MP_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(data)})
  if(!res.ok)throw Error('Mercado Pago indisponível')
  return res.json()
 }
 if(pathname.startsWith('/comprar/')){
  if(req.method!=='POST'||p?.mode!=='pago'||p.status!=='publicado'||!p.file)return respond('Indisponível',404)
  const id=crypto.randomUUID(), secret=crypto.randomUUID(),cents=Math.round(Number(p.price)*100)
  const back=origin+'/pedido/'+id
  const pref=await api('/checkout/preferences',{external_reference:id,items:[{id:p.slug,title:p.name,quantity:1,currency_id:'BRL',unit_price:cents/100}],back_urls:{success:back,pending:back,failure:back},auto_return:'approved'})
  const target=new URL(live?pref.init_point:pref.sandbox_init_point)
  if(target.protocol!=='https:'||!['www.mercadopago.com.br','sandbox.mercadopago.com.br'].includes(target.hostname))throw Error('Checkout inválido')
  await env.DB.prepare('INSERT INTO orders(id,slug,file,cents,created,secret) VALUES(?,?,?,?,?,?)').bind(id,p.slug,p.file,cents,Date.now(),secret).run()
  return new Response(null,{status:303,headers:{Location:target.href,'Set-Cookie':'__Secure-compra='+secret+'; Path=/pedido/'+id+'; Secure; HttpOnly; SameSite=Lax; Max-Age=604800','Cache-Control':'no-store'}})
 }
 const id=pathname.split('/')[2]
 const secret=req.headers.get('cookie')?.match(/(?:^|; )__Secure-compra=([a-f0-9-]+)/)?.[1]
 const row=secret&&await env.DB.prepare('SELECT * FROM orders WHERE id=? AND secret=?').bind(id,secret).first()
 if(!row||Date.now()-row.created>604800000)return respond('Abra o retorno no navegador da compra em até sete dias.',403)
 const results=await api('/v1/payments/search?external_reference='+encodeURIComponent(id))
 const payment=results.results.find(x=>x.status==='approved'&&x.external_reference===id&&String(x.collector_id)===env.MP_SELLER&&x.live_mode===live&&x.currency_id==='BRL'&&Math.round(x.transaction_amount*100)===row.cents&&!x.transaction_amount_refunded)
 if(!payment)return respond(shell('Aguardando confirmação','<p>Se já pagou, verifique novamente em alguns instantes. Guarde este endereço neste navegador.</p><a class="pill solid" href="/pedido/'+id+'">Verificar pagamento</a>'))
 await env.DB.prepare('UPDATE orders SET payment=? WHERE id=?').bind(String(payment.id),id).run()
 if(pathname.endsWith('/arquivo'))return download(env,row.file,row.slug)
 return respond(shell('Pagamento aprovado','<a class="pill solid" href="/pedido/'+id+'/arquivo">Baixar arquivo ZIP ↓</a>'))
}
