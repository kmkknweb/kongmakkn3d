import React,{useLayoutEffect,useMemo,useRef} from 'react'
import {useFrame,useThree} from '@react-three/fiber'
import * as T from 'three'
import {start,advance} from './path.cjs'
import {input} from './input.cjs'

// Build each moving leaf's bounds in hinge coordinates, including its handle.
function leafBounds(scene:T.Scene){
 const leaves:{object:T.Object3D,box:T.Box3}[]=[]
 scene.updateMatrixWorld(true)
 scene.traverse(object=>{
  if(!object.userData.motion)return
  // Register a raised curtain too, so lowering it while walking blocks passage.
  if(!object.visible&&!object.userData.motion.roller)return
  for(let p=object.parent;p;p=p.parent)if(!p.visible)return
  const inverse=object.matrixWorld.clone().invert(),box=new T.Box3()
  object.traverse(o=>{
   const g=(o as T.Mesh).geometry
   if(!g)return
   if(!g.boundingBox)g.computeBoundingBox()
   box.union(g.boundingBox!.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)))
  })
  box.min.y=-10;box.max.y=10
  leaves.push({object,box})
 })
 return leaves
}
const el=(id:string)=>document.getElementById(id)!
export function Walk({spot,revision}:{spot:string,revision:number}){
 const {get,set,scene,size,gl,invalidate}=useThree()
 const camera=useMemo(()=>new T.PerspectiveCamera(68,1,.035,155),[])
 const p=useMemo(()=>start(spot),[spot,revision])
 const events=useRef<ReturnType<typeof input>|null>(null)
 const doors=useRef<ReturnType<typeof leafBounds>>([])
 const point=useMemo(()=>new T.Vector3(),[])
 const inverse=useMemo(()=>new T.Matrix4(),[])
 useLayoutEffect(()=>{
  const old=get().camera
  set({camera})
  return ()=>{set({camera:old});invalidate()}
 },[camera,get,set,invalidate])
 useLayoutEffect(()=>{
  camera.aspect=size.width/Math.max(1,size.height)
  camera.fov=T.MathUtils.clamp(72-camera.aspect*5,59,70)
  camera.updateProjectionMatrix()
  invalidate()
 },[size,camera,invalidate])
 useLayoutEffect(()=>{
  doors.current=leafBounds(scene)
  const controls=input(gl.domElement,el('pad'),el('stick'),p,invalidate,el('panel'))
  events.current=controls
  invalidate()
  return ()=>{controls.dispose();events.current=null}
 },[gl,p,scene,invalidate])
 useFrame((_,elapsed)=>{
  const dt=Math.min(.1,elapsed)
  const [x,z,active]=events.current?.sample(dt)??[0,0,false]
  const moving=advance(p,x,z,dt,(nx:number,nz:number)=>{
   for(const {box,object} of doors.current){
    if(object.userData.motion.roller&&object.position.y>=1.82)continue
    inverse.copy(object.matrixWorld).invert()
    const distance=(X:number,Z:number)=>box.distanceToPoint(point.set(X,1,Z).applyMatrix4(inverse))
    const next=distance(nx,nz)
    // Allow moving away from a panel even if it swung into the visitor.
    if(next<.145&&next<distance(p.x,p.z)-1e-7)return true
   }
   return false
  })
  camera.position.set(p.x,p.eye,p.z)
  camera.rotation.set(p.pitch,-p.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  if(x||z||active||moving)invalidate()
 })
 return <>
  <mesh position={[10,-.14,30]} rotation={[-Math.PI/2,0,0]}>
   <planeGeometry args={[230,230]}/><meshBasicMaterial color="#d6d2c7"/>
  </mesh>
  <fog attach="fog" args={['#e4efee',48,116]}/>
 </>
}
