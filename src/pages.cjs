const {services,categories:groups}=require('./content.cjs')
module.exports=function sitePages(base,records,contact=''){
const projects=[],order=[]
const categories=groups.map(c=>({...c,ids:[]}))
categories.push({name:'Templates',path:'loja/templates/',desc:'Modelos para personalizar sites e fluxos de trabalho.',ids:[]})
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll('@/','&#64;/')
for(const row of records){
 if(row.status!=='publicado')continue
 const p={...row}
 for(const key of ['name','type','solution','problem','plan','tech','url'])p[key]=safe(row[key]||'')
 const id=p.id??projects.length+10
 p.id=id
 p.path=(p.portfolio?'projetos/':'loja/'+p.category+'/')+p.slug+'/'
 p.pic=p.cover?'midia/'+p.slug:(id<10?'assets/'+id+'.jpg':'assets/social.jpg')
 projects[id]=p
 if(p.portfolio)order.push(id)
 categories.find(c=>c.path==='loja/'+p.category+'/')?.ids.push(id)
}
for(const c of categories)if(c.ids.length)c.example=null
const action=p=>p.mode==='gratis'?'<a class="pill solid" href="@/baixar/'+p.slug+'">Baixar ZIP grátis ↓</a>':p.mode==='pago'?'<form method="post" action="@/comprar/'+p.slug+'"><button class="pill solid">Comprar por R$ '+p.price.replace(".",",")+'</button></form>':p.url?'<a class="pill solid" href="'+p.url+'" target="_blank" rel="noopener">'+(p.id===7?'Abrir demo':'Visitar site')+' ↗</a>':''
const root='https://abimaelborges.dev.br/'
const person={'@type':'Person','@id':root+'#abimael',name:'Abimael Borges',jobTitle:'Desenvolvedor Full Stack',url:root+'sobre/',sameAs:['https://github.com/abimaelb25','https://www.linkedin.com/in/abimaelborges/','https://www.instagram.com/abimaelborges.adv/']}
const author={'@id':person['@id']}
const site={'@type':'WebSite','@id':root+'#site',name:'Abimael Borges',url:root,inLanguage:'pt-BR',publisher:author}

const svg=base.slice(base.indexOf('<svg'),base.indexOf('<main>'))
const pages=new Map()
const add=(path,name,desc,body,extra={})=>pages.set(path,{path,name,desc,body,...extra})
const link=(path,title,cls='')=>`<a class="${cls}" href="@/${path}index.html">${title}</a>`
const links=items=>'<div class="directory">'+items.filter(Boolean).map(o=>link(o.path,o.name+' ↗')).join('')+'</div>'
const cta=link('contato/','Solicitar orçamento ↗','pill solid')
const social=(extra="")=>`<div class="social"><a class="pill solid" href="${person.sameAs[1]}">Falar pelo LinkedIn ↗</a><a class="pill" href="${person.sameAs[2]}">Instagram @abimaelborges.adv ↗</a>${extra}</div>`
const cards=ids=>ids.filter(id=>projects[id]).map(id=>{
 const p=projects[id]
 return link(p.path,`<figure style="--tint:${p.color}"><img width="1440" height="900" loading="lazy" alt="Tela inicial de ${p.name}" src="@/${p.pic}"></figure><h3>${p.name} <span>↗</span></h3><small>${p.type}</small>`)
}).join('\n')

const grid=ids=>'<div class="grid">'+cards(ids)+'</div>'
const catalog=categories.map(c=>c.example?
 `<article data-type="${c.name}"><small>${c.name} • Exemplo</small><h3>${c.example}</h3><p>${c.summary}</p>${link(c.path,'Ver exemplo ↗')}</article>`:
 c.ids.map(id=>{
 const p=projects[id]
 return `<article data-type="${c.name}"><small>${c.name}</small><h3>${p.name}</h3><p>${p.solution}</p>${link(p.path,'Ver projeto ↗')}</article>`
 }).join('')).join('\n')
const buttons=['Todos',...categories.map(c=>c.name)].map((n,i)=>`<button class="pill ${i?'':'chosen'}" aria-pressed="${!i}">${n}</button>`).join('')
let s=0
const home=base.split('<main>')[1].split('</main>')[0]
 .replace('id="more"','id="more" hidden')
 .replace('id="works"></div>',`id="works">${cards(order)}</div>${links([{path:'projetos/',name:'Galeria de projetos'}])}`)
 .replaceAll('<a href="#contato">Solicitar orçamento ↗</a>',()=>link(services[s++].path,'Conhecer serviço ↗','sub')+' &nbsp; <a href="#contato">Solicitar orçamento ↗</a>')
 .replace('id="filters"></div><div class="grid" id="products"></div>',`id="filters" hidden>${buttons}</div><div class="grid" id="products">${catalog}</div>${links(categories)}`)
 .replace('<!-- canais-de-contato -->',social(link('contato/','Preparar orçamento','sub')))
 .replace('src="assets/','src="@/assets/')
add('','Início','Conheça os projetos de Abimael Borges, desenvolvedor full stack. Confira sites, sistemas SaaS, lojas virtuais e automações com IA para empresas e profissionais.',home)
add('projetos/','Projetos','Explore projetos de Abimael Borges em educação, gestão, advocacia, comércio e serviços locais.',grid(order))
for(const p of projects.filter(Boolean)){
 const image=root+p.pic
 const entity={'@type':p.mode==='pago'?'Product':p.price?['SoftwareApplication','Product']:p.id===7?'WebApplication':'WebSite','@id':root+p.path+'#projeto',name:p.name,url:p.url||root+p.path,image,description:p.solution}
 let offer=''
 if(p.mode==='pago'){
  entity.offers={'@type':'Offer',price:p.price,priceCurrency:'BRL',url:root+p.path}
  offer='<p>Download em ZIP após confirmação do pagamento. Volte pelo mesmo navegador para acessar o arquivo por sete dias.</p>'
 }else if(p.price){
  Object.assign(entity,{applicationCategory:p.id===1||p.id===5?'EducationalApplication':'BusinessApplication',operatingSystem:'Web',offers:{'@type':'Offer',name:'Plano '+p.plan,url:p.url,price:p.price,priceCurrency:'BRL',priceSpecification:{'@type':'UnitPriceSpecification',price:p.price,priceCurrency:'BRL',billingDuration:'P1M'}}})
  offer=`<h2>Assinatura</h2><p>Plano ${p.plan} por R$ ${p.price.replace('.',',')} ao mês. Confira o preço atual e as condições no site do produto.</p>`
 }
 add(p.path,p.name,p.name+' • '+p.type+'. '+p.problem,`
 <small>${p.type}</small><p>${p.problem}</p>
 <figure style="--tint:${p.color}"><img width="1440" height="900" alt="Página inicial de ${p.name}" src="@/${p.pic}"></figure>
 <h2>Como funciona</h2><p>${p.solution}</p><h2>Tecnologia e recursos</h2><p>${p.tech}.</p>${offer}
 <div class="actions">${action(p)}${link('contato/','Pedir projeto semelhante','pill')}</div>
 <h2>Veja também</h2>${links([projects[[8,5,9,8,1,4,7,6,3,2][p.id]],...services.filter(a=>a.ids.includes(p.id))])}`,{image,entity,title:p.name+' — '+p.type})
}
add('servicos/','Serviços','Desenvolvimento de sites, plataformas SaaS e automações com inteligência artificial. Descubra o que incluir em um pedido de orçamento.',services.map(o=>`<h2>${link(o.path,o.name+' ↗')}</h2><p>${o.desc}</p>`).join('')+cta)
for(const o of services)add(o.path,o.name,o.desc,`<p>${o.desc}</p><h2>Como definir o projeto</h2><p>${o.body}</p><h2>Para pedir um orçamento</h2><p>${o.brief}</p>${cta}<h2>Projetos relacionados</h2>${grid(o.ids)}`,{entity:{'@type':'Service',name:o.name,description:o.desc,provider:author,url:root+o.path}})
add('loja/','Loja digital','Explore programas, demos e exemplos de plugins e skills sob medida. Compare recursos e visite as páginas oficiais dos produtos.',links(categories)+'<div class="grid">'+catalog+'</div>')
for(const c of categories)add(c.path,c.name,c.desc,`<p>${c.desc}</p>`+(c.example?`<article><small>Exemplo sob medida</small><h2>${c.example}</h2><p>${c.body}</p>${cta}</article>`:grid(c.ids))+links(categories.filter(o=>o!==c)))
add('sobre/','Sobre Abimael Borges','Conheça o trabalho de Abimael Borges, desenvolvedor full stack com projetos para escolas, escritórios de advocacia e gráficas.',`
<p>Sou Abimael Borges, desenvolvedor full stack. Trabalho na interface que as pessoas usam, na lógica do sistema e na organização dos dados.</p>
<h2>O que desenvolvo</h2><p>Conheça os ${link("projetos/","projetos publicados","sub")} nas áreas de gestão, educação e serviços.</p>
<p>Você também pode acompanhar meu trabalho no <a class="sub" href="${person.sameAs[0]}">GitHub</a> ou entrar em contato pelo LinkedIn ou Instagram.</p>${social()}`,{kind:'ProfilePage',entity:author})
add('contato/','Contato','Solicite um orçamento de site, sistema ou automação com Abimael Borges pelo LinkedIn ou Instagram. Veja quais informações ajudam a estimar o projeto.',`
<p>Para conversar sobre um projeto, envie uma mensagem pelo LinkedIn ou Instagram com o objetivo, quem vai usar a solução e o prazo que você tem em mente.</p>${social()}
${contact}<h2>Exemplo de pedido</h2><p>“Tenho uma gráfica e quero receber pedidos pelo site. Hoje a equipe copia os dados para uma planilha. Preciso que o cliente envie o arquivo e consiga acompanhar o pedido. Podemos começar pelo catálogo?”</p>
<p>Na primeira conversa, use exemplos fictícios e deixe de fora senhas e dados de clientes.</p>${links(services)}`,{kind:'ContactPage'})
const faq=[
 ['Quais serviços posso contratar?','Sites institucionais, lojas virtuais, sistemas web sob medida e automações com IA. Também posso avaliar plugins e skills para ferramentas que você já utiliza.'],
 ['Quanto custa desenvolver um sistema?','O orçamento depende das funções, dos perfis de acesso e das integrações. Descreva uma tarefa do início ao fim para que eu possa estimar o trabalho.'],
 ['Posso testar um projeto antes de contratar?','Consulte as demos disponíveis na loja. Nos programas por assinatura, consulte as condições de teste de cada fornecedor na página do produto.'],
 ['Onde assino um programa?','Abra a página do projeto e clique em “Visitar site”. Os planos e a contratação ficam no site oficial de cada programa.'],
 ['Qual é a diferença entre plugin e skill?','Um plugin acrescenta uma função a um software. Uma skill orienta um assistente de IA a executar uma tarefa, como organizar um briefing.']
]
add('perguntas-frequentes/','Perguntas frequentes','Respostas sobre serviços, orçamento, demonstrações, assinaturas, plugins e skills de IA.',faq.map(([q,a])=>`<details open><summary>${q}</summary><p>${a}</p></details>`).join('')+links([pages.get('contato/'),...categories]))
const post='blog/site-ou-sistema/'
const headline='Site ou sistema sob medida?'
const intro='Um site apresenta informações e ajuda o visitante a tomar uma decisão. Um sistema registra o que acontece depois e coordena o trabalho da equipe.'
add('blog/','Blog','Guias de Abimael Borges para planejar sites, sistemas e automações a partir de necessidades reais.',`<h2>${link(post,headline+' ↗')}</h2><p>${intro}</p>`)
add(post,headline,intro,`<small>Por Abimael Borges</small><p>${intro}</p>
<h2>Comece pela ação do visitante</h2><p>Se uma família precisa comparar bolsas, a primeira entrega pode ser uma busca por curso com filtros e valores, como no ${link('projetos/','portfólio','sub')}. O objetivo é encontrar uma opção e entender as condições.</p>
<h2>Acompanhe o que acontece depois</h2><p>Imagine que a família escolheu uma bolsa. Se várias pessoas precisam conferir documentos, revisar a inscrição e registrar uma decisão, uma página de apresentação resolve apenas a primeira etapa. Já existe uma sequência de tarefas que pode justificar um sistema.</p>
<h2>Teste o escopo antes de pedir preço</h2><p>Desenhe três colunas em uma folha. Na primeira, escreva quem faz cada tarefa. Na segunda, o que essa pessoa precisa consultar. Na terceira, o que muda depois da ação.</p><p>Se todas as linhas terminam em uma mensagem de contato, comece avaliando um site. Se uma equipe precisa recuperar o histórico e atualizar o andamento, leve esse desenho para a conversa sobre um sistema.</p>${links(services.slice(0,2))}`,{entity:{'@type':'BlogPosting',headline,description:intro,author,url:root+post}})
const esc=s=>s.replace(/&(?!(?:amp|lt|gt|quot|#64);)/g,'&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const footer=['projetos/','servicos/','loja/','sobre/','blog/','perguntas-frequentes/','contato/'].map(key=>pages.get(key))
function render({path,name,body,desc,image=root+'assets/social.jpg',title=name,kind='WebPage',entity}){
 const url=root+path
 const parts=path.split('/').filter(Boolean)
 const trail=[pages.get(''),...parts.map((_,i)=>pages.get(parts.slice(0,i+1).join('/')+'/'))]
 const doc={'@type':kind,'@id':url+'#pagina',url,name,description:desc,inLanguage:'pt-BR',isPartOf:{'@id':site['@id']},mainEntity:entity||author}
 const graph=[site,person,doc]
 if(path){
  doc.breadcrumb={'@id':url+'#trilha'}
  graph.push({'@type':'BreadcrumbList',...doc.breadcrumb,itemListElement:trail.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,item:root+p.path}))})
 }
 const full=path?title+' | Abimael Borges':'Abimael Borges — Desenvolvedor Full Stack'
 const crumbs=trail.map(p=>p.path===path?esc(name):link(p.path,p.name)).join(' / ')
 let header=svg
 if(path)header=header.replaceAll('href="#inicio"','href="@/index.html"').replace(' class="active"','').replace(/href="#(projetos|servicos|loja|sobre|contato)"/g,(_,key)=>`href="@/${key}/index.html"${key===parts[0]?' class="active"':''}`)
 return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Abimael Borges">
<meta property="og:type" content="${path===post?'article':'website'}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${esc(image.endsWith('social.jpg')?'Abimael Borges — Desenvolvedor Full Stack':'Tela inicial de '+name)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="@/assets/font.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" type="image/png" sizes="32x32" href="@/assets/icon-32.png"><link rel="icon" type="image/png" sizes="48x48" href="@/assets/icon-48.png"><link rel="icon" type="image/svg+xml" sizes="any" href="@/assets/favicon.svg"><link rel="apple-touch-icon" href="@/assets/icon-180.png"><link rel="stylesheet" href="@/style.css">
<noscript><style>.controls,#menu{display:none}@media(max-width:800px){header{flex-wrap:wrap;height:auto;padding:14px 0}nav{position:static;display:flex;flex-wrap:wrap;width:100%;order:3;gap:12px;font-size:13px;padding:12px 0 0;border:0}}</style></noscript>
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>
<script defer src="@/app.js"></script>
${path?'':'<script defer src="@/assets/sculpture.js"></script>'}
</head><body id="inicio">
${header}
${path?`<main class="detail"><div class="trail" role="navigation" aria-label="Caminho da página">${crumbs}</div><h1>${esc(name)}<i aria-hidden="true">${name.endsWith('?')?'':'.'}</i></h1>${body}</main>`:`<main>${body}</main>`}
<footer>© Abimael Borges ${links(footer)}<a href="#inicio">Voltar ao topo ↑</a></footer>
</body></html>`.replaceAll('@/','../'.repeat(parts.length))
}
return {pages,render}
}

