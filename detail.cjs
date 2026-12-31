const T=require('three')
const maps=require('./detail-maps.json')
// Keep the original texture, including glTF UV conventions, for instant fallback.
const records=new WeakMap()
function tag(map,asset){
 if(!map||!asset||records.has(map))return
 records.set(map,{base:map,asset})
}
function register(name,{scene,parser},hd){
 scene.traverse(obj=>{
  const map=obj.material?.map
  if(!map)return
  map.anisotropy=8
  if(hd||!maps[name])return
  const index=parser.associations.get(map)?.textures
  tag(map,maps[name][parser.json.textures?.[index]?.source])
 })
}
function density(width,height,hd){
 // Keep the render target bounded on high-density tablets and monitors.
 const limit=Math.sqrt((hd?4200000:2800000)/Math.max(1,width*height))
 return Math.max(1,Math.min(hd?2.75:2.25,limit))
}
// Thin lettering or a door leaf can be much smaller than the surrounding
// wall in screen space. Give the named subject first choice of memory.
const preferred=[
 [/^sign$/,/^nameboard-/],
 [/^(front|doors)$/,/^(nameboard|portal-|gates-)/],
 [/^(innerleaf|outerleaf|swing|inside)$/,/^(gates-|interior-)/],
 [/^(frontleft|frontright|animal)$/,/^portal-/],
 [/^(leftgate|rightgate|paintL48|paintR48|eastL48|eastR48)$/,/^portals-/],
 [/^(ridge|pearl|birds?|roof|cap47|line49)/,/^ridge-/],
 [/^(leftposts|rightposts|lotus|fish|prawn)/,/^posts-/],
 [/^(leftcoil|rightcoil|dragon|head)$/,/^(coils-|posts-)/],
 [/^(shrines|caishen|pueng|thapthim|niche-)/,/^(deity_|altar-script-)/],
 [/^(canopy|intrados)/,/^canopy-/],
 [/^(beams|sidebeams|longbeam|ceiling)/,/^(interior-|beams-)/],
 [/^(eaves|entry48|beam|pillar48|dragon47)/,/^(eaves-|beams-)/],
 [/^passage-/,/^detail-passage-/],
 [/^gate09/,/^detail-gate09-/],
 [/^(ceremony|tiju)/,/^(ceremony-art|detail-tiju)/]
]
function targets(scene,camera,size,focus,limit=4096,key='',budget=22e6){
 const prefer=preferred.find(([view])=>view.test(key))?.[1]
 const ortho=camera.isOrthographicCamera
 if(ortho&&Math.min(size.width,size.height)/camera.zoom>53)return []
 const matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const frustum=new T.Frustum().setFromProjectionMatrix(matrix)
 const bounds=new T.Box3(),center=new T.Vector3(),projected=new T.Vector3()
 const groups=new Map()
 scene.traverseVisible(obj=>{
  const record=records.get(obj.material?.map)
  if(!record||!obj.isMesh)return
  const {asset}=record
  if(Math.max(asset.width,asset.height)>limit)return
  const g=obj.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.copy(g.boundingBox).applyMatrix4(obj.matrixWorld)
  if(!frustum.intersectsBox(bounds))return
  // A front elevation can include distant roofs behind a sign. Rank by
  // proximity to the orbit pivot, or the visitor's eye during a walk.
  const distance=bounds.distanceToPoint(ortho&&focus?focus:camera.position)
  const range=ortho?Math.max(1.7,Math.min(size.width,size.height)/camera.zoom*.54):7
  if((!ortho||focus)&&distance>range*1.8)return
  bounds.getCenter(center)
  projected.copy(center).project(camera)
  const radius=bounds.getSize(center).length()*.5
  const coverage=ortho?radius*camera.zoom/Math.min(size.width,size.height):radius/Math.max(.1,distance)
  if(coverage<.046)return
  const offset=Math.hypot(projected.x,projected.y)
  const score=(prefer?.test(asset.url)?1:0)+Math.min(coverage,.36)/((1+offset*offset*.68)*(1+(distance/range)**2*6))
  let row=groups.get(asset.url)
  if(!row){
   row={asset,score,materials:new Map()}
   groups.set(asset.url,row)
  }
  row.score=Math.max(row.score,score)
  row.materials.set(obj.material,record)
 })
 const result=[]
 for(const row of [...groups.values()].sort((a,b)=>b.score-a.score)){
  const cost=row.asset.width*row.asset.height
  if(cost>budget)continue
  result.push(row)
  budget-=cost
  if(result.length===5)break
 }
 return result
}
// Two background requests at most. Off-screen assets never replace the active
// maps. Eviction restores every material that shared the texture before disposal.
function streaming(invalidate,load=url=>new T.TextureLoader().loadAsync(url),budget=22e6){
 const cache=new Map(),pending=new Set(),retry=new Map()
 let wanted=new Map(),closed=false
 function remove(url){
  const entry=cache.get(url)
  for(const [mat,{base}] of entry.materials)if(mat.map===entry.map)mat.map=base
  cache.delete(url)
  entry.map.dispose()
 }
 function apply(url,row){
  const entry=cache.get(url)
  let changed=false
  for(const [mat,record] of row.materials){
   if(mat.map===entry.map)continue
   entry.materials.set(mat,record)
   mat.map=entry.map
   changed=true
  }
  if(changed)invalidate()
 }
 function pump(){
  if(closed)return
  for(const url of wanted.keys()){
   if(pending.size>=2)break
   if(cache.has(url)||pending.has(url)||Date.now()<retry.get(url))continue
   pending.add(url)
   load(url).then(map=>{
    const row=wanted.get(url)
    if(!row||closed){map.dispose();return}
    const record=row.materials.values().next().value
    const {base,asset}=record
    map.colorSpace=base.colorSpace
    map.flipY=base.flipY
    map.wrapS=base.wrapS;map.wrapT=base.wrapT
    map.anisotropy=8
    map.needsUpdate=true
    records.set(map,record)
    const cost=asset.width*asset.height
    let total=cost
    for(const entry of cache.values())total+=entry.cost
    for(const [key,entry] of cache){
     if(total<=budget)break
     if(!wanted.has(key)){total-=entry.cost;remove(key)}
    }
    cache.set(url,{cost,map,materials:new Map()})
    apply(url,row)
   }).catch(()=>retry.set(url,Date.now()+30000)).finally(()=>{pending.delete(url);pump()})
  }
 }
 return {
  update(rows){
   wanted=new Map(rows.map(r=>[r.asset.url,r]))
   for(const [url,row] of wanted)if(cache.has(url)){
    const entry=cache.get(url)
    cache.delete(url);cache.set(url,entry)
    apply(url,row)
   }
   pump()
  },
  dispose(){
   closed=true
   wanted.clear()
   for(const url of cache.keys())remove(url)
  }
 }
}
module.exports={maps,tag,register,targets,streaming,density}
