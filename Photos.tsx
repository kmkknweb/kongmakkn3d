import React,{useEffect,useRef,useState} from 'react'
declare global {interface Window { deityImages?:Record<string,string> }}
const entries=[['caishen','ไฉ่ซิงเอี๊ย','ซ้าย'],['pueng','ปึงเถ่ากงม่า','กลาง'],['thapthim','เจ้าแม่ทับทิม','ขวา']]
export function openPhoto(key?:string){
 if(key)window.dispatchEvent(new CustomEvent('deity-photo',{detail:key}))
}
export default function Photos({visible}:{visible:boolean}){
 const dialog=useRef<HTMLDialogElement>(null)
 const [selected,select]=useState(1)
 const [id,name,side]=entries[selected]
 function show(i:number){
   if(i<0)return
   select(i)
   if(!dialog.current?.open)dialog.current?.showModal()
 }
 useEffect(()=>{
   const clicked=(e:Event)=>show(entries.findIndex(([key])=>key===(e as CustomEvent).detail))
   window.addEventListener('deity-photo',clicked)
   return ()=>window.removeEventListener('deity-photo',clicked)
 },[])
 return <>
 {visible&&<div className="devotion-links" aria-label="เปิดภาพจริงจาก Virtual Tour" role="group">
 {entries.map(([key,title,where],i)=><button key={key} onClick={()=>show(i)} aria-label={'ดูภาพจริง '+title}><span>{where}</span>{title}</button>)}
 </div>}
 <dialog ref={dialog} className="deity-photo" aria-labelledby="deity-title" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}} onKeyDown={e=>{if(e.key==='ArrowLeft')show((selected+2)%3);if(e.key==='ArrowRight')show((selected+1)%3)}}>
 <div className="photo-layout">
 <div className="photo-heading"><div><b id="deity-title">{name}</b><small>แท่น{side}เมื่อมองจากทางเข้า</small></div><button aria-label="ปิดภาพ" onClick={()=>dialog.current?.close()}>ปิด ×</button></div>
 <img key={id} alt={'ภาพถ่ายแท่น'+name} src={window.deityImages?.[id]||'./deity_'+id+'.jpg'}/>
 <div className="photo-actions"><button aria-label="ภาพก่อนหน้า" onClick={()=>show((selected+2)%3)}>‹</button><span>Virtual Tour　{selected+1} / 3</span><button aria-label="ภาพถัดไป" onClick={()=>show((selected+1)%3)}>›</button></div>
 </div>
 </dialog>
 </>
}
