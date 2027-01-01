const assert=require('node:assert/strict')
const fs=require('node:fs')
const {build,gates,active,muralArt}=require('./gates.cjs')
const {views,groups}=require('../views.json')
const {boundary}=require('./frontage.cjs')
const {clear}=require('../walk/path.cjs')
const root=build()
const {position:p,uv}=root.getObjectByName('street-paintings').geometry.attributes
const tiles=new Set()
const bays=[[],[],[]]
let wings=0
for(let i=0;i<p.count;i+=8){
 const x=(p.getX(i)+p.getX(i+1)+p.getX(i+4)+p.getX(i+5))/4
 const z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+4)+p.getZ(i+5))/4
 const w=Math.hypot(p.getX(i+1)-p.getX(i),p.getZ(i+1)-p.getZ(i))
 assert(Math.abs(z-boundary(x))<.00001,'mural centre off fence at '+x)
 assert(w>1.6&&w<2.6,'mural width at x='+x)
 for(let k=0;k<4;k++){
  // The mural faces sit equally far from the local fence centreline.
  const X=(p.getX(i+k)+p.getX(i+4+k))*.5
  const Z=(p.getZ(i+k)+p.getZ(i+4+k))*.5
  assert(Math.abs(X-x)<.00001&&Math.abs(Z-z)<.00001)
  assert.equal(uv.getX(i+k),uv.getX(i+4+k))
  assert.equal(uv.getY(i+k),uv.getY(i+4+k))
 }
 tiles.add(Math.min(uv.getX(i),uv.getX(i+1))+','+uv.getY(i))
 if(p.getY(i+2)>2)wings++
 else bays[gates.filter(g=>g.x<x).length].push(i)
 assert(!clear(x,boundary(x),0),'walking obstacle at '+x)
}
assert.deepEqual(bays.map(run=>run.length),[7,3,1])
const left=bays[1][2],right=bays[2][0]
for(const face of [0,4])for(let corner=0;corner<4;corner++){
 const a=left+face+corner,b=right+face+(corner^1)
 assert.equal(uv.getX(a),uv.getX(b),'opposite horizontal corner')
 assert.equal(uv.getY(a),uv.getY(b),'same vertical level')
}
assert(uv.getX(left+4)<uv.getX(left+5))
assert(uv.getX(right+4)>uv.getX(right+5))
assert.equal(wings,2)
assert.equal(tiles.size,12)
for(const g of gates)assert(clear(g.x,boundary(g.x),0))
for(const key of ['fence-pair','fence-west','fence-centre','fence-phoenix','fence-dragon']){
 const i=views.findIndex(v=>v.key===key)
 assert(active(key)&&groups['รั้วและประตูทางเข้า'].includes(i))
 assert(fs.statSync('dist/'+views[i].photo).size>10000)
}
assert(fs.statSync('dist/'+muralArt).size<1500000)
console.log('7 + 3 + 1 street bays, 2 wing paintings, mirrored Khru Yen pair on both faces, walk mesh and detail views OK')
