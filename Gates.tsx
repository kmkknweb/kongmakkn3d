import React,{useLayoutEffect,useMemo,useRef} from 'react'
import {create} from 'zustand'
import {useThree,useFrame} from '@react-three/fiber'
import type {Object3D} from 'three'
import {catalog,defaults,entries,keys,glazed,pose} from './doors/model.cjs'

type Flags=Record<string,boolean>
const useDoors=create(()=>({flags:{...defaults} as Flags}))
function setDoors(ids:string[],open?:boolean){
 useDoors.setState(({flags})=>{
  const next={...flags},value=open??!ids.every(k=>flags[k])
  for(const k of ids)next[k]=value
  return {flags:next}
 })
}
export function hitDoor(e:any){
 if(e.delta>5)return false
 let id=''
 for(let m=e.object;m;m=m.parent){
  if(!m.visible)return false
  if(m.userData.motion)id=m.userData.motion.id
 }
 if(!id)return false
 e.stopPropagation()
 setDoors([id])
 return true
}
export function useGateMotion(model:Object3D){
 const invalidate=useThree(s=>s.invalidate)
 const last=useRef(0)
 const leaves=useMemo(()=>{
  const list:{leaf:Object3D,id:string,p:number}[]=[]
  model.traverse(leaf=>{
   const id=leaf.userData.motion?.id
   if(id)list.push({leaf,id,p:0})
  })
  return list
 },[model])
 useLayoutEffect(()=>{
  for(const a of leaves){
   a.p=+useDoors.getState().flags[a.id]
   pose(a.leaf,a.p)
  }
  const off=useDoors.subscribe(()=>{last.current=performance.now();invalidate()})
  invalidate()
  return off
 },[leaves,invalidate])
 useFrame(()=>{
  const now=performance.now(),elapsed=now-last.current;last.current=now
  const {flags}=useDoors.getState()
  const step=window.matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,elapsed/680)
  for(const a of leaves){
   const goal=+flags[a.id]
   if(a.p===goal)continue
   a.p+=Math.sign(goal-a.p)*Math.min(Math.abs(goal-a.p),step)
   pose(a.leaf,a.p*a.p*(3-2*a.p))
   if(a.p!==goal)invalidate()
  }
 })
}
export function RoomDoors({only}:{only:string}){
 const scene=useMemo(()=>glazed(),[])
 useGateMotion(scene)
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  scene.children.forEach((m:Object3D)=>{m.visible=!only||m.name===only})
  invalidate()
 },[only,scene,invalidate])
 return <primitive object={scene} onClick={hitDoor}/>
}
export function GateBar(){
 const flags=useDoors(s=>s.flags)
 return <div className="allDoors">
  <div className="items">
   <button onClick={()=>setDoors(Object.keys(flags),true)}>เปิดทุกบาน</button>
   <button onClick={()=>setDoors(Object.keys(flags),false)}>ปิดทุกบาน</button>
  </div>
  {catalog.map(([name,rows]:any)=><section key={name}>
   <b>{name}</b>
   {name==='ห้องน้ำ'&&<p className="doorNote">ทางเข้าห้องน้ำชายและหญิงเปิดโล่ง ปุ่มชายและหญิงใช้กับประตูคูหาด้านใน</p>}
   {rows.map((row:any)=>{
    const ids:string[]=keys(row)
    return <div key={row[0]} className="doorLine">
     <span>{row[1]}</span>
     {ids.map((id,i)=><button key={id} aria-pressed={flags[id]} onClick={()=>setDoors([id])}>
      {flags[id]?'ปิด':'เปิด'}{ids.length===2?(i?'ขวา':'ซ้าย'):''}
     </button>)}
     {ids.length===2&&<button onClick={()=>setDoors(ids)}>{ids.every(k=>flags[k])?'ปิดคู่':'เปิดคู่'}</button>}
    </div>
   })}
  </section>)}
 </div>
}
const quick:Record<string,string>={store1:'s1',store2:'s2','door-s1':'s1','door-s2':'s2','door-dining':'meal','door-small':'small','door-meeting':'m14','door-meeting-r':'m16','door-annex':'annex','door-17':'room17','door-service':'service','door-access':'access',gate09:'gold','gate09-leaf':'gold',eastgate48:'jade',leftgate:'g11',rightgate:'g12',doors:'g13',inside:'g13','wc-accessible':'access'}
export function DoorShortcuts({view,go}:{view:string,go:(key:string)=>void}){
 const flags=useDoors(s=>s.flags)
 const row=entries.find((e:any)=>e[0]===quick[view])
 if(!row)return null
 const ids:string[]=keys(row)
 const split=row[0]==='m14'||row[0]==='m16'
 const sliding=split||row[0]==='service'||row[0]==='access'
 return <div className="doorQuick">
  {(view==='door-s1'||view==='door-s2')&&<button onClick={()=>go('store'+view.slice(-1))}>เข้าห้อง</button>}
  {ids.map((id,i)=><button key={id} aria-pressed={flags[id]} onClick={()=>setDoors([id])}>
   {sliding?'เลื่อน':''}{flags[id]?'ปิด':'เปิด'}{ids.length===2?(i?'บานขวา':'บานซ้าย'):'ประตู'}
  </button>)}
  {ids.length===2&&<button onClick={()=>setDoors(ids)}>{ids.every(k=>flags[k])?'ปิดคู่':'เปิดคู่'}</button>}
 </div>
}
