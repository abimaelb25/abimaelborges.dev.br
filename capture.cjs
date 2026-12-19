const {chromium}=require('playwright-core');
(async()=>{
const b=await chromium.launch({channel:'chrome'});
const urls=['erevor.com.br','mentor.estudeja.com.br','app.graficavaptvupt.com.br','abimaelborges.adv.br','estudeja.com.br','gabarita.estudeja.com.br','alagoinhas.online','treinavoto.abimaelborges.adv.br','borgesecruz.com.br','puxacliente.com.br','www.alissonlimadev.com/','jgbpedro.github.io/','thainanprado.com.br/','www.rhuanbello.com/','vanholtz.co/','ian.dunkerley.dev/','p5aholic.me/','itssharl.ee/'];
async function shot(i){
const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:i<10?1:0.28});
try{await p.goto('https://'+urls[i],{waitUntil:'domcontentloaded',timeout:24000});await p.waitForTimeout(3500);console.log(i,await p.title());await p.screenshot({path:(i<10?'assets/':'review/')+i+'.jpg',quality:87,timeout:10000})}catch(e){console.log(i,e.message.slice(0,120))}finally{await p.close()}}
for(let i=0;i<urls.length;i+=4)await Promise.all(urls.slice(i,i+4).map((_,j)=>shot(i+j)));
await b.close()})();
