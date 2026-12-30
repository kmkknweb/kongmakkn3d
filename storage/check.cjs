const fs=require('node:fs'),assert=require('node:assert/strict')
const sharp=require('sharp'),T=require('three')
const {openPack}=require('./unlock.cjs')
const {visible,camera,room,active}=require('./scene.cjs')
const {views}=require('../views.json')
const {rooms}=require('./layout.cjs')
async function run(){
 const bytes=fs.readFileSync('dist/stock-580.bin')
 const pass=fs.readFileSync(process.env.STORE_KEY_FILE,'utf8').trim()
 for(const file of ['index.html','viewer.js','stock-580.bin'])assert(!fs.readFileSync('dist/'+file).includes(pass))
 assert(!fs.existsSync('dist/storage.glb'))
 await assert.rejects(openPack('not-the-code',bytes),{name:'OperationError'})
 const {data,racks}=await openPack(pass,bytes)
 assert.equal(new Set(racks.map(r=>r.id)).size,22)
 for(const [name,b] of Object.entries(data))if(name!=='model'){
  const m=await sharp(Buffer.from(b)).metadata()
  assert(m.width>400&&m.height>400)
 }
 global.self=global
 global.createImageBitmap=async b=>sharp(Buffer.from(await b.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const {scene}=await new GLTFLoader().parseAsync(data.model,'')
 scene.updateMatrixWorld(true)
 const all=scene.children,slots=new Set(),boxes=[]
 for(const m of all){
  const a=m.geometry.attributes
  assert(m.geometry.index.array.every(i=>i<a.position.count))
  if(a.uv)assert(m.material.map)
  assert(a.position.array.every(Number.isFinite))
 }
 for(const [id,roomInfo] of Object.entries(rooms)){
  const codes=racks.filter(r=>r.id.startsWith(id)).map(r=>r.id.slice(3)).sort()
  assert.equal(codes.join(' '),id==='S1'?'A1 A2 A3 B1 B2 B3 C1 C2 C3 D1 D2 D3':'A1 A2 B1 B2 C1 C2 D1 D2 E1 E2')
  const {left,right,door:[a,b]}=roomInfo
  for(const r of racks.filter(r=>r.id.startsWith(id))){
   const subset=all.filter(m=>visible(m.userData,id,r.id))
   const bounds=new T.Box3()
   for(const item of subset)bounds.expandByObject(item)
   assert(bounds.min.x>left&&bounds.max.x<right&&bounds.min.z>.08&&bounds.max.z<7.92)
   for(const other of boxes)assert(!bounds.intersectsBox(other),r.id)
   boxes.push(bounds)
   const width=(b-a)/(id==='S1'?1:2)
   assert(bounds.max.z<7.91-width||bounds.max.x<a)
   const target=new T.Vector3(r.x,.561,r.z)
   const normal=new T.Vector3(Math.sin(r.yaw),0,Math.cos(r.yaw))
   const side=new T.Vector3(Math.cos(r.yaw),0,-Math.sin(r.yaw))
   for(let c=1;c<=4;c++)for(let l=1;l<=4;l++){
    const start=target.clone().addScaledVector(normal,1).addScaledVector(side,(c-2.5)*.45)
    start.y+=.234+(l-1)*.409
    const hit=new T.Raycaster(start,normal.clone().negate()).intersectObjects(subset)[0]
    assert(hit?.object.material.map&&hit.uv,r.id+' '+c+l)
    slots.add(r.id+'-'+c+l)
   }
  }
 }
 assert.equal(slots.size,352)
 for(const pallet of all.filter(m=>m.userData.detail==='pallet')){
  const box=new T.Box3().setFromObject(pallet)
  assert(box.max.x<rooms.S2.door[0]&&!boxes.some(b=>b.intersectsBox(box)))
 }
 const shots=views.filter(v=>active(v.key))
 assert.equal(shots.length,3)
 for(const v of shots){
  for(const m of ['angle','plan'])assert(camera(v.key,m,null,v.cam).every(Number.isFinite))
  const parts=all.filter(m=>visible(m.userData,room(v.key),null)&&m.userData.detail==='frame'&&!m.material.map)
  assert.equal(parts.length,v.key==='stores'?22:v.key==='store1'?12:10)
 }
 console.log('22 racks, 352 distinct pick locations, correct labels, clear door swings, 3 pallets, 5 stills, private model loaded')
}
run()
