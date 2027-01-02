const fs=require('fs'),assert=require('node:assert/strict'),T=require('three'),sharp=require('sharp')
const {views,groups}=require('../views.json')
const {visible,replaced,active}=require('./scene.cjs')
async function test(){
 global.self=global
 global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const load=async name=>{
  const b=fs.readFileSync('dist/'+name+'.glb')
  const manager=new T.LoadingManager()
  manager.setURLModifier(url=>{
   if(url.startsWith('blob:'))return url
   const mime=url.endsWith('png')?'image/png':'image/jpeg'
   return URL.createObjectURL(new Blob([fs.readFileSync('dist/'+url)],{type:mime}))
  })
  return new GLTFLoader(manager).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 }
 const {scene}=await load('washrooms')
 scene.updateMatrixWorld(true)
 const objects=scene.children.filter(m=>visible('building',m.userData))
 for(const item of objects){
  const a=item.geometry.attributes
  for(const attr of Object.values(a))assert(attr.array.every(Number.isFinite))
  assert(item.geometry.index.array.every(j=>j<a.position.count))
  if(a.uv)assert(item.material.map)
 }
 for(const [name,x,z,X,Z,counts] of [
  ['wc-men',16.777,.08,24.526,3.074,[5,4,3,1,6]],
  ['wc-women',24.686,.08,28.92,7.92,[4,0,4,1,7]],
  ['wc-accessible',20.116,5.12,22.988,7.92,[1,1,1,0,0]]
 ]){
  const room=objects.filter(m=>m.userData.part===name)
  assert.deepEqual(['wc','urinal',name==='wc-accessible'?'basin':'inset','shower','leaf'].map(d=>room.filter(m=>m.userData.detail===d).length),counts)
  const fixtures=room.filter(m=>['wc','squat','shower'].includes(m.userData.detail))
  const axis=name==='wc-women'?'z':'x'
  assert.deepEqual(fixtures.sort((a,b)=>a.position[axis]-b.position[axis]).map(m=>m.userData.detail),
   name==='wc-women'?['shower','squat','squat','wc','wc','wc','wc']:name==='wc-men'?['shower','wc','wc','wc','wc','wc']:['wc'])
  assert.equal(room.filter(m=>m.userData.detail==='leaf-sign-upper').length,counts[3])
  if(name==='wc-accessible')assert.equal(room.filter(m=>m.userData.detail==='lowered').length,2)
  assert(scene.children.some(m=>m.userData.detail===name+'-ceiling'&&visible(name+'-aisle',m.userData)))
  for(const m of room){
   const {min:a,max:b}=new T.Box3().setFromObject(m)
   const eps=/-liner$|-upper$/.test(m.userData.detail) ? .003 : .001 // skirting keyed into plaster
   assert(a.x>=x-eps&&a.z>=z-eps&&b.x<=X+eps&&b.z<=Z+eps,JSON.stringify([m.name,a,b]))
   assert(visible('restrooms',m.userData))
  }
  const cut=scene.children.filter(m=>visible(name,m.userData))
  assert(cut.every(m=>m.userData.part===name&&!m.userData.detail.endsWith('-upper')))
 }
 const hall=await load('shrine')
 const removed=hall.scene.children.filter(c=>replaced(hall.parser.associations.get(c)?.nodes))
 assert.equal(removed.length,6)
 const obstacles=objects.concat(hall.scene.children.filter(m=>!removed.includes(m)&&m.isMesh))
 const free=(x,z,dx,dz,distance)=>{
  for(const y of [.61,1.35,2.49]){
   const hit=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz),0,distance).intersectObjects(obstacles,false)
   assert(!hit.length,JSON.stringify([x,y,z,hit[0]?.object.name,hit[0]?.point]))
  }
 }
 for(let t=-.44;t<=.45;t+=.08){
  free(23.8+t,8.5,0,-1,6.4)
  // Accessible entrance now closed by default, verify the corridor up to it.
  free(23.8,7.1+t,-1,0,.70)
  free(23.8,7.1+t,1,0,3.63)
 }
 free(23.8,2,-1,0,6.8)
 free(27.18,7.01,0,-1,6.65)
 for(const v of views.filter(v=>active(v.key))){
  assert(groups['ห้องน้ำด้านหลังอาคาร'].includes(views.indexOf(v)))
  const m=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(m.width/m.height-v.cam[5]/v.cam[6])<.005)
 }
 console.log('Verified 3 room envelopes, 10 seated & 2 squat WCs, 5 urinals, 8 basins, 2 showers, 13 stalls, 3 entrances, passage, layer and camera presets.')
}
test()
