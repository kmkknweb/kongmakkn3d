const assert=require('node:assert/strict'),T=require('three'),sharp=require('sharp')
const {build,parts,texture,focus,visible}=require('./model.cjs')
const {views,groups}=require('../views.json')
async function check(){
 const menus=Object.values(groups).flat()
 const detail=views.filter(v=>focus(v.key))
 assert.equal(detail.length,11)
 const art=await sharp('dist/'+texture).metadata()
 assert.equal(art.width,2048);assert.equal(art.height,2048)
 for(const view of detail){
  assert(menus.includes(views.indexOf(view)))
  assert.equal(view.cam.length,8)
  assert(view.cam.every(Number.isFinite))
  const image=await sharp('dist/'+view.photo).metadata()
  assert(image.width>500 && image.height>240)
  assert.equal(parts(view.key).length,view.key==='entrance'?4:1)
 }
 for(const key of ['site','exterior','street','court'])assert.deepEqual(parts(key),parts('entrance'))
 for(const fine of [false,true]){
  let bounds=[],triangles=0
  for(const id of parts('entrance')){
   const model=build(id,fine)
   const box=new T.Box3().setFromObject(model)
   if(id!=='apron'){
    assert(Math.abs(box.min.y)<.01&&box.max.y>6)
    for(const other of bounds)assert(!box.intersectsBox(other))
    bounds.push(box)
   }
   const layers=model.children.map(m=>m.userData.part)
   if(['east','west'].includes(id)){
    for(const key of ['columns','roof','beams','ceiling','base'])assert(layers.includes(key))
    assert.deepEqual(layers.filter(p=>visible('oct-'+id+'-sky',p,{})).sort(),['beams','ceiling'])
    assert.deepEqual(layers.filter(p=>visible('oct-'+id,p,{roof:false,ceiling:false,beams:false})).sort(),['base','columns'])
   }
   for(const m of model.children){
    const g=m.geometry,n=g.attributes.position.count
    for(const a of Object.values(g.attributes)){
     assert.equal(a.count,n);assert(a.array.every(Number.isFinite))
    }
    assert(g.attributes.uv.array.every(x=>x>=0&&x<=1))
    assert(g.index.array.every(i=>i<n))
    triangles+=g.index.count/3
   }
  }
  console.log({fine,triangles})
 }
}
check().catch(e=>{console.error(e);process.exitCode=1})
