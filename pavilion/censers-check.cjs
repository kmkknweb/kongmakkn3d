const assert=require('node:assert/strict')
const T=require('three')
const {build,location,show,detail}=require('./censers.cjs')
const {views,groups}=require('../views.json')
const sharp=require('sharp')

async function test(){
 for(const fine of [false,true]){
  const gold=build('gold',fine),lions=build('lions',fine)
  const boxes={}
  for(const mesh of [...gold.children,...lions.children]){
   const {geometry:g,name}=mesh
   boxes[name]=new T.Box3().setFromObject(mesh)
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
   assert(g.index.array.every(i=>i<g.attributes.position.count))
   // The lid faces up across the entire annulus, including the radial seam.
   if(['middle','left','right'].includes(name)){
    const {position:p,normal:n}=g.attributes
    let lid=0
    for(let i=0;i<p.count;i++){
     const r=Math.hypot(p.getX(i),p.getZ(i))
     if(r>.09&&r<.31&&Math.abs(p.getY(i)-(name==='middle'?1.188:.961))<.0001){
      assert(n.getY(i)>.98)
      lid++
     }
    }
    assert(lid>40)
   }
  }
  assert.equal(gold.children.filter(m=>location[m.name]).length,3)
  assert.equal(lions.children.filter(m=>location[m.name]).length,2)
  assert.equal(gold.getObjectByName('left').geometry,gold.getObjectByName('right').geometry)
  assert.equal(lions.getObjectByName('lionL').geometry,lions.getObjectByName('lionR').geometry)
  for(const id of ['left','right']){
   assert(boxes.middle.max.y>boxes[id].max.y*1.25)
   assert(!boxes.middle.intersectsBox(boxes[id]))
   assert(boxes[id].min.z>50.171)
  }
  assert(!boxes.right.intersectsBox(boxes.postR))
  assert(!boxes.left.intersectsBox(boxes.postL))
  for(const [id,x] of [['lionL',11.97],['lionR',17.03]]){
   const center=boxes[id].getCenter(new T.Vector3())
   assert(Math.abs(center.x-x)<.002)
   assert(boxes[id].min.z>31.465)
   assert(Math.abs(boxes[id].min.y-boxes.tileL.max.y)<.005)
  }
 }
 const additions=views.filter(v=>v.photo.endsWith('-591.webp'))
 assert.equal(additions.length,10)
 for(const v of additions){
  assert(Object.values(groups).flat().includes(views.indexOf(v)))
  const {width,height}=await sharp('dist/'+v.photo).metadata()
  assert(Math.abs(width/height-v.cam[5]/v.cam[6])<.005)
  assert(show(v.key,'gold')||show(v.key,'lions'))
  if(detail(v.key))assert.notEqual(show(v.key,'gold'),show(v.key,'lions'))
 }
 console.log('3 gold and 2 stone vessels verified for both detail levels and 10 cameras')
}
test().catch(e=>{console.error(e.message,e.stack.slice(0,350));process.exitCode=1})
