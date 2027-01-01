const assert=require('node:assert/strict')
const T=require('three')
const {left,right,join,thai,west,east:wing,sidewalk,boundary,gates}=require('./frontage.cjs')
const east=require('./east.cjs')
const {views}=require('../views.json')
const {clear,height}=require('../walk/path.cjs')
const apron=require('../entrance/model.cjs').build('apron',false)
const ground=[...apron.children,east.build().children.find(m=>m.userData.part==='base')]
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
function paved(x,z){
 ray.ray.origin.set(x,1,z)
 return ray.intersectObjects(ground).some(h=>Math.abs(h.point.y)<.02)
}
assert.deepEqual(east.outline.slice(-3),[right,thai,join])
// Check the physical doorway, camera, walk heading and courtyard together.
const portal=require('./gates.cjs').build().getObjectByName('shrineGate')
const center=views.find(v=>v.key==='pavilion').cam[7]
const gateView=views.find(v=>v.key==='fence-main').cam
const eye=require('../walk/path.cjs').start('outside')
const jambs=[-1,1].map(s=>portal.localToWorld(new T.Vector3(s*3,0,0)))
assert.equal(jambs[1].z,jambs[0].z)
assert.equal(jambs[1].x-jambs[0].x,6)
assert.equal((jambs[0].x+jambs[1].x)/2,center)
assert(gateView[0]===0&&gateView[7]===center&&gateView[3]===portal.position.z)
assert(eye.yaw===0&&eye.x===center&&eye.z>gateView[3])
assert.equal(boundary(west[0]),boundary(wing[0]))
assert.equal(gates[1].z,boundary(gates[1].x))
for(const [x,z] of [west,wing,thai,join]){
 for(const dx of [-.03,0,.03])for(const dz of [-.06,.06])assert(paved(x+dx,z+dz))
}
for(let z=eye.z;z>=55.2;z-=.05)assert(clear(center,z,0),'blocked approach at '+z)
const cameras=views.filter(v=>['site','exterior'].includes(v.key)).map(view=>{
 const [i,j,k,z,h,w,d,x]=view.cam
 const camera=new T.OrthographicCamera(-w/2,w/2,d/2,-d/2,.1,240)
 camera.position.set(x+i,h+j,z+k);camera.lookAt(x,h,z);camera.updateMatrixWorld()
 return camera
})
let slope=-Infinity
for(let i=0;i<=128;i++){
 const u=i/128,[x,z]=sidewalk(u,0),[X,Z]=sidewalk(u,1)
 assert(Math.abs(z-boundary(x))<1e-8)
 assert(Z>z+5)
 if(i){
  const [lastX,lastZ]=sidewalk((i-1)/128,1)
  const next=(Z-lastZ)/(X-lastX)
  assert(next>slope)
  slope=next
 }
 for(const camera of cameras){
  const q=new T.Vector3(X,0,Z).project(camera)
  assert(Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))<1)
 }
 if(i===0||i===128)continue
 assert(paved(x,z-.05)&&paved(x,z+.05))
 assert(!paved(X,Z+.05)&&!Number.isFinite(height(X,Z+.10)))
 for(const v of [0,.12,.5,.92]){
  const [a,b]=sidewalk(u,v)
  assert(paved(a,b),[a,b])
  // The property edge now carries the front fence. Test pedestrian
  // clearance along the uninterrupted part of the sidewalk.
  if(v>0)assert(clear(a,b,0),[a,b])
 }
}
for(const x of [join[0]-.02,join[0],join[0]+.02]){
 for(const dz of [-.2,0,.2])assert(paved(x,boundary(x)+dz))
}
console.log('Square main portal, continuous curb, paving, walking and full views OK',left,join,right)
