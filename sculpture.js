import {backdrop} from './backdrop.js'
const animateBackground=backdrop()
import * as T from 'three'
const el=document.querySelector('#scene'), pause=document.querySelector('#pause')
let renderer,shape,index=0,clock=0,last=0,x=0,y=0,visible=true
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
const interval=5000
let elapsed=0, turn=0, swapTimer, pending=0
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,40)
camera.position.z=12
class Loop extends T.Curve{
 getPoint(t,v=new T.Vector3()){
  const a=t*Math.PI*2,s=Math.sin,c=Math.cos
  if(index===1)return v.set(2.45*c(a),2.45*s(a),1.16*s(4*a))
  if(index===2)return v.set(2.55*c(a),1.72*s(2*a),1.12*s(a))
  return v.set(s(a)+2*s(2*a),c(a)-2*c(2*a),-1.13*s(3*a))
 }
}
const material=new T.ShaderMaterial({
 vertexShader:`
 varying vec3 n;
 varying float ao,phase;
 void main(){
 n=normalMatrix*normal;
 phase=uv.x*6.283185*180.;
 vec3 p=position+normal*.036*cos(phase);
 vec4 pos=modelViewMatrix*vec4(p,1.);
 ao=clamp(.84+.106*(pos.z+12.),.49,1.);
 gl_Position=projectionMatrix*pos;
 }`,
 fragmentShader:`
 varying vec3 n;
 varying float ao,phase;
 void main(){
 vec3 N=normalize(n);
 vec3 L=normalize(vec3(-.48,.79,.48));
 float light=dot(N,L)*.5+.5;
 float ridge=.5+.5*cos(phase);
 float spec=pow(max(0.,dot(N,normalize(L+vec3(0,0,1)))),9.);
 float sheen=pow(1.-max(0.,N.z),3.);
 vec3 col=mix(vec3(.37,.034,.009),vec3(1.25,.255,.047),smoothstep(.07,.86,light));
 col+=vec3(.28,.24,.16)*spec+vec3(.24,.13,.06)*sheen;
 col*=mix(.49,1.09,smoothstep(.0,.69,ridge))*ao;
 col+=.028*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 gl_FragColor=vec4(col,1.);
 }`
})
function build(){
 document.querySelector('#num').textContent='0'+(index+1)
 if(!renderer){clock=0;el.style.backgroundImage='url(assets/form'+index+'.png)';return}
 if(shape){scene.remove(shape);shape.geometry.dispose()}
 const geo=new T.TubeGeometry(new Loop(),1440,index===0?.84:.91,64,true)
 geo.center()
 shape=new T.Mesh(geo,material)
 shape.position.set(index===0?-.28:0,index===0?-.26:0,0);scene.add(shape)
 clock=0
 draw()
}
function draw(){
 shape.rotation.set(.13+.29*Math.sin(clock)+y,.31*Math.sin(clock*.83)+x,[-.33,.45,.65][index]+.24*Math.sin(clock*.8))
 renderer.render(scene,camera)
}
function resize(){
 const w=el.clientWidth,h=el.clientHeight
 renderer.setSize(w,h,false)
 const scale=Math.max(8.85/w,8.85/h)
 Object.assign(camera,{left:-w*scale/2,right:w*scale/2,top:h*scale/2,bottom:-h*scale/2})
 camera.updateProjectionMatrix()
 draw()
}
function switchTo(next,manual=false){
 elapsed=0
 pending=next
 clearTimeout(swapTimer)
 el.getAnimations().forEach(a=>a.cancel())
 const swap=()=>{
  index=pending
  build()
  if(playing)el.animate([{opacity:0,scale:'.92'},{opacity:1,scale:'1'}],{duration:370,easing:'ease-out'})
 }
 if(!playing||manual){swap();return}
 el.animate([{opacity:1,scale:'1'},{opacity:0,scale:'.92'}],{duration:260,easing:'ease-in',fill:'forwards'})
 swapTimer=setTimeout(()=>{el.getAnimations().forEach(a=>a.cancel());swap()},260)
}
function frame(t){
 if(t-last>=30){
  const dt=Math.min(t-last,100)
  last=t
  if(playing&&visible&&!document.hidden){
   elapsed+=dt
   clock+=dt/980
   turn=(turn+dt*.014)%360
   if(renderer)draw()
   el.style.rotate=turn+'deg'
   if(elapsed>=interval)switchTo((index+1)%3)
  }
 }
 requestAnimationFrame(frame)
}
function status(){
 if(!playing){clearTimeout(swapTimer);el.getAnimations().forEach(a=>a.cancel())}
 document.querySelector('#num').parentElement.setAttribute('aria-live',playing?'off':'polite')
 animateBackground(playing)
 pause.textContent=playing?'Ⅱ':'▶'
 pause.setAttribute('aria-label',playing?'Pausar animações':'Retomar animações')
}
pause.onclick=()=>{playing=!playing;status()}
status()
document.querySelector('#prev').onclick=()=>{switchTo((index+2)%3,true)}
document.querySelector('#next').onclick=()=>{switchTo((index+1)%3,true)}
if(el.ownerDocument.createElement('canvas').getContext('webgl2')){
 renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 el.style.backgroundImage='none'
 el.append(renderer.domElement)
 build();resize()
 new ResizeObserver(resize).observe(el)

 window.addEventListener('pointermove',e=>{
 if(!playing)return
 x=(e.clientX/innerWidth-.5)*.48;y=(e.clientY/innerHeight-.5)*.4
 })
}
new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(el)
requestAnimationFrame(frame)
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{playing=!e.matches;status()})




