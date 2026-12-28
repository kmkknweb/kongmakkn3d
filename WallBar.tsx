import React from 'react'
export const wallViews=['โถง','ผนังซ้าย','ผนังขวา','เสาซ้าย', 'เสาขวา', 'หัวบัว', 'ในประตู', 'หลังแท่น', 'หน้าบาน', 'หลังบาน', 'ภาพซ้าย', 'ภาพขวา'] as const
export const wallCameras:[number,number,number,number,number,number,number,number][]=[
 [1.08,.015,0,22.04,2.56,3.68,3.04,7.58],
 [-1.08,.015,0,22.04,2.56,3.68,3.04,21.42],
 [1.28,.457,0,20.94,2.38,6.54,4.45,8.99],
 [-1.28,.457,0,20.94,2.38,6.54,4.45,20.01],
 [1.34,.174,-.38,20.594,3.966,1.36,1.15,8.99],
 [0,.05,-2.16,27.53,2.41,8.01,4.26,14.425],
 [0,.17,2.08,11.59,2.74,14.35,5.42,14.5],
 [0,0,2.16,27.61,1.735,3.22,2.85,14.4255],
 [0,0,-2.16,27.61,1.735,3.22,2.85,14.4255],
 [0,0,6,29.58,2.42,4.81,3.91,2.5],
 [0,0,6,29.58,2.42,4.81,3.91,26.5]
]
export function WallBar({index,onView}:{index:number,onView:(i:number)=>void}){
 if(index<0)return null
 return <div className="offerbar wallbar" role="group" aria-label="โถงและผนังด้านข้าง">
  {['ทั้งโถง','ซ้าย · เสือ','ขวา · มังกร',...wallViews.slice(3)].map((t,i)=><button key={t} aria-pressed={index===i} onClick={()=>onView(i)}>{t}</button>)}
 </div>
}
