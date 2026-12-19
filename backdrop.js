/* Campo de pontos em perspectiva. O movimento acompanha o controle da escultura. */
export function backdrop(){
 const layer=document.createElement('canvas')
 layer.id='ambient'
 layer.setAttribute('aria-hidden','true')
 document.body.append(layer)
 const ctx=layer.getContext('2d')
 if(!ctx)return ()=>{}
 let w,h,phase=0,last=0,raf,active=false,tx=.7,ty=.5,x=tx,y=ty,offset=0
 function resize(){
  w=innerWidth; h=innerHeight
  const ratio=Math.min(devicePixelRatio,1.5)
  layer.width=w*ratio;layer.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  render()
 }
 function render(){
  ctx.clearRect(0,0,w,h)
  const mobile=w<800
  const t=phase+offset
  const cx=w*(.76+.13*(x-.5)+.07*Math.sin(t))
  const cy=h*((mobile?.72:.48)+.12*(y-.5)+.07*Math.cos(t))
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(w*.42,h*.47))
  glow.addColorStop(0,'#ff895a44')
  glow.addColorStop(.62,'#ffb28322')
  glow.addColorStop(1,'#ffbb8400')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,w,h)
  const ink=ctx.createLinearGradient(0,0,w,0)
  ink.addColorStop(0,'#af603c72')
  ink.addColorStop(.18,'#ac573023')
  ink.addColorStop(.32,'#af603c0b')
  ink.addColorStop(.55,'#ad502d52')
  ink.addColorStop(1,'#da532488')
  ctx.strokeStyle=ink
  ctx.lineCap='round'
  const rows=mobile?31:49
  for(let i=0;i<rows;i++){
   const r=i/(rows-1)
   ctx.globalAlpha=.82*Math.sin(Math.PI*r)**.65
   ctx.lineWidth=mobile?1.05:1.45
   ctx.setLineDash([.1,5.6+2*r])
   ctx.lineDashOffset=-phase*8-r*15
   ctx.beginPath()
   for(let j=-1;j<=100;j++){
    const u=j/100
    const a=u*6.3+r*1.9+t
    const base=.79-.46*u+.12*Math.sin(6*u-.9+t*.37)
    const height=base+(r-.5)*.34+.135*Math.sin(a)+.06*Math.cos(10*u-3*r-t)
    const py=mobile?.65+.58*(height-.5):height
    ctx.lineTo(w*u,h*py+(y-.5)*24*Math.sin(u*4+r))
   }
   ctx.stroke()
  }
  ctx.globalAlpha=1
  ctx.setLineDash([])
  ctx.lineWidth=1
  ctx.strokeStyle='#ed5b2480'
  for(const [u,v] of [[.044,.29],[.46,.19],[.51,.77],[.954,.55],[.868,.17],[.082,.91]]){
   const px=w*u+Math.cos(t+v*7)*7,py=h*v+Math.sin(t+u*8)*10
   ctx.beginPath()
   ctx.moveTo(px-3,py);ctx.lineTo(px+3,py)
   ctx.moveTo(px,py-3);ctx.lineTo(px,py+3)
   ctx.stroke()
  }
 }
 function frame(now){
  if(now-last>=50){
   phase+=Math.min(now-last,90)*.00022
   last=now
   x+=(tx-x)*.12;y+=(ty-y)*.12
   offset+=(scrollY/h*.65-offset)*.1
   render()
  }
  raf=requestAnimationFrame(frame)
 }
 window.addEventListener('pointermove',e=>{tx=e.clientX/w;ty=e.clientY/h})
 window.addEventListener('resize',resize)
 resize()
 return play=>{
  if(active===play)return
  active=play
  if(play)raf=requestAnimationFrame(frame)
  else cancelAnimationFrame(raf)
 }
}
