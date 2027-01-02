const assert=require('node:assert/strict')
const fs=require('node:fs')
const {build,khruArt,gates}=require('./gates.cjs')
const {views}=require('../views.json')
const root=build(),gate=root.getObjectByName('khruGate')
const {w,side,pier}=gates.find(g=>g.thai)
const art=gate.getObjectByName('khru-detail').geometry.attributes
assert(!root.getObjectByName('shrineGate').getObjectByName('khru-detail'))
assert(fs.statSync('dist/'+khruArt).size>0)
assert(fs.statSync('dist/'+views.find(v=>v.key==='fence-khru').photo).size>0)
const signs=[],leaves=[]
gate.traverse(m=>{
 if(m.userData.motion)leaves.push(m.userData.motion.id)
 if(m.geometry)for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite),m.name)
})
assert.deepEqual(leaves.sort(),['khruGate.0','khruGate.1','khruWicket.0','khruWicket.1'])
// Plaques read left to right from the street. Keep the back face clear.
for(let i=0;i<art.uv.count;i++){
 if(art.uv.getX(i)>.002||![208,412].includes(Math.round(art.uv.getY(i)*1536)))continue
 const x=art.position.getX(i),u=art.position.getX(i+1)
 assert(u>x&&art.position.getZ(i)>0)
 signs.push(Math.round((x+u)*500))
}
const dx=Math.round((w/2+pier+side/2)*1000)
assert.deepEqual(signs.sort((a,b)=>a-b),[-dx,0,dx])
console.log('Three street plaques, four hinged leaves, finite geometry and separate Thai artwork OK')
