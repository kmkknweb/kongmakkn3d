const assert=require('node:assert/strict')
const T=require('three')
global.DOMRect??=class DOMRect{}
const CameraControls=require('camera-controls').default
const {placeOrbit}=require('./orbit.cjs')
const {views}=require('./views.json')
CameraControls.install({THREE:T})
const camera=new T.OrthographicCamera(-1,1,1,-1,.1,240)
const orbit=new CameraControls(camera)
const eps=1e-6
const first=views.findIndex(v=>v.key==='pavilion')
function check(view){
 const {key,cam}=view
 const limit=cam[1]<0?Math.atan2(Math.hypot(cam[0],cam[2]),cam[1]):Math.PI/2
 assert(orbit.polarAngle<=limit+eps,key+' inclination '+orbit.polarAngle)
 assert(camera.position.y>=Math.min(1.6,cam[4])-eps,key+' camera Y '+camera.position.y)
 if(cam[1]>=0)assert(camera.getWorldDirection(new T.Vector3()).y<=eps,key+' below horizon')
}
for(const [i,view] of views.entries()){
 for(const extend of (i<first?[false]:[false,true])){
  orbit.stop()
  placeOrbit(orbit,view.cam,extend)
  orbit.update(.016)
  check(view)
  const initial=camera.position.clone()
  const az=orbit.azimuthAngle
  orbit.rotate(1,Math.PI*2,false)
  orbit.update(.016)
  check(view)
  assert(Math.abs(orbit.azimuthAngle-az-1)<eps)
  orbit.truck(.2,-80,false);orbit.update(.016)
  check(view)
  orbit.rotate(.1,-Math.PI,false);orbit.update(.016)
  orbit.rotate(.2,Math.PI*2,true)
  for(let n=0;n<120;n++){orbit.update(1/60);check(view)}
  orbit.stop()
  placeOrbit(orbit,view.cam,extend)
  orbit.update(.016)
  assert(initial.distanceTo(camera.position)<eps,view.key+' reset')
 }
}
console.log('Checked rotation, tilt, panning and reset for',views.length,'presets')

// Verify the actual eye-level projection as well as the extent of the
// orthographic fallback. The outer murals can extend beyond these bounds.
const boundaryGates=require('./grounds/gates.cjs').build()
for(const [key,name,maxX,maxY] of [['fence-main','shrineGate',6.14,9.89],['fence-khru','khruGate',6.26,12.31]]){
 const street=views.find(v=>v.key===key).cam
 const radius=Math.hypot(...street.slice(0,3))
 const gate=boundaryGates.getObjectByName(name)
 for(const aspect of [390/820,1,16/9]){
  const fov=360/Math.PI*Math.atan(Math.max(street[5]/aspect,street[6])/(2*radius))
  const lens=new T.PerspectiveCamera(fov,aspect,.06,240)
  const controls=new CameraControls(lens)
  controls.maxDistance=radius
  placeOrbit(controls,street,false)
  controls.update(.016)
  lens.updateMatrixWorld()
  assert(Math.abs(lens.position.y-1.6)<eps)
  for(const x of [-maxX,0,maxX])for(const y of [0,7,maxY]){
   const p=gate.localToWorld(new T.Vector3(x,y,0)).project(lens)
   assert(Math.max(Math.abs(p.x),Math.abs(p.y))<1,'gate framing '+aspect)
  }
  controls.rotate(1,2,false)
  controls.truck(0,-100,false)
  controls.dolly(-50,false)
  controls.update(.016)
  assert(lens.position.y>=1.6-eps)
 }
}
console.log('Street-level gate framing, zoom limit and eye height OK')
