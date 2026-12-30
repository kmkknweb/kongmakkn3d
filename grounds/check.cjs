const fs=require('node:fs'),assert=require('node:assert/strict')
const sharp=require('sharp'),T=require('three')
const {fence,back,rear}=require('../west/roof.cjs')
const {views}=require('../views.json')
async function check(){
 const hall=fs.readFileSync('dist/shrine.glb')
 const g=JSON.parse(hall.toString('utf8',20,20+hall.readUInt32LE(12)))
 const material=i=>g.meshes[g.nodes[i].mesh].primitives[0].material
 assert.equal(material(1),material(0))
 assert.notEqual(material(0),material(5))
 for(let i=20;i<=65;i++)if(i<=25||i>=37)assert.equal(material(i),material(5))
 global.self=global
 global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=fs.readFileSync('dist/grounds.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 scene.updateMatrixWorld(true)
 for(const mesh of scene.children){
  const p=mesh.geometry.attributes.position
  if(mesh.geometry.attributes.uv)assert(mesh.material.map)
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   assert(x>=fence(z)-.00001&&x<=29&&z>=back(x)-.00001&&z<=54.09601)
   if(mesh.userData.part==='court-extension')assert(z>=30.09599&&x<=0)
   else assert(z<=30.09601)
  }
 }
 const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0)).intersectObjects(scene.children)
 let count=0
 for(let z=back(29)+.01;z<54.096;z+=.19){
  const end=z<30.096?29:0
  assert(!ray(fence(z)-.01,z).length)
  if(z>rear)assert(ray(fence(z)+.01,z).length)
  for(let x=fence(z)+.045;x<end;x+=.31){
   if(z<back(x))continue
   const hit=ray(x,z)[0]
   assert(hit&&hit.point.y>-.0021,'Gap at '+x+', '+z)
   count++
  }
 }
 for(const {photo,cam} of views.filter(v=>v.photo.endsWith('-577.webp'))){
  const im=sharp('dist/'+photo)
  const {width,height}=await im.metadata()
  assert(Math.abs(width/height-cam[5]/cam[6])<.005)
  const alpha=await im.resize(80).ensureAlpha().extractChannel(3).raw().toBuffer()
  assert(alpha.some(a=>a>200),photo)
 }
 console.log(count,'floor samples covered, rear materials match, images present')
}
check()
