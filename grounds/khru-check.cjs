const assert=require('node:assert/strict')
const T=require('three')
const {views}=require('../views.json')
const {start,advance,clear}=require('../walk/path.cjs')
const {build,centre,outline,active}=require('./east.cjs')
const {core}=require('./khru.cjs')
const yard=build(),shrine=yard.children.find(m=>m.userData.part==='khru')
const [x,z]=centre
assert(shrine&&!shrine.material.transparent&&shrine.material.opacity===1)
assert(!clear(x,z,1.05))
for(const [dx,dz] of [[0,1],[1,0],[-1,0],[0,-1]]){
 const p={...start('khru'),x:x+dx*8,z:z+dz*8,yaw:Math.atan2(-dx,dz)}
 for(let i=0;i<300;i++)advance(p,0,1,1/60)
 const d=Math.hypot(x-p.x,z-p.z)
 assert(p.eye>2.6&&d>core+.17&&d<core+.5,JSON.stringify(p))
 for(const y of [1.61,2.65,3.9]){
  const ray=new T.Raycaster(new T.Vector3(x+dx*8,y,z+dz*8),new T.Vector3(-dx,0,-dz))
  const hit=ray.intersectObject(shrine)[0]
  assert(hit&&hit.distance<=8-core+.001)
 }
}
const down=new T.Raycaster(new T.Vector3(x,20,z),new T.Vector3(0,-1,0))
assert(down.intersectObject(shrine).some(h=>h.point.y>4.8&&h.point.y<5.2))
const v=views[0]
assert(v.key==='exterior'&&active(v.key)&&v.mask===7)
function fits(view,points){
 const [i,j,k,z,h,w,d,x]=view.cam
 const cam=new T.OrthographicCamera(-w/2,w/2,d/2,-d/2,.1,240)
 cam.position.set(x+i,h+j,z+k);cam.lookAt(x,h,z);cam.updateMatrixWorld()
 for(const p of points){
  const q=p.clone().project(cam)
  assert(Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))<1,view.key+JSON.stringify(p))
 }
}
fits(v,outline.map(([x,z])=>new T.Vector3(x,0,z)))
const points=[],attr=shrine.geometry.attributes.position
for(let i=0;i<attr.count;i++)points.push(new T.Vector3().fromBufferAttribute(attr,i))
fits(views.find(v=>v.key==='khru-yen'),points)
fits(v,points)
console.log('Closed facades, four walking approaches, cap and opening views OK')
