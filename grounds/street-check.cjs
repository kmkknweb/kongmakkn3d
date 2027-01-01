const assert=require('node:assert/strict')
const fs=require('node:fs')
const {build,gates,slope,active,muralArt}=require('./gates.cjs')
const {views,groups}=require('../views.json')
const {boundary}=require('./frontage.cjs')
const {clear}=require('../walk/path.cjs')
const root=build()
const {position:p,uv}=root.getObjectByName('street-paintings').geometry.attributes
const count=[0,0,0],tiles=new Set()
let wings=0
for(let i=0;i<p.count;i+=8){
 const x=(p.getX(i)+p.getX(i+1))*.5*Math.cos(slope)
 const w=Math.abs(p.getX(i+1)-p.getX(i))
 assert(w>1.6&&w<2.6,'mural width at x='+x)
 for(let k=0;k<4;k++){
  assert.equal(p.getZ(i+k),-p.getZ(i+4+k))
  assert.equal(uv.getX(i+k),uv.getX(i+4+k))
  assert.equal(uv.getY(i+k),uv.getY(i+4+k))
 }
 tiles.add(uv.getX(i)+','+uv.getY(i))
 if(p.getY(i+2)>2)wings++
 else count[gates.filter(g=>g.x<x).length]++
 assert(!clear(x,boundary(x),0),'walking obstacle at '+x)
}
assert.deepEqual(count,[7,3,1])
assert.equal(wings,2)
assert.equal(tiles.size,13)
for(const g of gates)assert(clear(g.x,boundary(g.x),0))
for(const key of ['fence-west','fence-centre','fence-phoenix','fence-dragon']){
 const i=views.findIndex(v=>v.key===key)
 assert(active(key)&&groups['รั้วและประตูทางเข้า'].includes(i))
 assert(fs.statSync('dist/'+views[i].photo).size>10000)
}
assert(fs.statSync('dist/'+muralArt).size<1500000)
console.log('7 + 3 + 1 street bays, 2 wing paintings, 13 unique UV regions on both faces, walk mesh and detail views OK')
