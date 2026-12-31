const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const {gunzipSync}=require('three/addons/libs/fflate.module.js')
global.self=global
global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
async function check(){
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 let size=0
 for(const file of fs.readdirSync('dist').filter(f=>f.endsWith('.glb'))){
  const src=fs.readFileSync('dist/'+file)
  const gltf=JSON.parse(src.toString('utf8',20,20+src.readUInt32LE(12)))
  const name=file.slice(0,-4)
  const bin=fs.readFileSync('dist/'+name+'-lite.bin')
  size+=bin.length
  const bytes=gunzipSync(bin)
  assert.equal(bytes.length,bytes.buffer.byteLength)
  const {scene,parser}=await new GLTFLoader().parseAsync(bytes.buffer,'./')
  assert.equal(parser.json.nodes.length,gltf.nodes.length)
  assert((parser.json.images||[]).every(i=>!i.uri))
  for(const m of scene.children){
   if(!m.isMesh)continue
   const {position:p}=m.geometry.attributes
   assert(p.array.every(Number.isFinite),name)
   assert(m.geometry.index.array.every(j=>j<p.count),name)
   const id=parser.associations.get(m).nodes
   assert.deepEqual(m.userData.part,gltf.nodes[id].extras?.part)
   if(name==='shrine'&&id===354)require('./doors/model.cjs').trimEast(m)
  }
  if(name==='washrooms')require('./doors/model.cjs').washMotion(scene)
  if(name==='gate09')require('./doors/model.cjs').goldMotion(scene)
 }
 console.log(size,'compressed bytes, all lite scenes parsed, motion parts valid')
}
check()
