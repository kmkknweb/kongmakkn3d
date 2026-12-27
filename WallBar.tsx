import React from 'react'
export const wallViews=['โถง','ผนังซ้าย','ผนังขวา'] as const
export const wallCameras:[number,number,number,number,number,number,number,number][]=[
 [1.08,.015,0,22.04,2.56,3.68,3.04,7.58],
 [-1.08,.015,0,22.04,2.56,3.68,3.04,21.42]
]
export function WallBar({index,onView}:{index:number,onView:(i:number)=>void}){
 if(index<0)return null
 return <div className="offerbar" role="group" aria-label="โถงและผนังด้านข้าง">
  {['ทั้งโถง','ซ้าย · เสือ','ขวา · มังกร'].map((t,i)=><button key={t} aria-pressed={index===i} onClick={()=>onView(i)}>{t}</button>)}
 </div>
}
