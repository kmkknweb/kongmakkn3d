const fs=require('fs'),assert=require('node:assert/strict'),T=require('three'),sharp=require('sharp')
const {views}=require('../views.json')
const {visible,fitReturn}=require('./scene.cjs')
async function check(){
 global.self=global
 global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const raw=fs.readFileSync('dist/gate09.glb')
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),'')
 scene.updateMatrixWorld()
 const cast=(x,y,z,i,j,k)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(i,j,k)).intersectObjects(scene.children)
 const uv=[]
 for(let z of [8.22,8.49,10.02,10.27,9.257]){
  const [hit]=cast(-1,z===9.257?3.09:1.83,z,1,0,0)
  assert(hit.uv)
  uv.push(hit.uv)
 }
 for(let s of [-1,1]){
  const [hit]=cast(.395,1.6,9.25,0,0,s).filter(h=>h.object.material.map)
  assert(Math.abs(hit.point.z-(s<0?8.094:10.406))<.001)
  uv.push(hit.uv)
 }
 for(let i=0;i<uv.length;i++)for(let j=0;j<i;j++)assert(uv[i].distanceTo(uv[j])>.05)
 for(let z of [8.8,9.25,9.8])assert(!cast(-1,1.73,z,1,0,0).length)
 const leaf=scene.getObjectByName('goldLeaf')
 assert(leaf&&new T.Box3().setFromObject(leaf).max.z<8.75)
 const b=fs.readFileSync('dist/shrine.glb'),l=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+l))
 const changed=[]
 for(let [i,n] of doc.nodes.entries()){
  if(n.extras?.zone!=='roof')continue
  const a=doc.accessors[doc.meshes[n.mesh].primitives[0].attributes.POSITION],v=doc.bufferViews[a.bufferView]
  const p=new Float32Array(b.buffer,b.byteOffset+l+28+v.byteOffset+(a.byteOffset||0),3*a.count).slice()
  if(!fitReturn(p))continue
  changed.push(i)
  for(let j=0;j<p.length;j+=3){
   assert(p[j+1]>3.41)
   if(p[j]<.55)assert(p[j+1]<3.94)
  }
 }
 assert.deepEqual(changed,[227,228,229,230])
 const shots=views.filter(v=>v.key.startsWith('gate09'))
 assert.equal(shots.length,6)
 for(const v of shots){
  assert.equal(visible(v.key,'goldLeaf'),v.key!=='gate09-bamboo')
  const m=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(m.width/m.height-v.cam[5]/v.cam[6])<.005)
 }
 console.log('Verified 7 artwork regions, clear passage, grille position, roof clearance and six views')
}
check()
