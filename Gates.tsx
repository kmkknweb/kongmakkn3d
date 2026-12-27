import React,{useLayoutEffect,useMemo,useRef} from 'react'
import {create} from 'zustand'
import {useThree,useFrame} from '@react-three/fiber'
import type {Object3D} from 'three'

const gates=[[11,'ซ้าย'],[13,'กลาง'],[12,'ขวา']] as const
const useGates=create(()=>({mask:0,ready:false}))
const bit=(id:number)=>1<<(id-11)
export function toggleGate(id:number){
 useGates.setState(({mask})=>({mask:id?mask^bit(id):mask===7?0:7}))
}

// World-space vertices are exported with identity transforms. Conjugate the
// rotation about each jamb. Both free ends travel toward decreasing Z (hall).
export function pose(leaf:Object3D,t:number){
 const [x,z]=leaf.userData.pivot
 const a=leaf.userData.swing*Math.PI*.5*t, c=Math.cos(a), s=Math.sin(a)
 leaf.rotation.y=a
 leaf.position.set(x*(1-c)-z*s,0,z*(1-c)+x*s)
}
export function useGateMotion(model:Object3D){
 const last=useRef(0)
 const invalidate=useThree(s=>s.invalidate)
 const leaves=useMemo(()=>{
  const list:{leaf:Object3D,p:number}[]=[]
  model.traverse(leaf=>{if(leaf.userData.gate)list.push({leaf,p:0})})
  return list
 },[model])
 useLayoutEffect(()=>{
  useGates.setState({ready:true})
  const off=useGates.subscribe(()=>{last.current=performance.now();invalidate()})
  invalidate()
  return ()=>{off();useGates.setState({ready:false})}
 },[invalidate,leaves])
 useFrame(()=>{
  const now=performance.now(),elapsed=now-last.current;last.current=now
  const {mask}=useGates.getState()
  const step=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,elapsed/830)
  for(const a of leaves){
   const goal=mask&bit(a.leaf.userData.gate)?1:0
   if(a.p===goal)continue
   a.p+=Math.sign(goal-a.p)*Math.min(Math.abs(goal-a.p),step)
   pose(a.leaf,a.p*a.p*(3-2*a.p))
   if(a.p!==goal)invalidate()
  }
 })
}
export function GateBar(){
 const {mask,ready}=useGates()
 if(!ready)return null
 return <div className="gatebar" role="group" aria-label="ประตูหน้าศาล เปิดเข้าด้านใน">
  {gates.map(([id,name])=>{
   const open=!!(mask&bit(id))
   return <button key={id} aria-pressed={open} aria-label={(open?'ปิด':'เปิด')+'ประตู'+name} onClick={()=>toggleGate(id)}>{open?'ปิด':'เปิด'}{name}</button>
  })}
  <button onClick={()=>toggleGate(0)}>{mask===7?'ปิดทั้งหมด':'เปิดทั้งหมด'}</button>
 </div>
}
