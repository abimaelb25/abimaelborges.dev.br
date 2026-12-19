const {projects,categories}=require('./content.cjs')
module.exports=[0,4,2,3,1,5,6,7,8,9].map(id=>({...projects[id],portfolio:true,status:'publicado',mode:'link',category:categories.find(c=>c.ids.includes(id))?.path.split('/')[1]||'',version:0}))
