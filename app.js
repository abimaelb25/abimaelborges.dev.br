const $=s=>document.querySelector(s)
const more=$('#more')
if(more){
 const expand=open=>{
  more.setAttribute('aria-expanded',open)
  more.textContent=open?'Mostrar menos ↑':'Ver todos ('+document.querySelectorAll('#works a').length+') ↗'
  document.querySelectorAll('#works a:nth-child(n+5)').forEach(a=>a.hidden=!open)
 }
 more.hidden=document.querySelectorAll('#works a').length<=4
 expand(false)
 more.onclick=()=>expand(more.getAttribute('aria-expanded')!=='true')
}
const filters=$('#filters')
if(filters){
 filters.hidden=false
 filters.onclick=e=>{
  const target=e.target.closest('button')
  if(!target)return
  for(const btn of filters.children){
   btn.classList.toggle('chosen',btn===target)
   btn.setAttribute('aria-pressed',btn===target)
  }
  document.querySelectorAll('#products article').forEach(card=>{
   card.hidden=target.textContent!=='Todos'&&target.textContent!==card.dataset.type
  })
 }
}
function menu(open){
 $('#nav').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
 $('#menu').textContent=open?'×':'☰'
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})

