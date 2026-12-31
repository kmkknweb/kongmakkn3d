import React,{useLayoutEffect} from 'react'
import {create} from 'zustand'
import {useBuilding} from '../progressive'
import {useThree} from '@react-three/fiber'
import {active,visible,room,camera} from './scene.cjs'
import {racks} from './layout.cjs'

type Rack={id:string,x:number,z:number,yaw:number}
type Selection={mode:'plan'|'angle',selected:Rack|null,slot:string}
const defaults:Selection={mode:'plan',selected:null,slot:''}
export const useStock=create<Selection>(()=>({...defaults}))
export function stockReset(){useStock.setState(defaults)}
function pick(selected:Rack|null){useStock.setState({selected,slot:''})}
export function stockCamera(view:any,state:Selection){
 return active(view.key)?camera(view.key,state.mode,state.selected,view.cam):view.cam
}
export function stockPhoto(key:string){
 if(!active(key))return
 return key+'-'+(room(key)?useStock.getState().mode:'plan')+'-584.webp'
}
export function StockBar({view,go,fallback}:{view:string,go:(s:string)=>void,fallback:boolean}){
 const {selected,mode,slot}=useStock()
 if(!active(view))return null
 const id=room(view)
 return <>
  <div className="stockBar">
   {selected?<button onClick={()=>pick(null)}>‹ กลับผัง</button>:
    <select aria-label="เลือกห้อง" value={view} onChange={e=>go(e.target.value)}>
     <option value="stores">ผังรวม</option><option value="store1">S1</option><option value="store2">S2</option>
     {!fallback&&id&&<option value={'door-'+id.toLowerCase()}>ดูประตู</option>}
    </select>}
   {id&&<select aria-label="เลือกชั้นวาง" value={selected?.id||''} onChange={e=>pick(racks.find(r=>r.id===e.target.value)||null)}>
    <option value="">ทุกชั้น</option>
    {racks.filter(r=>r.id.startsWith(id)).sort((a,b)=>a.id.localeCompare(b.id)).map(r=><option key={r.id}>{r.id}</option>)}
   </select>}
   {selected?<select aria-label="เลือกช่อง" value={slot} onChange={e=>useStock.setState({slot:e.target.value})}>
    <option value="">ช่อง</option>
    {[1,2,3,4].flatMap(c=>[1,2,3,4].map(l=><option key={c*10+l}>{c*10+l}</option>))}
   </select>:id&&<button onClick={()=>useStock.setState({mode:mode==='plan'?'angle':'plan'})}>{mode==='plan'?'มุมเอียง':'มุมบน'}</button>}
  </div>
  {fallback&&selected&&<div className="stockCells">{[4,3,2,1].flatMap(l=>[1,2,3,4].map(c=><button key={c*10+l} aria-pressed={slot===String(c*10+l)} onClick={()=>useStock.setState({slot:String(c*10+l)})}>{c*10+l}</button>))}</div>}
 </>
}
export function Fittings({view,go}:{view:string,go:(s:string)=>void}){
 const {selected,slot}=useStock()
 const invalidate=useThree(s=>s.invalidate)
 const {scene:model}=useBuilding('storage'),id=room(view)
 const chosen=active(view)?selected:null
 useLayoutEffect(()=>{
  for(const m of model.children){
   m.visible=visible(m.userData,id,chosen?.id)
   m.receiveShadow=true
   m.castShadow=!m.userData.detail.startsWith('plan-')
  }
  invalidate()
 },[model,id,chosen,invalidate])
 return <>
  <primitive object={model} onClick={!active(view)?undefined:e=>{
   if(e.delta>5||!e.object.visible)return
   const code=e.object.userData.part
   e.stopPropagation()
   if(!id){go(code.startsWith('S1')?'store1':'store2');return}
   if(!chosen){pick(racks.find(r=>r.id===code)||null);return}
   const p=e.object.worldToLocal(e.point.clone())
   const col=Math.floor((p.x+.9)/.45)+1,level=Math.round((p.y-.234)/.409)+1
   if(col>0&&col<=4&&level>0&&level<=4)useStock.setState({slot:String(col*10+level)})
  }}/>
  {chosen&&slot&&<group position={[chosen.x,.561,chosen.z]} rotation={[0,chosen.yaw,0]}>
    <mesh position={[(Number(slot[0])-2.5)*.45,.43+(Number(slot[1])-1)*.409,0]}>
     <boxGeometry args={[.42,.31,.45]}/><meshBasicMaterial transparent opacity={.45} color="#fdd243" depthWrite={false}/>
    </mesh>
  </group>}
 </>
}
