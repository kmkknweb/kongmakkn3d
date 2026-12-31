const assert=require('node:assert/strict')
const fs=require('fs'),T=require('three'),sharp=require('sharp')
const {maps,register,tag,targets,density,streaming}=require('./detail.cjs')
const {views}=require('./views.json')
const size={width:390,height:590}
const {width:w,height:h}=size
const camera=new T.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,240)
global.self=global
global.createImageBitmap=async blob=>sharp(Buffer.from(await blob.arrayBuffer())).metadata()
function at(scene,key,zoom=1){
 const [dx,dy,dz,z,y,width,height,x]=views.find(v=>v.key===key).cam
 camera.position.set(x+dx,y+dy,z+dz)
 camera.lookAt(x,y,z)
 camera.zoom=Math.min((w-12)/width,(h-12)/height)*zoom
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 scene.updateMatrixWorld(true)
 const rows=targets(scene,camera,size,new T.Vector3(x,y,z),4096,key)
 console.log(key,zoom,rows.map(r=>r.asset.url).join(' '))
 return rows
}
async function main(){
 const {GLTFLoader}=await import(require.resolve('three/addons/loaders/GLTFLoader.js'))
 const scene=new T.Group(),models={}
 for(const [name,images] of Object.entries(maps)){
  for(const im of images){
   const m=await sharp('dist/'+im.url).metadata()
   assert.equal(m.width,im.width);assert.equal(m.height,im.height)
  }
  if(name==='court')continue
  const bin=require('zlib').gunzipSync(fs.readFileSync('dist/'+name+'-lite.bin'))
  const model=await new GLTFLoader().parseAsync(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length),'')
  register(name,model,false)
  const sub=models[name]=model.scene
  scene.add(sub)
  if(name==='pavilion')sub.position.set(14.5,0,46.096)
  if(name==='passage')for(const m of sub.children){
   const side=m.userData.part.startsWith('L')?-1:1
   m.position.set(...require('./passage/scene.cjs').placement(side))
   m.rotation.y=require('./passage/scene.cjs').turn(side)
  }
  if(name==='ceremony'){
   sub.rotation.y=Math.PI/2;sub.position.set(...require('./ceremony/scene.cjs').placement)
  }
  if(name==='tiju')sub.position.set(...require('./tiju/scene.cjs').placement)
 }
 assert.equal(at(scene,'exterior').length,0)
 assert.equal(at(scene,'site').length,0)
 // From the full-site opening three zoom taps reach the HD texture threshold.
 assert.equal(at(scene,'exterior',1.3).length,0)
 assert(at(scene,'exterior',1.3**3).length>0)
 assert(at(scene,'exterior',2).length>0)
 const eye=new T.PerspectiveCamera(65,w/h,.035,155)
 eye.position.set(14.5,1.6,33)
 eye.lookAt(14.5,3.5,27.7)
 eye.updateMatrixWorld()
 const near=targets(scene,eye,size)
 assert(near.some(r=>r.asset.url==='nameboard-463.jpg'||r.asset.url==='portal-465.jpg'))
 assert(!near.some(r=>r.asset.url.startsWith('detail-tiju')))
 const front=at(scene,'front')
 assert(front.some(row=>row.asset.url.startsWith('nameboard-')))
 for(const [key,url] of Object.entries({doors:'gates-',sign:'nameboard-',leftgate:'portals-',rightgate:'portals-',pueng:'deity_pueng',frontleft:'portal-',dragonwall:'walls-',gate09:'detail-gate09','passage-left':'detail-passage','passage-right':'detail-passage'})){
  const rows=at(scene,key)
  assert(rows.some(row=>row.asset.url.startsWith(url)),key)
  assert(rows.reduce((n,r)=>n+r.asset.width*r.asset.height,0)<=22e6)
 }
 for(const key of ['interior','dragon','pavilion','beams','longbeam','sidebeams'])at(scene,key)
 for(const name of ['ceremony','tiju']){
  const obj=models[name];obj.removeFromParent();obj.rotation.y=0;obj.position.set(0,0,0)
  assert.equal(at(obj,name)[0].asset.url,maps[name][0].url)
 }
 assert(density(390,844,false)>=2)
 assert(density(2560,1440,false)>=1)
 const paused=[]
 const stream=streaming(()=>{},url=>new Promise((resolve,reject)=>paused.push({url,resolve,reject})))
 const flush=()=>new Promise(r=>setImmediate(r))
 stream.update(front);assert.equal(paused.length,Math.min(2,front.length))
 const [mat,record]=front[0].materials.entries().next().value
 const base=mat.map
 assert.equal(base,record.base)
 const detailed=new T.Texture()
 paused.shift().resolve(detailed);await flush()
 assert.equal(mat.map,detailed);assert.equal(mat.map.flipY,false)
 assert.equal(mat.map.colorSpace,T.SRGBColorSpace)
 stream.update([])
 for(const req of paused)req.resolve(new T.Texture())
 await flush()
 stream.dispose()
 assert.equal(mat.map,base)
 const failure=streaming(()=>{},async()=>{throw Error('offline')})
 failure.update(front)
 await flush()
 assert.equal(mat.map,base)
 failure.dispose()
 console.log('Background requests, UVs, full-size assets and release OK')
}
main().catch(err=>{console.error(err);process.exitCode=1})
