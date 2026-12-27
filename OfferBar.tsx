import React from 'react'
import {openPhoto} from './Photos'
export const tableViews=['โต๊ะบูชา','โต๊ะซ้าย','โต๊ะกลาง','โต๊ะขวา','กระถางธูป'] as const
export const tableCameras:[number,number,number,number,number,number,number,number][]=[
 [0,.195,2.12,15.91,2.13,12.5,4.46,14.5],
 [-.43,.6,2.1,15.53,1.31,2.84,2.14,9.95],
 [.01,.345,2.22,16.06,1.325,3.22,2.18,14.5],
 [.43,.6,2.1,15.53,1.31,2.84,2.14,19.05],
 [.56,.39,1.24,16.04,1.807,1.08,.924,14.5]
]
export function OfferBar({index,onView}:{index:number,onView:(n:number)=>void}){
 if(index<0||index>=tableViews.length)return null
 return <div className="offerbar" role="group" aria-label="โต๊ะหน้าองค์เทพ">
  {['รวม','ซ้าย','กลาง','ขวา','กระถางธูป'].map((title,i)=>
   <button key={title} aria-label={i===0?'โต๊ะทั้งสาม':tableViews[i]} aria-pressed={i===index} onClick={()=>onView(i)}>{title}</button>)}
  <button onClick={()=>openPhoto(['pueng','caishen','pueng','thapthim','pueng'][index])}>ภาพจริง</button>
 </div>
}
