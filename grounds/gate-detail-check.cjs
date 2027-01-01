const assert=require('node:assert/strict')
const fs=require('node:fs')
const {build,gateDetail,active}=require('./gates.cjs')
const {tiles}=require('./gate-detail.cjs')
const {views,groups}=require('../views.json')
const {nearby}=require('../walk/path.cjs')
const gate=build().getObjectByName('shrineGate')
const mesh=gate.getObjectByName('gate-detail')
assert(mesh&&fs.existsSync('dist/'+gateDetail))
const {uv,position:p}=mesh.geometry.attributes
// A visitor walking from the court towards the street has +X on the left.
// Full-width panels must read normally when viewed from that direction.
for(const key of ['peace','lotus','peony',...Array.from({length:6},(_,i)=>'court'+i)]){
 const [x,y,w,h]=tiles[key]
 const matches=[]
 for(let i=0;i<p.count;i+=4){
  if(p.getZ(i)>=0)continue
  if(uv.getX(i)*2048===x+4&&uv.getY(i)*2048===y+h-4&&uv.getX(i+1)*2048===x+w-4)matches.push(i)
 }
 assert.equal(matches.length,1,key)
 const i=matches[0]
 assert(p.getX(i)>p.getX(i+1)&&p.getY(i)<p.getY(i+2),key)
 if(key.startsWith('court'))assert.equal(Math.sign(p.getX(i)),Number(key.slice(-1))%2?-1:1)
}
for(const key of ['fence-inside','fence-inner-left','fence-inner-right','fence-eaves']){
 const i=views.findIndex(v=>v.key===key)
 assert(active(key)&&groups['รั้วและประตูทางเข้า'].includes(i))
 assert(fs.statSync('dist/'+views[i].photo).size>10000)
 const court=key!=='fence-eaves'
 assert.equal(views[i].cam[2]<0,court)
 assert.equal(nearby(key),court?'insidegate':'outside')
}
console.log('Courtyard panel orientation, left/right order, view and walk links OK')
