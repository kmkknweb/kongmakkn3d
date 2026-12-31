const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const {views,groups}=require('../views.json')
const {placement,visible,shared}=require('./scene.cjs')
const T=require('three')
async function verify(){
 global.self=global
 global.createImageBitmap=async blob=>{
  const {width,height}=await sharp(Buffer.from(await blob.arrayBuffer())).metadata()
  assert.equal(width,4096);assert.equal(height,4096)
  return {width,height}
 }
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=fs.readFileSync('dist/ceremony.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const parts=new Set()
 let triangles=0
 scene.traverse(m=>{
  if(!m.isMesh)return
  const a=m.geometry.attributes
  parts.add(m.userData.part)
  for(const attribute of Object.values(a)){
   assert.equal(attribute.count,a.position.count)
   assert(attribute.array.every(Number.isFinite))
  }
  if(a.uv)assert(m.material.map)
  for(const j of m.geometry.index.array)assert(j<a.position.count)
  triangles+=m.geometry.index.count/3
 })
 for(const name of ['base','store','posts','west','east','back','ceiling','beams','roof'])assert(parts.has(name))
 const {height,depth,setback}=require('../doors/shutter.cjs')
 assert.equal(height,2);assert.equal(setback,.20)
 for(const [name,u] of [['storeWide',0],['storeNarrow',1]]){
  const m=scene.getObjectByName(name)
  const p=m.geometry.attributes.position
  const z=[]
  for(let i=0;i<p.count;i++)if(p.getY(i)<=2)z.push(p.getZ(i))
  assert(Math.abs(Math.min(...z)-(-6.32-depth(u)+.2))<.0001)
  assert(Math.abs(Math.max(...z)-(-6.32-.2))<.0001)
 }
 assert(scene.getObjectByName('bouquet').geometry.index.count>3000)
 assert(!scene.getObjectByName('ceiling'),'no lighting tracks')
 const texture=await sharp('dist/ceremony-art-590.webp').metadata()
 assert.equal(texture.width,4096);assert.equal(texture.height,4096)
 const ids=groups['อาคารอเนกประสงค์ · ปะรำพิธี']
 assert.equal(new Set(ids).size,27)
 scene.updateMatrixWorld(true)
 const castings=scene.children.filter(m=>m.userData.detail==='qilin')
 assert.equal(castings.length,4)
 for(const left of castings.filter(m=>m.userData.part==='west')){
  const right=castings.find(m=>m.userData.part==='east'&&m.geometry===left.geometry)
  assert(right&&right.material===left.material)
  assert.equal(left.scale.x,1)
  assert.equal(right.scale.x,-1)
 }
 // A through opening has to be clear even when both faces are rendered.
 for(const [wall,side] of [['west',-1],['east',1]])for(const sign of [-1,1]){
  const inside=sign===-side
  const key='ceremony-qilin'+(side>0?'-right':'')+(inside?'':'-side')
  const shot=views.find(v=>v.key===key)
  assert(ids.includes(views.indexOf(shot))&&shot.cam[7]===7.37*side&&Math.sign(shot.cam[0])===sign)
  assert.deepEqual([...parts].filter(p=>visible(key,p)),[wall])
  const pierce=(x,y)=>{
   const start=new T.Vector3(side*7.37+sign*2,1.91+(396-y)*1.034/365,-3+(377-x)*1.034/365)
   return new T.Raycaster(start,new T.Vector3(-sign,0,0),0,3).intersectObjects(scene.children.filter(m=>m.userData.part===wall))
  }
  for(const q of [[389,231],[290,546],[552,511],[177,376]])assert(!pierce(...q).length)
  for(const q of [[378,409],[267,246],[410,534],[384,156],[387,662]]){
   const hits=pierce(...q)
   assert(hits.length>=2&&hits.at(-1).distance-hits[0].distance>.014)
  }
 }
 for(const sign of [-1,1]){
  const key=sign>0?'ceremony-carp-right':'ceremony-carp-left'
  const view=views.find(v=>v.key===key)
  assert(view.cam[7]*sign>4.9&&view.mask&4)
  const probe=new T.Raycaster(new T.Vector3(view.cam[7]+sign*.29,5.991,0),new T.Vector3(0,0,-1))
  const hits=probe.intersectObjects(scene.children.filter(m=>m.userData.part==='roof'))
  assert(hits.length>=2&&hits.at(-1).distance-hits[0].distance>.22)
 }
 for(const id of ids){
  const v=views[id]
  assert(v.key.startsWith('ceremony')&&!shared(v.key))
  const meta=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(meta.width/meta.height-v.cam[5]/v.cam[6])<.005)
  const active=[...parts].filter(p=>visible(v.key,p))
  assert(active.length)
  if(v.key.startsWith('ceremony-wall'))assert.deepEqual(active,['back'])
  if(v.key==='ceremony-ceiling')assert(active.includes('ceiling')&&!(v.mask&4))
 }
 for(let key of ['site','street','exterior','court'])assert(shared(key))
 const apron=new T.Box3().setFromObject(scene.getObjectByName('base'))
 apron.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI/2).setPosition(...placement))
 assert(Math.abs(apron.max.x)<.001)
 assert(Math.abs(apron.min.z-32.22)<.001&&Math.abs(apron.max.z-47.22)<.001)
 const html=fs.readFileSync('dist/index.html','utf8')
 assert(html.includes('id="ceremony"'))
 console.log({triangles,apron,parts,views:ids.length})
}
verify()
