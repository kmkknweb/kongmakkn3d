const assert=require('node:assert/strict'),fs=require('fs'),T=require('three'),sharp=require('sharp')
const {catalog,keys,defaults,glazed,swing,pose,trimEast,washMotion,goldMotion}=require('./model.cjs')
const {views}=require('../views.json')
const {racks}=require('../storage/layout.cjs')
const {visible}=require('../washrooms/scene.cjs')
const moving=scene=>{const list=[];scene.traverse(m=>{if(m.userData.motion)list.push(m)});return list}
async function main(){
 global.self=global
 global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const load=async name=>{
  const b=fs.readFileSync('dist/'+name+'.glb')
  const mgr=new T.LoadingManager()
  mgr.setURLModifier(url=>url.startsWith('blob:')?url:URL.createObjectURL(new Blob([fs.readFileSync('dist/'+url)],{type:url.endsWith('.png')?'image/png':'image/jpeg'})))
  return new GLTFLoader(mgr).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 }
 const room=glazed(),wc=washMotion((await load('washrooms')).scene),gold=goldMotion((await load('gate09')).scene)
 const {scene,parser}=await load('shrine')
 for(const leaf of scene.children){
  const d=leaf.userData
  if(d.gate){
   const [x,z]=d.pivot
   leaf.geometry=leaf.geometry.clone().translate(-x,0,-z)
   swing(leaf,'g'+d.gate+'.'+(d.swing===1?0:1),x,z,0,d.swing*Math.PI/2)
  }
  if(parser.associations.get(leaf)?.nodes===354){
   const before=leaf.geometry.index.count
   trimEast(leaf)
   assert.equal(before-leaf.geometry.index.count,16*36)
  }
 }
 const all=[...moving(room),...moving(wc),...moving(scene),...moving(gold)]
 const ids=new Set(all.map(m=>m.userData.motion.id))
 assert.deepEqual([...ids].sort(),Object.keys(defaults).sort())
 assert.equal(catalog.flatMap(c=>c[1]).flatMap(keys).length,ids.size)
 for(const m of all){
  pose(m,0);m.updateMatrix()
  const original=m.matrix.clone()
  pose(m,1);m.updateMatrix();assert(!m.matrix.equals(original))
  pose(m,0);m.updateMatrix();assert(m.matrix.equals(original))
 }
 for(const m of moving(room)){
  if(m.userData.motion.id.startsWith('jade'))continue
  assert(m.getObjectByName('glass').material.transparent)
  assert(m.getObjectByName('grip')&&m.getObjectByName('chrome'))
 }
 const obstructions=racks.map(r=>{
  const size=Math.abs(Math.sin(r.yaw))>.5?[.6,1.68,1.91]:[1.91,1.68,.6]
  return new T.Box3().setFromCenterAndSize(new T.Vector3(r.x,1.4,r.z),new T.Vector3(...size))
 })
 obstructions.push(new T.Box3(new T.Vector3(5.42,.55,6.135),new T.Vector3(8.16,1.26,7.35)))
 for(let k=0;k<=90;k++){
  const t=k/90
  for(const m of all)pose(m,t)
  room.updateMatrixWorld(true)
  for(const m of moving(room).filter(o=>/^s[12]/.test(o.userData.motion.id))){
   const b=new T.Box3().setFromObject(m,true)
   assert(!obstructions.some(o=>o.intersectsBox(b)),m.userData.motion.id)
  }
 }
 function ray(root,x,y,z,dx,dz,far,filter=()=>true){
  root.updateMatrixWorld(true)
  return new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,far).intersectObject(root,true).filter(h=>filter(h.object))
 }
 const open=m=>{for(const a of all)pose(a,m)}
 for(const [id,distance] of [['m14',1.245],['m16',1.245],['access',1.243],['service',.94]]){
  const sliders=all.filter(m=>m.userData.motion.id.startsWith(id+'.'))
  const pair=id.startsWith('m')
  assert.equal(sliders.length,pair?2:1)
  for(const m of sliders){
   pose(m,0)
   const origin=m.position.clone(),angle=m.rotation.y
   pose(m,1)
   const travel=m.position.clone().sub(origin)
   assert(Math.abs(travel.length()-distance)<1e-6)
   if(pair)assert.equal(Math.sign(travel.x),m.userData.motion.id.endsWith('.0')?-1:1)
   for(const t of [.25,.5,.75,1]){
    pose(m,t)
    assert.equal(m.rotation.y,angle)
    assert(m.position.distanceTo(origin.clone().addScaledVector(travel,t))<1e-6)
   }
  }
 }
 for(const val of [0,1]){
  open(val)
  // Public entrances must stay clear even with every cubicle door closed.
  for(const y of [.64,1.38,2.46])for(const t of [-.44,0,.44]){
   for(const area of [room,wc]){
    assert.equal(ray(area,23.8+t,y,3.7,0,-1,1.22).length,0,'men entrance')
    assert.equal(ray(area,24.1,y,7.1+t,1,0,1.08).length,0,'women entrance')
   }
  }
  for(const x of [3.8,8.8,9.8,13.22,14.1,17.85,18.85])assert.equal(!!ray(room,x,1.5,9,0,-1,2).length,!val)
  for(const [x,z] of [[5,19.4],[5,20.67],[24,17.2],[24,18.6],[24,27.4],[23,4.12]])assert.equal(!!ray(room,x+1,1.53,z,-1,0,2).length,!val)
  assert.equal(!!ray(wc,23.71,1.4,7.08,-1,0,1.3).length,!val)
  for(let i=0;i<6;i++)assert.equal(!!ray(wc,17.327+i*1.02,1.63,1.98,0,-1,.7).length,!val)
  for(let i=0;i<7;i++)assert.equal(!!ray(wc,26.905,1.63,.571+i*.91,-1,0,.9).length,!val)
  assert.equal(!!ray(gold,-.1,2.068,8.876,1,0,1.2,o=>o.userData.part==='goldLeaf').length,!val)
  assert.equal(!!ray(room,29,1.5,9.231,-1,0,1.5).length,!val)
 }
 for(const m of wc.children)if(m.isMesh)visible('wc-accessible',m.userData)
 for(const v of views.filter(v=>v.key.startsWith('door-'))){
  const m=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(m.width/m.height-v.cam[5]/v.cam[6])<.005)
 }
 console.log(ids.size,'independent leaves, reversible poses, 91 storage sweep samples, open and closed ray checks')
}
main()
