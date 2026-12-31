const sharp=require('sharp'),{build,texture,parts,visible}=require('./model.cjs')
const models=new Map()
let tx
async function objects(key){
 tx??=await sharp('dist/'+texture).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const result=[]
 for(let id of parts(key)){
  if(!models.has(id)){
   const group=build(id,true)
   models.set(id,group.children.map(mesh=>{
    const {position,normal,color,uv}=mesh.geometry.attributes
    const p=position.array.slice(),colors=color.array.slice()
    for(let i=0;i<p.length;i+=3){
     p[i]+=group.position.x;p[i+2]+=group.position.z
     const x=normal.array[i],y=normal.array[i+1],z=normal.array[i+2]
     const light=.56+.53*Math.max(0,-.34*x+.75*y+.55*z)+.2*Math.max(0,.85*x+.32*y-.4*z)+.1*y
     for(let j=i;j<i+3;j++)colors[j]=Math.pow(light*colors[j],.4545)
    }
    return {p,colors,idx:mesh.geometry.index.array,uv:uv.array,tx,d:mesh.userData}
   }))
  }
  result.push(...models.get(id).filter(m=>visible(key,m.d.part,{})))
 }
 return result
}
module.exports={objects}
if(require.main===module)(async()=>{
 const {views}=require('../views.json'),{render}=require('../pavilion/proofs.cjs')
 for(const view of views.filter(v=>v.photo.endsWith('-593.webp'))){
  await render(await objects(view.key),view,view.photo)
  console.log(view.key)
 }
})()
