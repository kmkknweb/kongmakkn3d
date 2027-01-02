import * as T from 'three'
export type Normal=[number,number,number]
export type Pin={probe?:boolean,manual?:boolean,normal?:Normal,key:number,label:string,color:string,x:number,z:number,height:number,yaw:number,tilt:number,camera:boolean,
 shape:string,mode:string,width:number,length:number,sizeY:number,ground:number,depth:number,lidX:number,lidZ:number,lidY:number}
export function candidates(scene:T.Scene){
 const meshes:T.Mesh[]=[]
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{
  if(!(o instanceof T.Mesh))return
  for(let n:T.Object3D|null=o;n;n=n.parent)
   if(n.userData.instrument||n.userData.motion||n.userData.control)return
  meshes.push(o)
 })
 return meshes
}
export function contact(ray:T.Raycaster,objects:T.Mesh[],floor=false){
 for(const h of ray.intersectObjects(objects,false)){
  const m=h.object as T.Mesh,mat=Array.isArray(m.material)?m.material[h.face?.materialIndex||0]:m.material
  if(!h.face||!mat?.visible||mat.opacity<=.25||mat instanceof T.ShadowMaterial)continue
  const matrix=m.matrixWorld.clone()
  if(m instanceof T.InstancedMesh&&h.instanceId!=null){
   const instance=new T.Matrix4()
   m.getMatrixAt(h.instanceId,instance);matrix.multiply(instance)
  }
  const n=h.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(matrix))
  if(n.dot(ray.ray.direction)>0)n.negate()
  const {x,y:height,z}=h.point
  if(floor){
   // The site is single-storey. Exclude furniture and roof/beam tops above the stair landing.
   const d=m.userData
   if(n.y<.92||height>1.5||height<-.7||d.zone==='roof'||d.ritual||d.foreTable||
    /roof|wall|post|column|offer|lamp|table|gate|beam|mast|fence|grille|paint|shutter/i.test(String(d.part||'')+' '+m.name))continue
  }
  return {x,height,z,normal:n.toArray() as Normal}
 }
}
export function groundAt(objects:T.Mesh[],x:number,z:number){
 return contact(new T.Raycaster(new T.Vector3(x,1.51,z),new T.Vector3(0,-1,0),0,2.22),objects,true)?.height
}
export function anchor(p:Pin){
 const v=new T.Vector3(p.x,p.height,p.z)
 if(p.mode==='floor')v.y=p.ground+p.sizeY/2
 if(p.mode==='underground')v.y=p.ground-p.depth-p.sizeY/2
 if(p.normal&&p.mode==='surface')v.addScaledVector(new T.Vector3(...p.normal),p.camera?armLength(p):p.length/2)
 return v
}
export function armLength(p:Pin){
 return Math.max(.41,Math.hypot(p.width,p.sizeY,p.length)/2+.02)
}
