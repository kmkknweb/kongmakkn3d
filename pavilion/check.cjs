const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const {views,groups}=require('../views.json')
const T=require('three')
async function verify(){
 global.self=global
 global.createImageBitmap=async blob=>{
  let {width,height}=await sharp(Buffer.from(await blob.arrayBuffer())).metadata()
  assert.equal(width,2048);assert([1024,2048].includes(height))
  return {width,height}
 }
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 let b=fs.readFileSync('dist/pavilion.glb')
 let {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 let layers=new Set(),total=0
 scene.traverse(m=>{
  if(!m.isMesh)return
  let a=m.geometry.attributes
  layers.add(m.userData.part)
  assert.equal(a.position.count,a.color.count)
  if(a.uv){assert(m.material.map);assert.equal(a.position.count,a.uv.count)}
  assert.equal(a.position.count,a.normal.count)
  for(let j of m.geometry.index.array)assert(j<a.position.count)
  total+=m.geometry.index.count/3
  for(let el of Object.values(a))assert(el.array.every(Number.isFinite))
 })
 for(let p of ['mast','base','columns','roof','beams','ceiling','court','offerings'])assert(layers.has(p))
 for(let mask=0;mask<8;mask++){
  let active=scene.children.filter(m=>{let f=({roof:4,beams:1,ceiling:2})[m.userData.part];return !f||mask&f})
  for(let p of ['court','mast','columns','offerings'])assert(active.some(m=>m.userData.part===p))
 }
 // The two rake panels must not share a plate, including a mirrored plate.
 const roof=scene.getObjectByName('roof_art').geometry.attributes
 const panels=[-1,1].map(side=>{
  const uv=new T.Box2()
  for(let i=0;i<roof.position.count;i++){
   if(Math.abs(roof.position.getX(i)-side*2.438)<.0001){
    uv.expandByPoint(new T.Vector2().fromBufferAttribute(roof.uv,i))
   }
  }
  assert(!uv.isEmpty())
  const camera=views.find(v=>v.key===(side<0?'gable-left':'gable-right'))
  assert(camera.cam[0]*side>0&&camera.mask&4)
  return uv
 })
 assert(!panels[0].intersectsBox(panels[1]))
 // Both inscriptions must face the shrine, in the order seen from the hall.
 const lamps=scene.getObjectByName('beams_lantern')
 assert.equal(lamps.userData.part,'beams')
 assert.equal(lamps.material.map.image.height,1024)
 const {position,uv,normal}=lamps.geometry.attributes
 for(let s of [-1,1]){
  let center=false
  for(let j=0;j<position.count;j++){
   if(Math.abs(position.getX(j)-s*1.5)>.001||position.getZ(j)>-2.54)continue
   assert(normal.getZ(j)<0)
   assert(Math.abs(uv.getX(j)-(s>0?.25:.75))<.001)
   if(Math.abs(uv.getY(j)-.5)<.001)center=true
  }
  assert(center)
 }
 const corners=scene.children.filter(m=>m.userData.corner)
 assert.equal(corners.length,4)
 assert.equal(new Set(corners.map(m=>m.geometry)).size,1)
 for(const s of [-1,1])for(const t of [-1,1]){
  const m=corners.find(o=>o.scale.x===s&&o.scale.z===t)
  assert(m&&m.userData.part==='roof')
  const view=views.find(v=>v.key===m.userData.corner)
  assert(view&&view.mask&4)
  const bb=new T.Box3().setFromObject(m),mid=bb.getCenter(new T.Vector3())
  assert(mid.x*s>2&&mid.z*t>2)
  assert(Math.abs(view.cam[7]-14.5-mid.x)<.1&&Math.abs(view.cam[3]-46.096-mid.z)<.1)
  assert(view.cam[2]*t>0)
  assert(bb.min.y<3.57&&bb.max.y>4.42)
 }
 const bounds=new T.Box3().setFromObject(scene)
 assert.equal(bounds.min.x,-14.5);assert.equal(bounds.max.x,14.5)
 assert.equal(bounds.min.z,-16);assert.equal(bounds.max.z,8)
 const html=fs.readFileSync('dist/index.html','utf8')
 for(let id of ['exterior','interior','pavilion','beams','ceiling','roof','plus','minus','turnLeft','turnRight','reset','details'])assert(html.includes('id="'+id+'"'))
 const set=new Set(views.map(v=>v.key));assert.equal(set.size,views.length)
 for(let i of Object.values(groups).flat())assert(views[i])
 for(let {cam,photo,key} of views){
  assert(cam.length===8&&cam.every(Number.isFinite))
  if(!fs.existsSync('dist/'+photo))throw Error('Missing '+key+' '+photo)
  for(let [w,h] of [[320,345],[390,590],[768,800],[1360,638]]){
   let z=Math.max(1.5,Math.min((w-12)/cam[5],(h-12)/cam[6]))
   if(views.findIndex(v=>v.key===key)>=108)assert(cam[5]*z<w&&cam[6]*z<h)
  }
 }
 for(let n of [0,1,2,3,7])assert(fs.existsSync('dist/exterior-'+n+'-54.webp'))
 console.log({layers,total,bounds,views:views.length})
}
verify()
