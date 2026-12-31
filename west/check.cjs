const assert=require('node:assert/strict'),fs=require('fs'),T=require('three'),sharp=require('sharp')
const {fence,back,rear,front,wall,level}=require('./roof.cjs')
const {views}=require('../views.json')
const {shared}=require('../ceremony/scene.cjs')
async function check(){
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=fs.readFileSync('dist/west.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 scene.updateMatrixWorld(true)
 assert(scene.children.length&&scene.children.every(m=>m.userData.part==='roof'))
 const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,7,z),new T.Vector3(0,-1,0)).intersectObjects(scene.children)
 assert(Math.abs(fence(32.24)+8.32)<.001&&Math.abs(fence(47.2)+9.76)<.001)
 assert(Math.abs(rear-back(fence(rear)))<.001)
 for(let z=rear+.1;z<front;z+=.073){
  assert(!ray(fence(z)-.04,z).length)
  const heights=[-.105,-1,fence(z)+.06].map(x=>{
   const hits=ray(x,z)
   assert(hits.length)
   if(x>fence(z)+.3)assert(hits.at(-1).point.y>2.5)
   const y=hits[0].point.y
   assert(y>=level(x)-.001&&y<=level(x)+.028)
   return y
  })
  assert(heights[0]<4.08&&heights[0]>heights[1]&&heights[1]>heights[2])
 }
 for(const m of scene.children){
  const p=m.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   assert(Number.isFinite(x+y+z)&&z<24.664)
   if(y<2.5)assert(x<fence(z)+.3)
  }
 }
 for(const key of ['west-cover','west-eave','site','exterior','building']){
  const v=views.find(v=>v.key===key)
  assert(v.mask&4)
  if(key!=='building')assert(shared(key))
  const {width,height}=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(width/height-v.cam[5]/v.cam[6])<.005)
 }
 console.log('West cover spans',front-back(wall),'m along wall. Clear of shrine eave, walkway and Tiju.')
}
check()
