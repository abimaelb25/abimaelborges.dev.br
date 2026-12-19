const fs=require('node:fs')
fs.mkdirSync('public',{recursive:true})
for(const f of ['assets','style.css','app.js','robots.txt'])fs.cpSync(f,'public/'+f,{recursive:true})
fs.writeFileSync('src/templates.json',JSON.stringify({base:fs.readFileSync('src/home.html','utf8')}))
