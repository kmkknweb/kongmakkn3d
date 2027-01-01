import React,{useLayoutEffect,useMemo,useRef,useState} from 'react'
import {create} from 'zustand'
import {TextureLoader,SRGBColorSpace} from 'three'
import {art as meetingArt} from './doors/meeting.cjs'
import {useThree,useFrame,useLoader} from '@react-three/fiber'
import type {Object3D} from 'three'
import {catalog,defaults,entries,keys,glazed,pose,isSlider} from './doors/model.cjs'

import {rollerView} from './doors/shutter.cjs'

type Position=-1|0|1
type Flags=Record<string,Position>
const useDoors=create(()=>({flags:{...defaults} as Flags,lastSide:{} as Flags}))
function setDoors(ids:string[],position?:Position){
 useDoors.setState(({flags,lastSide})=>{
  const next={...flags},side={...lastSide}
  const close=ids.every(id=>flags[id]!==0)
  for(const id of ids){
   const target=position??(close?0:side[id]??1)
   next[id]=target===0?0:isSlider(id)?1:target
   if(next[id])side[id]=next[id]
  }
  return {flags:next,lastSide:side}
 })
}
// A reversal passes through the closed position. Ease both halves symmetrically.
function ease(p:number){return p*Math.abs(p)*(3-2*Math.abs(p))}
export function hitDoor(e:any){
 if(e.delta>5)return false
 let id=''
 for(let m=e.object;m;m=m.parent){
  if(!m.visible)return false
  if(m.userData.control)id=m.userData.control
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
   pose(a.leaf,ease(a.p))
   if(a.p!==goal)invalidate()
  }
 })
}
export function RoomDoors({only}:{only:string}){
 const plaques=useLoader(TextureLoader,meetingArt)
 const scene=useMemo(()=>{
  const model=glazed()
  plaques.flipY=false;plaques.colorSpace=SRGBColorSpace;plaques.anisotropy=8;plaques.needsUpdate=true
  model.getObjectByName('m14').traverse((m:any)=>{
   if(m.name==='meeting-inscription')m.material.map=plaques
  })
  return model
 },[plaques])
 useGateMotion(scene)
 const invalidate=useThree(s=>s.invalidate)
 useLayoutEffect(()=>{
  scene.children.forEach((m:Object3D)=>{
   m.visible=only==='service'?['service','utilityShell','utilityRack'].includes(m.name)
    :only?m.name===only:m.name!=='utilityShell'
  })
  invalidate()
 },[only,scene,invalidate])
 return <primitive object={scene} onClick={hitDoor}/>
}
function HingeControls({row}:{row:any}){
 const flags=useDoors(s=>s.flags)
 const [target,select]=useState('both')
 const ids:string[]=keys(row)
 const chosen=target==='both'?ids:ids.slice(+target,+target+1)
 return <div role="group" className="hinges" aria-label={row[1]}>
  {ids.length===2&&<select aria-label="เลือกบานประตู" value={target} onChange={e=>select(e.target.value)}>
   <option value="both">ทั้งคู่</option><option value="0">บานซ้าย</option><option value="1">บานขวา</option>
  </select>}
  {([1,0,-1] as Position[]).map(value=><button key={value}
    aria-pressed={chosen.every(id=>flags[id]===value)} onClick={()=>setDoors(chosen,value)}>
   {value===1?'เปิดเข้า':value===-1?'เปิดออก':'ปิด'}
  </button>)}
 </div>
}
export function GateBar(){
 const flags=useDoors(s=>s.flags)
 return <div className="allDoors">
  <div className="items bulkDoors">
   <button onClick={()=>setDoors(Object.keys(flags),1)}>เปิดเข้าทั้งหมด</button>
   <button onClick={()=>setDoors(Object.keys(flags),-1)}>เปิดออกทั้งหมด</button>
   <button onClick={()=>setDoors(Object.keys(flags),0)}>ปิดทุกบาน</button>
  </div>
  <p className="doorNote">เลือกเปิดเข้าหรือออกได้เฉพาะบานพับ แตะบานในภาพเพื่อปิดหรือเปิดซ้ำในทิศเดิม ประตูรั้วหลังเลื่อนไปทางขวาเมื่อมองจากในลาน</p>
  {catalog.map(([name,rows]:any)=><section key={name}>
   <b>{name}</b>
   {name==='ประตูม้วนห้องเก็บของ'&&<p className="doorNote">แตะบานเพื่อยกขึ้น แตะแถบเหนือประตูเพื่อเลื่อนลง</p>}
   {name==='ห้องน้ำ'&&<p className="doorNote">ทางเข้าห้องน้ำชายและหญิงเปิดโล่ง ประตูคูหาสุขาปิดคงที่</p>}
   {rows.map((row:any)=>{
    const ids:string[]=keys(row)
    return <div key={row[0]} className="doorLine">
     <span>{row[1]}</span>
     {!isSlider(ids[0])?<HingeControls row={row}/>:<>
     {ids.map((id,i)=><button key={id} aria-pressed={!!flags[id]} onClick={()=>setDoors([id])}>
      {flags[id]?'ปิด':'เปิด'}{ids.length===2?(i?'ขวา':'ซ้าย'):''}
     </button>)}
     {ids.length===2&&<button onClick={()=>setDoors(ids)}>{ids.every(k=>flags[k])?'ปิดคู่':'เปิดคู่'}</button>}
     </>}
    </div>
   })}
  </section>)}
 </div>
}
const quick:Record<string,string>={'fence-main':'shrineGate','fence-inside':'shrineGate','fence-inner-left':'shrineWicket','fence-inner-right':'shrineWicket','fence-eaves':'shrineWicket','fence-khru':'khruGate','fence-rear':'rearGate',...rollerView,store1:'s1',store2:'s2','door-s1':'s1','door-s2':'s2','door-dining':'meal','door-small':'small','door-meeting':'m14','door-meeting-r':'m16','door-17':'room17','door-service':'service','door-utility':'service','door-access':'access',gate09:'gold','gate09-leaf':'gold',eastgate48:'jade',leftgate:'g11',rightgate:'g12',doors:'g13',inside:'g13','wc-accessible':'access'}
export function DoorShortcuts({view,go}:{view:string,go:(key:string)=>void}){
 const flags=useDoors(s=>s.flags)
 const row=entries.find((e:any)=>e[0]===quick[view])
 if(view==='small-store')return <div className="doorQuick"><button onClick={()=>go('door-small')}>ดูประตูห้อง</button></div>
 if(view==='interior')return <div className="doorQuick">
  <button onClick={()=>go('store1')}>ชั้นวาง S1</button>
  <button onClick={()=>go('store2')}>ชั้นวาง S2</button>
  <button onClick={()=>go('door-utility')}>ห้องแม่บ้าน</button>
 </div>
 if(!row)return null
 if(rollerView[view]){
  const id=keys(row)[0]
  return <div className="doorQuick"><button onClick={()=>setDoors([id])}>
   {flags[id]?'เลื่อนประตูลง':'เลื่อนประตูขึ้น'}
  </button></div>
 }
 const ids:string[]=keys(row)
 return <div className="doorQuick">
  {(view==='door-s1'||view==='door-s2')&&<button onClick={()=>go('store'+view.slice(-1))}>ดูชั้นวาง</button>}
  {view==='door-small'&&<button onClick={()=>go('small-store')}>ดูตู้กระจก</button>}
  {view==='door-service'&&<button onClick={()=>go('door-utility')}>ดูชั้นวาง</button>}
  {view==='door-utility'&&<button onClick={()=>go('door-service')}>ดูประตู</button>}
  {!isSlider(ids[0])?<HingeControls key={view} row={row}/>:<>
  {ids.map((id,i)=><button key={id} aria-pressed={!!flags[id]} onClick={()=>setDoors([id])}>
   เลื่อน{flags[id]?'ปิด':'เปิด'}{ids.length===2?(i?'บานขวา':'บานซ้าย'):'ประตู'}
  </button>)}
  {ids.length===2&&<button onClick={()=>setDoors(ids)}>{ids.every(k=>flags[k])?'ปิดคู่':'เปิดคู่'}</button>}
  </>}
 </div>
}
