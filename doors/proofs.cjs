const T=require('three')
const {glazed,pose}=require('./model.cjs')
function bake(filter,open=false){
 const root=glazed(),items=[]
 root.traverse(g=>{if(g.userData.motion)pose(g,+open)})
 root.updateMatrixWorld(true)
 for(const frame of root.children){
  if(filter&&!filter.includes(frame.name))continue
  frame.traverse(m=>{
   if(!m.isMesh)return
   const a=m.geometry.attributes.position,n=m.geometry.attributes.normal
   const p=new Float32Array(a.array.length),colors=new Float32Array(p.length)
   const v=new T.Vector3(),mat=m.material
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld).toArray(p,i*3)
    v.fromBufferAttribute(n,i).transformDirection(m.matrixWorld)
    const l=.47+.68*Math.max(0,.25*v.x+.71*v.y+.67*v.z)+.25*Math.max(0,-v.x)
    mat.color.toArray().forEach((c,k)=>colors[3*i+k]=(c*l)**.4545)
   }
   items.push({p,colors,idx:m.geometry.index.array,d:{opacity:mat.opacity}})
  })
 }
 return items.sort((a,b)=>b.d.opacity-a.d.opacity)
}
module.exports={bake}
if(require.main===module){
 const {read,render}=require('../pavilion/proofs.cjs')
 const {views}=require('../views.json')
 async function run(){
  const hall=(await read('shrine')).filter(o=>!o.d.closeOffset&&!o.d.zone&&!o.d.finish&&!o.d.oldWall)
  const fixtures=(await read('washrooms')).filter(o=>o.d.detail==='building'||o.d.detail==='lintels')
  const panels=bake()
  for(const view of views.filter(v=>v.key.startsWith('door-'))){
   await render([...hall,...fixtures,...panels],view,view.photo)
   console.log(view.key)
  }
 }
 run()
}
