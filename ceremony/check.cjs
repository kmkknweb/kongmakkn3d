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
 const ids=groups['อาคารอเนกประสงค์ · ปะรำพิธี']
 assert.equal(new Set(ids).size,14)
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
