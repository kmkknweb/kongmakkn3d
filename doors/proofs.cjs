const T=require('three')
const {glazed,pose,serviceEdge,oldUtilityPanel}=require('./model.cjs')
function bake(filter,open=false,art){
 const root=glazed(),items=[]
 root.traverse(g=>{if(g.userData.motion)pose(g,+open)})
 root.updateMatrixWorld(true)
 for(const frame of root.children){
  if(filter?!filter.includes(frame.name):!frame.visible)continue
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
   const tx=m.name==='meeting-inscription'?art:null
   items.push({p,colors,idx:m.geometry.index.array,tx,uv:tx?m.geometry.attributes.uv.array:null,d:{opacity:mat.opacity}})
  })
 }
 return items.sort((a,b)=>b.d.opacity-a.d.opacity)
}
async function renderRooms(list){
  const {read,render}=require('../pavilion/proofs.cjs')
  const hall=(await read('shrine')).filter(o=>!o.d.closeOffset&&!o.d.zone&&!o.d.finish&&!o.d.oldWall)
  const washParts=await read('washrooms')
  const fixtures=washParts.filter(o=>o.d.detail==='building'||o.d.detail==='lintels'||o.d.part==='wc-accessible')
  // Remove the superseded utility leaf just as in the interactive scene.
  for(const obj of fixtures.filter(x=>x.d.detail==='building')){
   const {p,idx}=obj,keep=[]
   for(let i=0;i<idx.length;i+=3){
    const mid=k=>(p[3*idx[i]+k]+p[3*idx[i+1]+k]+p[3*idx[i+2]+k])/3
    if(!oldUtilityPanel(mid(0),mid(1)-.557,mid(2)))keep.push(idx[i],idx[i+1],idx[i+2])
   }
   obj.idx=keep
  }
  for(const {p,d} of fixtures)if(d.detail==='building'||d.detail==='lintels'){
   for(let i=2;i<p.length;i+=3)p[i]=serviceEdge(p[i])
  }
  const art=await require('sharp')('dist/'+require('./meeting.cjs').art).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const panels=bake(null,false,art)
  const {visible}=require('../storage/scene.cjs')
  const stock=list.some(v=>/^door-s[12]$/.test(v.key))?(await read('storage')).filter(m=>visible(m.d,'',null)):[]
  for(const view of list){
   let objects
   if(view.key==='door-utility')objects=bake(['utilityRack','service','utilityShell'])
   else if(view.key==='restrooms')objects=[...hall,...washParts,...panels]
   else objects=[...hall,...fixtures,...stock,...panels]
   await render(objects,view,view.photo)
   console.log(view.key)
  }
}
module.exports={bake,renderRooms}
if(require.main===module){
 const {views}=require('../views.json')
 renderRooms(views.filter(v=>(v.key.startsWith('door-')||v.key==='restrooms')&&(!process.argv[2]||process.argv.includes(v.key))))
}
