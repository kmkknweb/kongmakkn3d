import React from 'react'
import {openPhoto} from './Photos'
export const tableViews=['โต๊ะบูชา','โต๊ะซ้าย','โต๊ะกลาง','โต๊ะขวา','กระถางธูป','โต๊ะปลายงอนซ้าย','โต๊ะปลายงอนกลาง','โต๊ะปลายงอนขวา','พื้นโถงกลาง','พื้นซ้าย ลายนก','พื้นขวา ลายมังกร','ฐานแท่นซ้าย','ฐานแท่นกลาง','ฐานแท่นขวา','ผนังซ้าย เป็ดคู่ในกอบัว','ผนังขวา นกกระเรียน','ด้านหลังโต๊ะบูชา'] as const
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
export const detailCameras:Camera[]=[
 [0,12,.1,22.18,.56,5.98,11.5,14.5],
 [0,4,.1,16.88,.555,2.48,1.98,9.95],
 [0,4,.1,16.88,.555,2.48,1.98,19.05],
 [.075,.12,.89,12.04,1.10,3.85,1.77,9.95],
 [-.055,.105,.84,12.27,1.10,4.66,1.98,14.5],
 [-.075,.12,.89,12.04,1.10,3.85,1.77,19.05],
 [.62,0,0,14.56,1.03,6.7,1.95,7.62],
 [-.62,0,0,14.56,1.03,6.7,1.95,21.38],
 [.58,.232,-1.15,16,1.06,3.32,2.02,14.5]
]
export function OfferBar({index,onView}:{index:number,onView:(n:number)=>void}){
 if(index<0||index>=tableViews.length)return null
 const button=(title:string,i:number)=><button key={i} aria-label={i===0?'โต๊ะทั้งสามชุด':tableViews[i]} aria-pressed={i===index} onClick={()=>onView(i)}>{title}</button>
 return <div className="offerbar altarbar" role="group" aria-label="โต๊ะหน้าองค์เทพ">
  <div className="viewtabs">
   {['โต๊ะบูชา','พื้นโถง','ฐานแท่น','ผนังข้างแท่น'].map((title,k)=><button key={k} aria-pressed={k===(index<8||index===16?0:index<11?1:index<14?2:3)} onClick={()=>onView([0,8,12,14][k])}>{title}</button>)}
  </div>
  {index>=8&&index<=10?<>{button('ซ้าย · นก',9)}{button('กลาง · ดอกไม้',8)}{button('ขวา · มังกร',10)}</>:
   index>=11&&index<=13?<>{button('ไฉ่ซิงเอี๊ย',11)}{button('ปึงเถ่ากงม่า',12)}{button('เจ้าแม่ทับทิม',13)}</>:
   index===14||index===15?<div className="wallpair">{button('ซ้าย · เป็ดคู่ในกอบัว',14)}{button('ขวา · นกกระเรียน',15)}</div>:
   <>{['รวม','ซ้าย','กลาง','ขวา','กระถางธูป'].map(button)}
  {index===16?<button onClick={()=>onView(2)}>หน้าโต๊ะ</button>:<button className="real" onClick={()=>openPhoto(['pueng','caishen','pueng','thapthim','pueng','caishen','pueng','thapthim'][index])}>ภาพเทพ</button>}
  <div className="viewtabs">
  {['งอนซ้าย','งอนกลาง','งอนขวา'].map((title,i)=>button(title,i+5))}
  {button('หลังโต๊ะ',16)}</div></>}
 </div>
}
