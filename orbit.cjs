const {Box3,Vector3}=require('three')
const horizon=Math.PI/2

// Orthographic zoom controls scale independently of orbit radius. Keep the
// direction of intentional upward detail shots, but start above the floor.
function placeOrbit(control,cam,extend){
 const [i,j,k,z,h,,,x]=cam
 const radius=Math.hypot(i,j,k)
 let scale=extend?Math.max(1,30/radius):1
 const eye=1.6
 if(j<0)scale=Math.min(scale,(h-eye)/-j)
 const offset=j*scale
 // Ordinary orbits stop at horizontal. Dedicated upward presets can return
 // to their original pitch but never rotate farther underneath the subject.
 control.maxPolarAngle=j<0?Math.atan2(Math.hypot(i,k),j):horizon
 const minTarget=Math.min(h,eye-Math.min(0,offset))
 control.setBoundary(new Box3(new Vector3(-Infinity,minTarget,-Infinity),new Vector3(Infinity,Infinity,Infinity)))
 control.setLookAt(x+i*scale,h+offset,z+k*scale,x,h,z,false)
}
module.exports={placeOrbit}
