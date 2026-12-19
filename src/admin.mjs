export const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const groups={'':'Somente portfólio',templates:'Templates',skills:'Skills',plugins:'Plugins',programas:'Programas',demos:'Demos'}
export function shell(name,body){
 return `<!doctype html><html lang="pt-BR"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><meta name=robots content=noindex><title>${escape(name)} | Abimael Borges</title><link rel="icon" type="image/png" sizes="32x32" href="/assets/icon-32.png"><link rel="icon" type="image/png" sizes="48x48" href="/assets/icon-48.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/assets/favicon.svg"><link rel="apple-touch-icon" href="/assets/icon-180.png"><link rel=stylesheet href="/style.css">
 <style>body{max-width:1080px;padding-bottom:70px}h1{font-size:clamp(38px,6vw,80px);line-height:1.13;letter-spacing:-.06em;margin:40px 0}h2{font-size:32px}section:not(.hero){padding:25px 0}.row{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.row strong{flex:1;min-width:170px;font-size:20px;overflow-wrap:anywhere}.row form{margin:0}small{letter-spacing:.04em}.danger{color:#a52a00}.grid{gap:16px}label{display:block;margin:16px 0}input,select,textarea{font:inherit;display:block;width:100%;border:1px solid #bbb;border-radius:10px;padding:12px;margin-top:6px;background:white}input[type=checkbox]{display:inline;width:auto}p{overflow-wrap:anywhere;white-space:pre-line}.pill{height:44px;padding:0 18px}header{height:auto;padding:22px 0;gap:14px;flex-wrap:wrap}</style>
 <body><header><a class="brand" href="/">ab<i>.</i></a><a href="/">Ver site ↗</a></header><main><h1>${escape(name)}<i>.</i></h1>${body}</main></body></html>`
}
const choices=(obj,selected)=>Object.entries(obj).map(([key,value])=>`<option value="${key}" ${selected===key?'selected':''}>${value}</option>`).join('')
const field=(key,label,p,kind='text',required=false)=>`<label>${label}<input type="${kind}" name="${key}" value="${escape(p[key])}" ${required?'required':''}></label>`
const area=(key,label,p)=>`<label>${label}<textarea rows="3" name="${key}" required maxlength="1600">${escape(p[key])}</textarea></label>`
const version=p=>`<input type=hidden name=version value="${p.version||0}"><input type=hidden name=slug value="${p.slug||''}">`
export function editor(p={portfolio:true}){
 return shell(p.slug?'Editar publicação':'Nova publicação',`<a href="/admin/">← Voltar ao painel</a>
 <form method=post action="/admin/salvar" enctype="multipart/form-data">
 ${version(p)}
 <div class=grid>${field('name','Título',p,'text',true)}${field('type','Área ou tipo de trabalho',p,'text',true)}</div>
 <label>Categoria na loja<select name=category>${choices(groups,p.category)}</select></label>
 <label><input type=checkbox name=portfolio ${p.portfolio?'checked':''}> Exibir na galeria de projetos</label>
 ${area('problem','Para quem é e qual problema resolve?',p)}${area('solution','Como funciona?',p)}
 ${field('tech','Tecnologia e recursos',p,'text',true)}
 <label>Imagem de capa (JPEG ou PNG até 2 MB) ${p.cover?'• já cadastrada':''}<input type=file name=cover accept="image/png,image/jpeg"></label>
 <label>Entrega<select name=mode>${choices({link:'Link externo ou orçamento',gratis:'Download gratuito',pago:'Pagamento único via Mercado Pago'},p.mode)}</select></label>
 ${field('url','Link externo HTTPS (opcional)',p,'url')}
 <div class=grid>${field('price','Valor em reais (ex. 39,90)',p)}${field('plan','Plano mensal (só para assinatura externa)',p)}</div>
 <label>Arquivo ZIP para entrega, até 20 MB ${p.file?'• já cadastrado, deixe vazio para manter':''}<input type=file name=file accept=".zip"></label>
 <p>Para publicar um arquivo pago, informe o preço e anexe o ZIP. A versão comprada fica reservada para o pedido.</p>
 <div class=row><button class="pill solid" name=status value=publicado>Publicar ↗</button><button class=pill name=status value=rascunho>Salvar como rascunho</button></div>
 </form>`)
}
export function dashboard(rows,messages,local,ready){
 return shell('Painel de conteúdo',`<div class=row><a class="pill solid" href="/admin/novo">+ Nova publicação</a><a href="#mensagens">Mensagens (${messages.length}) ↓</a><a href="/admin/exportar">Exportar catálogo</a><a href="${local?'/admin/sair':'/cdn-cgi/access/logout'}">Sair</a></div>
 <p>${local?'Ambiente local. Alterações visíveis apenas neste computador. ':''}${ready?'Checkout configurado.':'Checkout desativado.'}</p>
 ${rows.map(p=>`<section class=row><strong>${escape(p.name)}</strong><small>${groups[p.category]} · ${p.status}</small>${p.status==='publicado'?'<a href="/'+(p.portfolio?'projetos/':'loja/'+p.category+'/')+p.slug+'/">Ver ↗</a>':''}<a class=pill href="/admin/editar/${p.slug}">${p.status==='lixeira'?'Restaurar':'Editar'}</a>${p.status!=='lixeira'?'<a class=danger href="/admin/excluir/'+p.slug+'">Excluir</a>':''}</section>`).join('')}
 <h2 id=mensagens>Mensagens</h2>${messages.map(m=>`<section><strong>${escape(m.name)} · ${escape(m.email)}</strong><p>${escape(m.body)}</p><form action="/admin/apagar-mensagem" method=post><button name=id value="${m.id}">Apagar mensagem</button></form></section>`).join('')||'<p>Sem mensagens.</p>'}`)
}
export function confirmDelete(p){return shell('Retirar do site?',`<p>${escape(p.name)} vai para a lixeira. Você poderá restaurar a publicação pelo painel.</p><form method=post action="/admin/remover">${version(p)}<button class="pill solid">Confirmar exclusão</button> <a href="/admin/">Cancelar</a></form>`)}
export function contact(key,local){
 if(!local&&!key)return ''
 return `<h2>Enviar mensagem</h2><form class="inquiry" method=post action="/mensagem">
 <label>Nome<input required name=name maxlength=100></label><label>E-mail<input required type=email name=email maxlength=180></label>
 <label>Conte sobre o projeto<textarea required name=body maxlength=2500 rows=5></textarea></label>
 <p>Usarei estes dados para responder ao seu pedido. Evite incluir dados sensíveis.</p>
 ${local?'<p>Teste local. A mensagem ficará neste computador.</p>':'<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><div class="cf-turnstile" data-action="contato" data-sitekey="'+escape(key)+'"></div>'}
 <button class="pill solid">Enviar mensagem ↗</button></form>`
}

