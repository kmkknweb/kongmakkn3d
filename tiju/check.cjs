const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const {views,groups}=require('../views.json')
const {placement,visible,layerFor}=require('./scene.cjs')
const T=require('three')
async function verify(){
 global.self=global
 global.createImageBitmap=async blob=>{
  const {width,height}=await sharp(Buffer.from(await blob.arrayBuffer())).metadata()
  assert.equal(width,4096);assert.equal(height,4096)
  return {width,height}
 }
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=fs.readFileSync('dist/tiju.glb')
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
 const ids=groups['ศาลาตี่จู้เอี๊ยะ · 06']
 assert.equal(new Set(ids).size,12)
 for(const name of ['base','left','right','back','altar','offerings','posts','beams','roof','ceiling','lintel'])assert(parts.has(name))
 for(const i of ids){
  const v=views[i],{width,height}=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(width/height-v.cam[5]/v.cam[6])<.005)
  assert(v.key.startsWith('tiju'))
  const active=[...parts].filter(p=>visible(v.key,p)&&((v.mask&({roof:4,ceiling:2,beams:1}[layerFor(p)]??7))||!['roof','ceiling','beams'].includes(layerFor(p))))
  assert(active.length)
  if(v.key==='tiju-inside')assert(active.includes('lintel')&&!active.includes('beams'))
  if(v.key==='tiju-plan')assert(!active.some(p=>['roof','ceiling','beams','lintel'].includes(p)))
  if(v.key==='tiju-right'||v.key==='tiju-left')assert.deepEqual(active,[v.key.slice(5)])
 }
 // Interior murals must face each other and retain distinct regions of the atlas.
 scene.updateMatrixWorld(true)
 const uv=[]
 for(const s of [-1,1]){
  const wall=scene.getObjectByName(s<0?'left_art':'right_art')
  const [hit]=new T.Raycaster(new T.Vector3(0,1.26,-.6),new T.Vector3(s,0,0)).intersectObject(wall)
  assert(hit&&hit.distance>1.14&&hit.distance<1.16)
  uv.push(hit.uv)
 }
 assert(uv[0].distanceTo(uv[1])>.11)
 const bounds=new T.Box3().setFromObject(scene).translate(new T.Vector3(...placement))
 assert(bounds.max.z<32.22&&bounds.max.x<0&&bounds.max.y<4.1)
 assert(fs.readFileSync('dist/index.html','utf8').includes('id="tiju"'))
 console.log({views:ids.length,triangles,bounds})
}
verify()
