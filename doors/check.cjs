const assert=require('node:assert/strict'),fs=require('fs'),T=require('three'),sharp=require('sharp')
const {ceremonyDoors,fitAnnex,isSlider,catalog,keys,defaults,glazed,swing,pose,trimEast,washMotion,goldMotion}=require('./model.cjs')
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
  fitAnnex(leaf,parser.associations.get(leaf)?.nodes)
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
 const hall=ceremonyDoors((await load('ceremony')).scene)
 const perimeter=require('../grounds/gates.cjs').build()
 const all=[...moving(perimeter),...moving(hall),...moving(room),...moving(wc),...moving(scene),...moving(gold)]
 const ids=new Set(all.map(m=>m.userData.motion.id))
 assert.deepEqual([...ids].sort(),Object.keys(defaults).sort())
 assert.equal(catalog.flatMap(c=>c[1]).flatMap(keys).length,ids.size)
 for(const m of all){
  pose(m,0);m.updateMatrix()
  const original=m.matrix.clone()
  pose(m,1);m.updateMatrix();assert(!m.matrix.equals(original))
  pose(m,0);m.updateMatrix();assert(m.matrix.equals(original))
 }
 // Establish the indoor normal independently of the hinge sign and parent yaw.
 for(const m of all){
  const {id,delta}=m.userData.motion
  assert.equal(isSlider(id),delta===0)
  if(isSlider(id))continue
  const axis=/^(gold|room17|W|jade|annex)/.test(id)?'x':'z'
  const sign=/^(gold|room17)/.test(id)?1:-1
  function center(t){
   pose(m,t);m.updateWorldMatrix(true,true)
   return new T.Box3().setFromObject(m,true).getCenter(new T.Vector3())[axis]
  }
  const origin=center(0)
  for(const direction of [-1,1])assert((center(direction)-origin)*sign*direction>.2,id)
 }
 for(const m of moving(room)){
  if(m.userData.motion.roller||m.userData.motion.id.startsWith('jade'))continue
  assert(m.getObjectByName('glass').material.transparent)
  assert(m.getObjectByName('grip')&&m.getObjectByName('chrome'))
 }
 const obstructions=racks.map(r=>{
  const size=Math.abs(Math.sin(r.yaw))>.5?[.6,1.68,1.91]:[1.91,1.68,.6]
  return new T.Box3().setFromCenterAndSize(new T.Vector3(r.x,1.4,r.z),new T.Vector3(...size))
 })
 obstructions.push(new T.Box3(new T.Vector3(5.42,.55,6.135),new T.Vector3(8.16,1.26,7.35)))
 const service=all.find(a=>a.userData.motion.id==='service.0')
 const access=all.find(a=>a.userData.motion.id==='access.0')
 for(const key of ['service','small','gold','jade']){
  assert.deepEqual([...ids].filter(k=>k.startsWith(key+'.')),[key+'.0'])
 }
 const rack=room.getObjectByName('utilityRack')
 const rackBox=new T.Box3().setFromObject(rack,true)
 assert(rackBox.min.x>20.116&&rackBox.max.x<22.65)
 assert(rackBox.min.z>4.3&&rackBox.max.z<4.96)
 assert.equal(rack.getObjectByName('white').material.color.getHex(),0xf5f7f4)
 assert.equal(rack.getObjectByName('blue').material.color.getHex(),0x1453ab)
 const bound=service.getObjectByName('glass')
 assert(bound&&service.children.filter(m=>m.name==='glass').length===1)
 for(let k=-90;k<=90;k++){
  const t=k/90
  for(const m of all)pose(m,t)
  room.updateMatrixWorld(true)
  const leafBox=new T.Box3().setFromObject(service,true)
  assert(leafBox.max.x<22.988&&leafBox.max.z<4.96&&leafBox.min.z>3.234)
  assert(!leafBox.intersectsBox(rackBox))
  if(Math.abs(k)===90)assert(leafBox.max.z<4.106)
  // Bound the indexed leaf only, excluding unused vertices from the parent mesh.
  access.updateWorldMatrix(true,false)
  const b=new T.Box3(),v=new T.Vector3()
  for(const j of access.geometry.index.array)b.expandByPoint(v.fromBufferAttribute(access.geometry.attributes.position,j).applyMatrix4(access.matrixWorld))
  assert(b.max.x<22.988&&b.min.z>5.12&&b.max.z<7.92)
  if(Math.abs(k)===90)assert(b.max.z<6.46)
  for(const m of all.filter(a=>/^m1/.test(a.userData.motion.id))){
   const box=new T.Box3().setFromObject(m,true)
   assert(m.parent.name==='m14'?box.max.x<4.92:box.min.x>24.08)
  }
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
 for(const [id,distance] of [['m14',1.245],['m16',1.245],['access',1.243],['service',.84]]){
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
 for(const n of [0,1,2,3])assert(ray(rack,21.35,.561+.234+.409*n,3.55,0,1,1.25,m=>m.name==='blue').length)
 for(const val of [-1,0,1]){
  open(val)
  // Public entrances must stay clear even with every cubicle door closed.
  for(const y of [.64,1.38,2.46])for(const t of [-.44,0,.44]){
   for(const area of [room,wc]){
    assert.equal(ray(area,23.8+t,y,3.7,0,-1,1.22).length,0,'men entrance')
    assert.equal(ray(area,24.1,y,7.1+t,1,0,1.08).length,0,'women entrance')
   }
  }
  for(const z of [-.21,-4.704])assert(ray(room,30,1.5,z,-1,0,1.2).length)
  assert.equal(!!ray(room,30,1.5,-2.4,-1,0,1.2).length,!val)
  for(const x of [3.8,8.8,9.8,13.22,14.1,17.99,18.3665,18.68])assert.equal(!!ray(room,x,1.5,9,0,-1,2).length,!val)
  for(const [x,z] of [[5,19.4],[5,20.67],[24,17.2],[24,18.6],[24,27.4],[23,4.516]])assert.equal(!!ray(room,x+1,1.53,z,-1,0,2).length,!val)
  for(const z of [4.18,4.48,4.84]){
   assert.equal(ray(wc,23.71,1.5,z,-1,0,1.15).length,0)
   assert.equal(!!ray(room,23.71,1.5,z,-1,0,1.15).length,!val)
  }
  assert.equal(!!ray(wc,23.71,1.4,7.08,-1,0,1.3).length,!val)
  for(let i=0;i<6;i++)assert.equal(!!ray(wc,17.327+i*1.02,1.63,1.98,0,-1,.7).length,i>0||!val)
  for(let i=0;i<7;i++)assert.equal(!!ray(wc,26.905,1.63,.571+i*.91,-1,0,.9).length,i>0||!val)
  // Sample the continuous horizontal rails. A ray between the uprights
  // at eye level can go through the closed grille by design.
  for(const z of [8.76,9.231,9.74]){
   assert.equal(!!ray(gold,-.1,1.676,z,1,0,1.2,o=>o.userData.part==='goldLeaf').length,!val)
   assert.equal(!!ray(room,29,1.5,z,-1,0,1.5).length,!val)
  }
 }
 for(const m of wc.children)if(m.isMesh)visible('wc-accessible',m.userData)
 for(const v of views.filter(v=>v.key.startsWith('door-'))){
  const m=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(m.width/m.height-v.cam[5]/v.cam[6])<.005)
 }
 // Empty previews have no blue uprights (stores) or blue decking (utility room).
 for(const key of ['door-s1','door-s2','restrooms']){
  const {photo}=views.find(v=>v.key===key)
  const pixels=await sharp('dist/'+photo).resize(200).ensureAlpha().raw().toBuffer()
  let blue=0
  for(let i=0;i<pixels.length;i+=4){
   const b=pixels[i+2]
   if(pixels[i+3]>220&&b-pixels[i]>50&&b-pixels[i+1]>15)blue++
  }
  assert(blue>70,key+' preview missing shelving')
 }
 console.log(ids.size,'independent leaves, reversible poses, 181 bidirectional sweeps, inside slider clearances, open and closed ray checks')
}
main()
