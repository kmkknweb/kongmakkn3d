// Looking from the doorway towards -Z. The corner is behind the right return.
const T=require('three')
const {mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js')
const floor=.55,depth=.90,height=2
const back=[16.81,3.25,19.93,4.15],right=[19.03,4.16,19.93,7.82]
const obstacles=[back,right]
function build(section=false){
 const root=new T.Group(),frame=[],glass=[],glints=[]
 let local=new T.Matrix4()
 const light=0xc6d4d8,aluminium=0x8b9da3,seal=0x263b40,white=0xf6f8f6
 function box(x,y,z,w,h,d,color,batch=frame,angle=0){
  const g=new T.BoxGeometry(w,h,d).rotateZ(angle).translate(x,y,z).applyMatrix4(local)
  const c=new T.Color(color),rgb=new Float32Array(3*g.attributes.position.count)
  for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  batch.push(g)
 }
 if(section){
  box(18.375,-.05,5.575,3.21,.1,4.69,0xd6c1a7)
  box(18.375,1.33,3.17,3.21,2.66,.12,0xf3e6cd)
  box(20.04,1.33,5.575,.12,2.66,4.93,0xf3e6cd)
  box(16.71,.13,5.575,.12,.26,4.69,0xf3e6cd)
  for(const [x,w] of [[17.294,1.045],[19.45,1.06]])box(x,.13,7.98,w,.26,.12,0xf3e6cd)
  box(18.364,.002,7.904,1.096,.004,.032,aluminium)
 }
 function cabinet(x,z,angle,span,opening,sets,count){
  local.makeRotationY(angle).setPosition(x,0,z)
  const mid=span/2
  box(mid,.046,.43,span-.045,.092,.79,seal)
  box(mid,1.02,.014,span,1.89,.028,0xd7e3e2)
  for(const s of [.016,span-.016])box(s,1.021,.45,.032,1.908,.9,light)
  for(const y of [.093,height-.026])box(mid,y,.45,span,.052,.9,light)
  for(const y of [.551,1.016,1.481]){
   box(mid,y,.399,span-.06,.022,.742,white)
   box(mid,y-.008,.774,span-.06,.036,.012,aluminium)
  }
  for(let i=0;i<sets;i++){
   const length=opening/sets,left=i*length+.026,width=length-.052
   for(const a of [left-.012,left+width+.012])box(a,1.045,.45,.024,1.852,.9,aluminium)
   // Separate tracks and overlapping frames make the stationary leaves legible.
   for(const y of [.132,1.959]){
    box(left+width/2,y,.834,width,.028,.13,aluminium)
    for(let k=0;k<count;k++)box(left+width/2,y+(y<1?.017:-.017),.802+k*.036,width,.012,.012,seal)
   }
   const step=width/count
   for(let j=0;j<count;j++){
    const u=left+(j+.5)*step,w=step+.016,v=.802+.036*(count===2?j:[0,2,1][j])
    box(u,1.044,v,w-.043,1.718,.008,0x6fc5d8,glass)
    for(const sign of [-1,1]){
     box(u+sign*(w/2-.015),1.044,v,.03,1.792,.031,light)
     box(u+sign*(w/2-.032),1.044,v,.005,1.737,.013,seal)
     box(u,1.044+sign*.878,v,w-.05,.036,.03,light)
    }
    const pull=u+(j===0?-1:1)*(w*.5-.064)
    box(pull,1.017,v+.013,.033,.222,.014,seal)
    box(pull,1.017,v+.021,.016,.181,.004,aluminium)
    for(const shift of [0,.062])box(u-.073+shift,1.52,v+.006,.016,.36,.001,white,glints,-.5)
   }
  }
 }
 cabinet(back[0],back[1],0,back[2]-back[0],right[0]-back[0]-.012,2,2)
 cabinet(right[2],right[1],-Math.PI/2,right[3]-right[1],right[3]-right[1],1,3)
 for(const [batch,name,opacity] of [[frame,'frames',1],[glass,'glass',.27],[glints,'glints',.45]]){
  const g=mergeGeometries(batch)
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.36,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  m.name='cabinet-'+name;m.receiveShadow=true;m.castShadow=opacity===1
  m.renderOrder=opacity===1?0:name==='glass'?1:2
  root.add(m)
 }
 root.position.y=floor
 return root
}
module.exports={build,obstacles,depth,height}
