const fs=require('node:fs')
const root='https://abimaelborges.dev.br/'
const {pages,render}=require('./pages.cjs')(fs.readFileSync('src/home.html','utf8'),require('./seed.cjs'))
function save(file,data){
 fs.mkdirSync(require('path').dirname(file),{recursive:true})
 fs.writeFileSync(file,data)
}
for(const p of pages.values()){
 const html=render(p)
 save(p.path+'index.html',html)
 save('dist/'+p.path+'index.html',html.replace(/href="((?:\.\.\/|[a-z0-9-]+\/)*)index\.html"/g,(_,dir)=>'href="'+(dir||'./')+'"'))
}
for(const dir of ['','dist/']){
 save(dir+'robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+root+'sitemap.xml\n')
 save(dir+'sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pages.keys()].map(path=>'<url><loc>'+root+path+'</loc></url>').join('\n')+'\n</urlset>\n')
}
for(const file of ['assets','style.css','app.js'])fs.cpSync(file,'dist/'+file,{recursive:true})
console.log(pages.size+' páginas geradas')


