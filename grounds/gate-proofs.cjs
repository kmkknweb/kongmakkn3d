const {build,art,khruArt,muralArt,gateDetail}=require('./gates.cjs')
const T=require('three'),sharp=require('sharp')
async function objects(fixed=false){
 const tx=fixed?null:await sharp('dist/'+art).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const murals=fixed?null:await sharp('dist/'+muralArt).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const paint=fixed?null:await sharp('dist/'+gateDetail).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const thai=fixed?null:await sharp('dist/'+khruArt).removeAlpha().raw().toBuffer({resolveWithObject:true})
 const result=[],root=build()
 root.traverse(m=>{
  if(!m.geometry||!m.material.visible||fixed&&(m.userData.motion||m.parent.userData.motion))return
  const g=m.geometry.clone().applyMatrix4(m.matrixWorld)
  const {position,normal,color,uv}=g.attributes
  if(!fixed)for(let i=0;i<color.count;i++){
   const x=normal.getX(i),y=normal.getY(i),z=normal.getZ(i)
   const light=.56+.51*Math.abs(-.31*x+.74*y+.61*z)+.1*y
   for(let a=3*i;a<3*i+3;a++)color.array[a]=Math.pow(color.array[a]*light,.4545)
  }
  result.push({p:position.array,idx:g.index.array,colors:color.array,uv:uv.array,tx:m.name==='khru-detail'?thai:m.name==='gate-detail'?paint:m.name==='street-paintings'?murals:m.name==='masonry'?tx:null,d:{part:'perimeter'}})
 })
 return result
}
module.exports={objects}
