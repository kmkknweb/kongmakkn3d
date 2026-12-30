const fs=require('fs'),assert=require('node:assert/strict'),T=require('three'),sharp=require('sharp')
const {placement,turn,which,isPassage}=require('./scene.cjs')
const {views}=require('../views.json')
const {captions}=require('./paint.cjs')
async function check(){
 global.self=global
 global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const b=fs.readFileSync('dist/passage.glb')
 const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 const items=scene.children
 for(let m of items){
  const a=m.geometry.attributes
  for(let attr of Object.values(a))assert(attr.count===a.position.count&&attr.array.every(Number.isFinite))
  assert(m.geometry.index.array.every(j=>j<a.position.count))
  const s=m.userData.part[0]==='L'?-1:1
  m.position.set(...placement(s))
  m.rotation.y=turn(s)
  if(a.uv)assert(m.material.map)
 }
 scene.updateMatrixWorld(true)
 const uv=[]
 for(let s of [-1,1]){
  const id=s<0?'L':'R'
  const group=items.filter(m=>m.userData.part.startsWith(id))
  const [x,,z]=placement(s)
  const hit=(u,y)=>new T.Raycaster(new T.Vector3(x+s,y,z-s*u),new T.Vector3(-s,0,0)).intersectObjects(group)
  for(let u of [-.5,0,.5])assert.equal(hit(u,1.72).length,0)
  for(let [u,y] of [[-.696,1.56],[.696,1.56],[0,3.103]]){
   const h=hit(u,y)[0]
   assert(h.object.material.map&&h.object.userData.part===id+'door')
   for(let v of uv)assert(v.distanceTo(h.uv)>.045)
   uv.push(h.uv)
  }
  for(let j=-2.5;j<3;j++)assert.equal(hit(j*.334,3.686)[0].object.userData.part,id+'canopy')
  // Ray from below the white soffit, in the hall preset with the main roof off.
  const interior=views.find(v=>v.key==='interior')
  assert(!(interior.mask&4))
  const fixed=group.filter(m=>m.visible&&m.userData.zone!=='roof'&&!m.userData.ceiling&&!m.userData.beams)
  const underside=(u,d)=>new T.Raycaster(new T.Vector3(x+s*d,3.46,z-s*u),new T.Vector3(0,1,0)).intersectObjects(fixed)
  for(const u of [-.83,0,.83]){
   for(const d of [.01,.28,.59]){
    const [h]=underside(u,d)
    assert.equal(h?.object.userData.part,id+'canopy')
    assert(Math.abs(h.point.y-3.517)<.001)
   }
   assert(!underside(u,.66).length)
  }
  const box=new T.Box3().setFromObject(new T.Group().add(...group.map(m=>m.clone())))
  assert(box.max.y<3.93&&box.min.y>.549)
  assert.deepEqual(captions[id].map(t=>t.length),[4,11,11])
  assert.equal([...captions[id][0]].reverse().join(''),s<0?'境靖民安':'風調雨順')
 }
 const shots=views.filter(v=>isPassage(v.key))
 assert.equal(shots.length,4)
 for(let v of shots){
  const [a,b,c,z,y,w,h,x]=v.cam
  assert(a*which(v.key)>1&&a*which(v.key)<2.22&&z===19.5)
  if(v.key.endsWith("eave"))assert(b<0) // look up under the overhang
  const meta=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(meta.width/meta.height-w/h)<.005)
 }
 console.log('Verified both passages, 6 distinct inscriptions, 2 fixed 60 cm soffits, 12 tile ends and 4 camera views')
}
check()
