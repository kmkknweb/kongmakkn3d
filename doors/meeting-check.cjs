const assert=require('node:assert/strict')
const T=require('three')
const {glazed,pose}=require('./model.cjs')
const {wall,rackBounds}=require('./meeting.cjs')
const {clear,nearby}=require('../walk/path.cjs')
const {views}=require('../views.json')
const root=glazed()
for(const [name,key,first,sign] of [['m14','door-meeting',8,1],['m16','door-meeting-r',14,-1]]){
 const g=root.getObjectByName(name)
 assert.equal(g.children.filter(m=>m.name==='meeting-inscription').length,sign===1?3:0)
 assert.equal(nearby(key),'meeting'+name.slice(1))
 const cam=views.find(v=>v.key===key).cam
 assert.equal(cam[7],g.position.x)
 assert.equal(cam[3],g.position.z)
 assert.equal(Math.sign(cam[0]),sign)
 assert(cam[5]>10.84)
 const plaster=new T.Group()
 for(let i=first;i<first+3;i++)plaster.add(new T.Mesh(wall(i),new T.MeshBasicMaterial({side:T.DoubleSide})))
 const ray=(x,y,obj)=>{
  const pt=g.localToWorld(new T.Vector3(x,y,1))
  return new T.Raycaster(pt,new T.Vector3(-sign,0,0),0,1.5).intersectObject(obj,true)
 }
 root.updateMatrixWorld(true)
 for(const s of [-1,1]){
  const x=s*4.41
  for(const [u,h] of [[x,1.49],[s*1.84,1.49],[s*1.84,2.32]]){
   assert(!ray(u,h,plaster).length)
   assert(ray(u,h,g).some(hit=>hit.object.name==='glass'))
  }
  assert(ray(x+.87,2.36,plaster).length,'solid octagonal corner')
  assert(ray(x+.83,1.49,g).some(hit=>hit.object.name==='gold'))
 }
 for(const v of [1,0]){
  g.children.filter(m=>m.userData.motion).forEach(m=>pose(m,v))
  root.updateMatrixWorld(true)
  assert.equal(ray(.55,1.41,g).length===0,!!v)
 }
}
for(const [x,z,X,Z] of rackBounds)assert(!clear((x+X)/2,(z+Z)/2,.55))
console.log('Meeting rooms 14/16: 4 glazed octagons, fixed panes, slides, plaque placement, cameras and shelf clearance OK')
