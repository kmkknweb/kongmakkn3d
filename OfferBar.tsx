import React from 'react'
import {openPhoto} from './Photos'
export const tableViews=['โต๊ะบูชา','โต๊ะซ้าย','โต๊ะกลาง','โต๊ะขวา','กระถางธูป','โต๊ะปลายงอนซ้าย','โต๊ะปลายงอนกลาง','โต๊ะปลายงอนขวา'] as const
type Camera=[number,number,number,number,number,number,number,number]
export const tableCameras:Camera[]=[
 [0,6.5,4.1,14.28,1.45,12.25,5.78,14.5],
 [-.43,.6,2.1,15.53,1.31,2.84,2.14,9.95],
 [.01,.345,2.22,16.06,1.325,3.22,2.18,14.5],
 [.43,.6,2.1,15.53,1.31,2.84,2.14,19.05],
 [.56,.39,1.24,16.04,1.807,1.08,.924,14.5]
]
export const scrollCameras:Camera[]=[
 [.78,.54,1.01,13.62,1.14,2.6,1.86,9.95],
 [-.88,.52,1.06,13.62,1.14,2.6,1.86,14.5],
 [-.8,.5,1.01,13.62,1.14,2.6,1.86,19.05]
]
export function OfferBar({index,onView}:{index:number,onView:(n:number)=>void}){
 if(index<0||index>=tableViews.length)return null
 const button=(title:string,i:number)=><button key={i} aria-label={i===0?'โต๊ะทั้งสามชุด':tableViews[i]} aria-pressed={i===index} onClick={()=>onView(i)}>{title}</button>
 return <div className="offerbar altarbar" role="group" aria-label="โต๊ะหน้าองค์เทพ">
  {['รวม','ซ้าย','กลาง','ขวา','กระถางธูป'].map(button)}
  <button className="real" onClick={()=>openPhoto(['pueng','caishen','pueng','thapthim','pueng','caishen','pueng','thapthim'][index])}>ภาพเทพ</button>
  {['ปลายงอนซ้าย','ปลายงอนกลาง','ปลายงอนขวา'].map((title,i)=>button(title,i+5))}
 </div>
}
