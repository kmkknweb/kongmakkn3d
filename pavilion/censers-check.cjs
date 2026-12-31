const assert=require('node:assert/strict')
const T=require('three')
const {build,location,show,detail}=require('./censers.cjs')
const {views,groups}=require('../views.json')
const sharp=require('sharp')
const court=require('./court.cjs')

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
  assert.deepEqual(Object.keys(boxes).sort(),Object.keys(location).sort())
  for(const box of Object.values(boxes))assert(Math.abs(box.min.y)<.001)
  for(const [id,x] of [['lionL',11.97],['lionR',17.03]]){
   const center=boxes[id].getCenter(new T.Vector3())
   assert(Math.abs(center.x-x)<.002)
   assert(boxes[id].min.z>31.465)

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
 const ground=court.build(false)
 assert.equal(ground.index.count,6)
 for(let i=0;i<4;i++)assert.equal(ground.attributes.normal.getY(i),1)
 const {rounds}=court
 assert.deepEqual(rounds.map(c=>c.design).sort(),['birds','birds','birds','birds','centre','seal','seal'])
 const cameras=views.filter(v=>court.overview(v.key))
 assert.equal(cameras.length,6)
 for(const v of cameras)assert(Object.values(groups).flat().includes(views.indexOf(v)))
 for(const filename of [court.tex,'court-lite-592.webp']){
  const {data,info:{width:w,height:h}}=await sharp('dist/'+filename).removeAlpha().raw().toBuffer({resolveWithObject:true})
  const sample=(x,z)=>{
   const j=3*(Math.round((z-court.datum)*court.ppm*h/court.H)*w+Math.round(x*w/29))
   return [0,1,2].map(k=>{
    let sum=0
    for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++)sum+=data[j+k+3*(v*w+u)]
    return sum/25
   })
  }
  // Sample inside the reliefs, away from the common key border.
  function difference(a,b){
   let sum=0,n=0
   for(let i=-12;i<=12;i++)for(let j=-12;j<=12;j++)if(i*i+j*j<=144){
    const get=m=>sample(m.x+m.r*i/16,m.z+m.r*j/16)
    const x=get(a),y=get(b)
    for(let k=0;k<3;k++){sum+=Math.abs(x[k]-y[k]);n++}
   }
   return sum/n
  }
  for(const a of rounds)for(const b of rounds){
   const err=difference(a,b)
   if(a.design===b.design)assert(err<17,filename+' same '+err)
   else assert(err>22,filename+' different '+err)
  }
 }
 console.log('Verified five vessels at grade, 4+2 surrounding motifs and one central design in both textures, and six floor views')
}
test().catch(e=>{console.error(e.message,e.stack.slice(0,350));process.exitCode=1})
