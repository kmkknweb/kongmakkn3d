import {WallBar,wallCameras} from './WallBar'
import {OfferBar,tableCameras,scrollCameras,detailCameras} from './OfferBar'
import {GateBar,toggleGate,useGateMotion} from './Gates'
import Photos,{openPhoto} from './Photos'
import React,{useRef,useLayoutEffect,Suspense,useMemo} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree} from '@react-three/fiber'
import {CameraControls,useGLTF} from '@react-three/drei'
import {create} from 'zustand'
import * as T from 'three'
const el=(id)=>document.getElementById(id)
let control,timeout,fallback=false
const buttons=[...document.querySelectorAll('nav button')]
const shots=['hero-410.webp','gallery-411.png','shrines-414a.webp','top-410.webp','plan-469.webp','faces-49.jpg','pair-469.webp','head-38.png','ridge-49.webp','pearl-466.webp','birds-466.webp','bird-466.webp','lions-462.webp','lion-469.webp','caishen-414a.webp','pueng-414a.webp','thapthim-414a.webp','portal-465.webp','above-393.png','tables-43.webp','lefttable-43.webp','table-43.webp','righttable-43.webp','bowl-43.webp','tiger-392.png','dragonwall-392.png','coll-411.png', 'colr-411.png', 'lotus-41.png', 'infront-44.webp', 'rearwall-392.png', 'outerleaf-462.webp', 'innerleaf-44.webp', 'wingL-47.webp', 'wingR-47.webp','coilleft-411.png','coilright-411.png','scrollleft-43.webp','scrollcentre-43.webp','scrollright-43.webp','fish-462.webp','prawn-462.webp','aisle-43.webp','phoenix-43.webp','dragonfloor-43.webp','baseleft-43.webp','basecentre-43.webp','baseright-43.webp','ducks-43.webp','cranes-43.webp','supports-43.webp','ceiling-49.webp','beams-49.webp','sidebeams-49.webp','leftdisc-461.webp','rightdisc-461.webp','leftgate-48.webp','rightgate-48.webp','longbeam-49.webp','frontleft-465.webp','frontright-465.webp','animal-462.webp','sign-465.webp','eaves-47.webp','eaveside-47.webp','roofleft-410.webp','roofright-410.webp','roofwest-47.webp','roofeast-47.webp','roofrear-410.webp','roofdetail-47.webp','cap47-47.webp','ridge47-47.webp','dragon47-48.webp','soffit47-48.webp','visor47-48.webp','corner47-47.webp','entry48-48.webp','pillar48-48.webp','eastgate48-48.webp','eastL48-48.webp','eastR48-48.webp','paintL48-48.webp','paintR48-48.webp','beamR48-48.webp','beamWide48-48.webp','beamOuter48-48.webp','row49-410.webp','end49-410.webp','line49-410.webp','joint49-410.webp','join410-410.webp','angle410-410.webp','wing410-410.webp','other410-410.webp','canopyall-414a.webp','canopyl-413a.webp','canopyc-413a.webp','canopyr-413a.webp','canopybeam-412a.webp','intradosl-413a.webp','intradosc-413a.webp','intradosr-413a.webp','canopycrest-412a.webp','canopyends-412a.webp','canopyleftwall-414a.webp','canopycentrewall-414a.webp','canopyrightwall-414a.webp']
const presets=[
 [21,34,48,13.4,2.55,46,36],
 [0,54,20,18.7,1.2,17.5,21.4],
 [0,.21,3.16,11.7,2.85,13.96,5.32],
 [0,70,.001,12.6,2,32,40],
 [0,70,.001,19.5,1.25,31.5,25],
 [0,.12,42,28,4.14,31,9.4],
 [.45,.18,1.68,16,2.54,7.9,4.95,14.04],
 [.53,.025,1.5,16.12,3.887,1.1,1.13,12.232],
 [0,-2.4,19,27,5.84,20.1,6.84,14.59],
 [.1,-1.86,17,26.9,7.48,9.56,3.45,14.59],
 [0,-.62,14,27.08,6.82,5.85,1.65,14.59],
 [0,-.62,14,27.08,6.81,2.91,1.07,13.31],
 [0,2.05,14,30.4,1.76,8.32,4],
 [3.1,1.15,6.3,30.8,1.02,2.53,2.46,17.03],
 [-.18,.105,2.3,11.687,1.86,1.10,1.0,10.014],
 [.105,.085,2.3,11.687,1.81,1.33,.91,14.58],
 [.11,.105,2.3,11.687,1.916,1.42,1.12,18.984],
 [0,0,10,27.61,2.54,6.5,5.34,14.4255],
 [0,36,11,27.4,1.4,21,6.4],...tableCameras,...wallCameras,...scrollCameras,[.49,0,.076,28.1015,2.803,1.38,4.68,10.9712],[-.49,0,.076,28.1015,2.803,1.38,4.68,17.9295],...detailCameras,
 [0,-2.58,1.6,20.36,4.86,4.36,4.27],
 [0,-.2,.8,16,4.34,5.43,2.53],
 [0,-.32,1.16,20.594,4.36,4.38,2.28,9.78],
 [0,0,.55,28.59,2.42,3.73,3.85,9.19],[0,0,.55,28.59,2.42,3.73,3.85,19.76],
 [1.56, -0.47, 2.47, 28.91, 2.03, 4.08, 4.163, 6.25],[-1.56, -0.47, 2.47, 28.91, 2.03, 4.08, 4.163, 22.75],
 [1.92,-.07,.015,19.96,4.09,10.04,3.10,12],
 [0,0,.34,27.716,2.78,1.33,4.73,11.4525],[0,0,.34,27.716,2.78,1.33,4.73,17.4585],
 [0,0,.404,27.726,1.105,1.21,1.06,16.205],
 [0,0,.37,27.758,4.045,7.28,2.29,14.4255],
 [0,-1.45,4.5,29.855,5.01,3.45,1.48,14.54],
 [3.25,-1.13,4.85,29.85,5.06,5.46,2.37,14.42],
 [-.45,-.79,21,28.4,5.23,6.36,6,7.78],
 [.45,-.79,21,28.4,5.23,6.36,6,21.27],
 [-24,8,8,20,6.49,21.8,7.39,2.58],
 [24,8,8,20,6.49,21.8,7.39,26.5],
 [-8,13,-36,12,6.24,33,12.64,14.5],
 [-8,1.24,.75,19.8,6.75,5.88,2.84,2.58],
 [0.06, -0.92, 5, 29.64, 6.24, 3.41, 2.172, 26.5],
 [7, 0.22, 0.23, 20.8, 6.76, 4.87, 1.797, 26.5],
 [1.27, -0.76, 1.85, 29.013, 4.31, 1.62, 1.246, 12],
 [0, -1.47, 2.86, 28.83, 4.84, 6.52, 3.075, 14.5],
 [-0.28, 0.62, 4, 27.57, 4.24, 3.44, 1.764, 6.25],
 [-1.17, -0.66, 4.04, 29.08, 4.86, 2.72, 1.957, 7.98],
 [0, -2.52, 6.9, 28.92, 4.04, 7.25, 3.68, 14.5],
 [0.65, -0.28, 2.43, 28.68, 3.48, 1.78, 1.816, 12.12],
 [5, -0.3, 0, 9.25, 1.99, 4.26, 3.641, 28.13],
 [2, -0.24, -2.27, 9.84, 1.96, 2.99, 3.25, 28.43],
 [2, -0.24, 2.27, 8.68, 1.96, 2.99, 3.25, 28.43],
 [0.131, 0, 0, 29.04, 1.99, 1.75, 3.12, 5.09],
 [-0.131, 0, 0, 29.04, 1.99, 1.75, 3.12, 23.91],
 [-1.27, -0.76, 1.85, 29.013, 4.31, 1.62, 1.246, 17],
 [-2.35, -2.1, 7.0, 28.77, 4.06, 6.97, 3.2, 9.8],
 [1.27, -0.70, 1.85, 29.013, 4.31, 1.62, 1.246, 7.58],
 [-14, 21, 0, 19.8174, 6.15, 22.7, 15.338, 14.53],
 [14, 21, 0, 19.8174, 6.15, 22.7, 15.338, 14.53],
 [-14, 9.4, 0, 19.8174, 6.15, 22.7, 13.084, 14.53],
 [-10, 10.1, -5.8, 26.07, 6.04, 19.25, 12.833, 14.53],
 [-7, 7.8, 0, 19.8174, 6.89, 2.46, 1.907, 7.28],
 [-6.7, 5.4, 3.3, 19.8174, 6.86, 2.48, 1.746, 7.48],
 [-7, 6.4, 0, 26.0658, 6.89, 2.35, 1.679, 7.28],
 [7, 6.4, 0, 13.569, 6.89, 2.35, 1.679, 21.78],
 [0, -0.8, 3.15, 12.25, 3.748, 13.96, 4.309, 14.5],
 [0.15, -0.71, 2.5, 12.09, 3.65, 3.92, 2.761, 9.95],
 [0.04, -0.56, 2.9, 12.2, 4.035, 4.98, 3.074, 14.5],
 [-0.15, -0.71, 2.5, 12.09, 3.65, 3.92, 2.761, 19.05],
 [0.12, -1.53, 2.38, 12.75, 4.63, 5.46, 3.845, 14.5],
 [-0.105, -1.32, 0.84, 12.02, 3.163, 3.38, 1.665, 9.95],
 [0.14, -1.58, 1.04, 12.13, 3.505, 4.21, 1.807, 14.5],
 [0.105, -1.32, 0.84, 12.02, 3.163, 3.38, 1.665, 19.05],
 [0.01, -0.076, 1.8, 12.31, 4.549, 3.26, 1.278, 14.5],
 [-0.23, -1.51, 0.9, 12.46, 3.605, 1.21, 0.823, 12.875],
 [0,0.017,2.78,11.94,2.405,3.155,2.629,9.95],
 [0,0.019,2.88,12.06,2.576,3.416,2.927,14.5],
 [0,0.017,2.78,11.94,2.405,3.155,2.629,19.05]]
const useView=create(()=>({index:0,revision:0,roof:true,ceiling:true,closed:false}))
el('slides').onclick=()=>{
 const closed=!useView.getState().closed
 useView.setState({closed})
 el('slides').textContent=closed?'เปิดประตูห้องประชุม':'ปิดประตูห้องประชุม'
 el('slides').setAttribute('aria-pressed',String(closed))
}
function showRoof(roof){
 useView.setState({roof})
 el('roof').setAttribute('aria-pressed',String(roof))
 el('roof-label').textContent=roof?'ซ่อนหลังคา':'แสดงหลังคา'
 const {index}=useView.getState()
 el('slides').hidden=fallback||el('roof').hidden||roof||index===2||index>=14
}
function showCeiling(ceiling){
 useView.setState({ceiling})
 el('ceiling').setAttribute('aria-pressed',String(ceiling))
 el('ceiling').textContent=ceiling?'ซ่อนเพดานและคาน':'แสดงเพดานและคาน'
}
el('roof').onclick=()=>{
 const state=useView.getState()
 if(state.index===4&&!state.roof)choose(3)
 else showRoof(!state.roof)
}
el('ceiling').onclick=()=>showCeiling(!useView.getState().ceiling)
function choose(index,reset=false){
 useView.setState(s=>({index,revision:s.revision+1}))
 if(!reset){
  const exterior=(index>=84&&index<95)||(index>=63&&index<82)||index===56||index===57||[0,3,5,33,34].includes(index)||(index>=8&&index<14)
  showRoof(exterior)
  showCeiling(index>=95||exterior||((index>=51&&index<=53)||index===58))
 }
 const active=index>=95?2:index>=87?8:index>=77?5:index>=63?8:index>=59?17:index>=54&&index<=57?5:index>=51?20:index>=42||(index>=37&&index<=39)||(index>=19&&index<24)?19:index>=24?1:index
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)))
 el('ceiling').hidden=fallback||el('roof').hidden||[4,18,35,36].includes(index)
 if(fallback)el('photo').src=shots[index]
 else el('tip').textContent=index>=95?['ซุ้มประทับทั้งสาม · มองจากหน้าศาล','ซุ้มซ้าย · ไฉ่ซิงเอี๊ย','ซุ้มกลาง · ปึงเถ่ากงม่า','ซุ้มขวา · เจ้าแม่ทับทิม 天后聖母寶殿','คานแดงและเพดานเหนือซุ้มกลาง','ใต้ซุ้มซ้าย','ใต้ซุ้มกลาง','ใต้ซุ้มขวา','มังกรทองคู่บนสันซุ้มกลาง','ปลายคานหัวมังกรคู่หน้าและหลัง','ผนังและเสาซุ้มไฉ่ซิงเอี๊ย','ผนังและเสาซุ้มปึงเถ่ากงม่า','ผนังและเสาซุ้มเจ้าแม่ทับทิม'][index-95]:index>=87?['หลังคาโถงสามช่วง · ด้านหน้าศาลอยู่ทางขวา','หลังคาโถงสามช่วง · ด้านหน้าศาลอยู่ทางซ้าย','สันหลังคาอยู่กึ่งกลางทั้งสามช่วง','รอยต่อหลังคาเหนือประตูใหญ่กับหลังคาโถง','ปลายสันช่วงกลาง · มองตรงเข้าหาจั่ว','ปลายสันช่วงกลาง · มุมเฉียง','ปลายสันช่วงหน้า · ประดับดอกไม้','ปลายสันช่วงหลัง · ฝั่งตรงข้าม'][index-87]:index>=77?['คานแดงพาดระหว่างเสาคู่หน้า · หัวคานยื่นออกเหนือต้นเสา','มังกรเสาซ้าย · หันออกสู่ลานหน้าประตูใหญ่','ทางเดินด้านขวาหลังโถง · กรงเหล็กสีเขียวแบบคงที่','ภาพด้านซ้ายของกรงเหล็ก · มองเข้าจากด้านนอก','ภาพด้านขวาของกรงเหล็ก · มองเข้าจากด้านนอก','ภาพภูเขาและแพที่ผนังข้างประตูเล็กซ้าย','ภาพสะพานและเรือที่ผนังข้างประตูเล็กขวา','หัวคานเหนือเสาขวา · มองจากลานเข้าประตูใหญ่','แนวคานจากริมผนังซ้ายถึงเสาหน้าประตูใหญ่','ปลายคานริมผนังด้านซ้าย ใกล้หลังคาประตูเล็ก'][index-77]:index>=71?['ปลายสันเหนือภาพเซียน · กรอบสีซ้อนชั้น', 'สันปีกขวา · ภาพนกและคนสลับดอกไม้', 'หัวคานเหนือเสาซ้าย · มองจากลานเข้าประตูใหญ่', 'เพดานฟ้าขาว คานแดง และโคมคู่', 'ลายเหนือหลังคาประตูเล็กฝั่งซ้าย', 'กรอบลายฟ้าและช่อดอกไม้ปลายงอน'][index-71]:index>=65?['ฝั่งซ้าย · ชายคาอยู่เหนือผนัง ลายเถาอยู่เหนือประตูเล็ก','ฝั่งขวา · ชายคาอยู่เหนือผนัง ลายเถาอยู่เหนือประตูเล็ก','สันหลังคาปีกซ้าย · ภาพนกและคนสลับดอกไม้','สันหลังคาปีกขวา · ภาพนกและคนสลับดอกไม้','มองจากด้านหลัง · สันหลังคาอาคารหลังและโถงกลาง','ลายสันหลังคาปีกซ้าย · ลากเพื่อหมุนดูอีกด้าน'][index-65]:index===63?'ชายคาใต้กระเบื้อง · ลายกลางจากภาพจริง ลายปลายต่อเนื่องโดยประมาณ':index===64?'มุมเฉียงใต้ชายคา · ความหนาและระยะห้อยโดยประมาณ':index===62?'ป้ายไทยจากภาพจริง · แจกันและภาพข้างป้ายจำลอง':index>=59?['หน้าซ้าย 4 ช่อง · จำลองจากภาพถ่ายมุมเฉียง','หน้าขวา 4 ช่อง · สองช่องกลางใช้ภาพจริง','ภาพจำลองช่องล่างขวา · วาดเติมส่วนที่ชั้นวางรองเท้าบัง'][index-59]:index>=54&&index<=57?['ผนังซ้าย · เสือ แจกัน และเรือ','ผนังขวา · มังกรและลายมงคล','ประตูซ้าย · แตะบานเพื่อเปิดเข้าศาล','ประตูขวา · แตะบานเพื่อเปิดเข้าศาล'][index-54]:index===58?'คานยาวใต้หลังคา · ระดับความสูงโดยประมาณ':index>=51?'แนวคานและระยะเพดานโดยประมาณ · ลายบางช่วงใช้ซ้ำ':(index===31||index===32)?(index===31?'หน้าบาน':'หลังบาน')+' · ลายขวานจำลองจากภาพถ่าย · แตะบานเพื่อเปิดปิด':index===40?'มุมซ้าย · พระปู้ไต้จำลองอยู่เหนือภาพเดิม 3 ช่อง':index===41?'มุมขวา · พระจี้กงอยู่เหนือภาพเดิม 3 ช่อง':index>=42?['พื้นโถง · จำนวนช่วงลายดอกไม้โดยประมาณ','ลายนกหน้าแท่นไฉ่ซิงเอี๊ย','ลายมังกรหน้าแท่นเจ้าแม่ทับทิม','ฐานแท่นไฉ่ซิงเอี๊ย · นกยูง','ฐานแท่นปึงเถ่ากงม่า · บุคคลและนกกระเรียน','ฐานแท่นเจ้าแม่ทับทิม · ดอกบัว','ผนังฝั่งไฉ่ซิงเอี๊ย · เป็ดคู่ในกอบัว','ผนังฝั่งเจ้าแม่ทับทิม · นกกระเรียนกับต้นสน','โครงโต๊ะด้านหลัง · ลากหมุนดูด้านข้าง'][index-42]:index>=37?'โต๊ะปลายงอน · ซ่อนโต๊ะแถวหน้าเพื่อให้เห็นลายขาโต๊ะ':index>=35?'ลากหมุนดูรอบเสา · ลายด้านหลังวาดต่อจากภาพถ่าย':[26,27].includes(index)?'เสาอักษรคู่ข้างประตู · เสาลายมังกรทางหน้าศาล':index>=24?['ซ้าย · เสือ', 'ขวา · มังกร', 'เสาซ้าย', 'เสาขวา', 'หัวบัว', 'ในประตู', 'หลังแท่น', 'หน้าบาน', 'หลังบาน', 'จั่วซ้าย', 'จั่วขวา'][index-24]+' · อิงภาพจริง ตำแหน่งและสีโดยประมาณ':index>=19?'โต๊ะบูชาทั้งสามชุด · ขนาดและตำแหน่งลายโดยประมาณ':[5,17,18].includes(index)?'ประตูทั้งสามคู่เปิดเข้าศาล · แตะบานหรือเลือกปุ่มด้านบน':index===2?'แตะชื่อองค์เทพเพื่อดูภาพจริงจาก Virtual Tour':index>=14?['ไฉ่ซิงเอี๊ย','ปึงเถ่ากงม่า','เจ้าแม่ทับทิม'][index-14]+' · ลากหมุน แตะดูภาพจริง · ความลึกประมาณ':index>=12?'สิงโตหินหน้าศาล · รูปทรงและขนาดประมาณจากภาพ':index===10?'นกคู่ใต้สันมังกร · ดอกไม้สามดอกกลางแผง':index===11?'นกฝั่งซ้าย · หางสามสายสีน้ำเงิน ทอง และเขียว':index===8?'ลายสันหลังคาและชายคาด้านหน้า':index===9?'มังกรคู่และลูกแก้วเหนือเมฆ · จำลองจากภาพหน้าศาล':index===6?'เสามังกรคู่ที่ 2 จากด้านใน · ลากเพื่อหมุนดู':index===7?'หัวมังกรฝั่งซ้าย · ลวดลายโดยประมาณ':index===5?'ลายวงกลมบนผนังทึบ · สีและลายโดยประมาณ':index===4?'ผังประตู · ซ่อนหลังคาและทับหลัง':'ลากเพื่อหมุน · ใช้สองนิ้วเลื่อนและซูม'
}
function fail(){
 fallback=true;el('gallery').classList.add('fallback');el('still').hidden=false;el('loading').hidden=true;el('zoom').hidden=true
 el('tip').textContent='กำลังแสดงภาพนิ่ง • เปิดใน Chrome หรือ Safari เพื่อดู 3 มิติ'
 el('roof').hidden=true
 choose(useView.getState().index)
}
window.addEventListener('error',e=>{if(!el('still').hidden)fail()})
function Model(){
 const {scene}=useGLTF('./shrine.glb?v=414a')
 const ceiling=useView(s=>s.ceiling)
 const roof=useView(s=>s.roof)
 const closed=useView(s=>s.closed)
 const swingView=useView(s=>s.index===18)
 const solo=useView(s=>s.index>=35&&s.index<=36?s.index+5:0)
 const scrollView=useView(s=>s.index>=37&&s.index<=39)
 const plan=useView(s=>s.index===4)
 const invalidate=useThree(s=>s.invalidate)
 const model=useMemo(()=>{
  const copy=scene.clone(true)
  const edges=new T.LineBasicMaterial({color:0x385350,opacity:.26,transparent:true})
  const roofEdges=new T.LineBasicMaterial({color:0x405054,opacity:.15,transparent:true})
  copy.traverse(m=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   if(m.userData.closeOffset)m.userData.openZ=m.position.z
   if(m.userData.ritual||m.userData.relief||m.userData.finish||m.userData.tileRuns||m.userData.ornament)return
   const isRoof=m.userData.zone==='roof'
   const lines=new T.LineSegments(new T.EdgesGeometry(m.geometry,isRoof?52:36),isRoof?roofEdges:edges)
   m.add(lines)
  })
  return copy
 },[scene])
 useGateMotion(model)
 useLayoutEffect(()=>{
  model.traverse(item=>{
   if(item.isMesh)item.visible=true
   if(item.userData.zone==='roof')item.visible=roof
   if(item.userData.ritual||item.userData.relief||item.userData.lintel||item.userData.finish)item.visible=!plan
   if(item.userData.lintel||item.userData.trim)item.visible=!plan&&!swingView
   if(item.userData.ceiling)item.visible=ceiling&&!plan&&!swingView
   if(scrollView&&item.userData.foreTable)item.visible=false
   if(solo&&item.isMesh)item.visible=item.userData.paintedPost===solo
   if(item.userData.closeOffset)item.position.z=item.userData.openZ+(closed?item.userData.closeOffset:0)
  })
  invalidate()
 },[roof,ceiling,closed,plan,swingView,model,invalidate,solo,scrollView])
 useLayoutEffect(()=>{
  if(fallback)return
  const {index,roof}=useView.getState()
  el('roof').hidden=!!solo
  el('ceiling').hidden=!!solo||plan||swingView
  el('slides').hidden=roof||index===2||index>=14
  el('still').hidden=true;el('zoom').hidden=false
 },[solo,plan,swingView])
 return <primitive object={model} onClick={e=>{if(e.delta>=6||!e.object.visible)return
  if(e.object.userData.gate){e.stopPropagation();toggleGate(e.object.userData.gate)}
  else if(e.object.userData.key){e.stopPropagation();openPhoto(e.object.userData.key)}}}/>
}
function Rig(){
 const {index,revision}=useView()
 const {size,camera,invalidate}=useThree()
 const ref=useRef(null)
 useLayoutEffect(()=>{
  control=ref.current;if(!control)return
  let [i,j,k,z,h,w,d,x=14.5]=presets[index]
  if(index===6&&size.width<size.height){i=.74;j=.24;k=1.72;x=12;w=2.1;d=4.85}
  if(index===17)w=7.7
  if(index===2)d+=.45
  // On compact screens reserve space for the fourth row of hall views.
  const hallView=index===1||(index===40||index===41)||(index>=24&&index<=36)
  const portraitHall=hallView&&size.width<520&&size.height>330
  const zoom=Math.max(1,Math.min((size.width-24)/w,(size.height-(hallView?(size.width<520?portraitHall?256:142:186):index===56||index===57||index===5?(size.width<760?226:170):index===8||index>=63?(size.width<760?(size.height<320?140:194):(size.height<320?96:141)):index>=51||index===5||index===17?(size.height<320?123:175):index>=19?(size.height<320?143:201):index===2?130:[5,17,18].includes(index)?120:22))/d))
  if(portraitHall)h+=31/zoom
  if(index===2)h+=21/zoom
  if((index===8||index>=63)&&size.width<760)h+=6/zoom
  if(index===5||index===56||index===57)h+=(size.width<760?42:26)/zoom
  if(index===17)h+=(size.height<320?16:22)/zoom
  if((index>=37&&index<40)||(index>=19&&index<=23)||index===50)h+=22/zoom
  if(index>=42&&index<45)z-=9/zoom
  control.maxPolarAngle=Math.PI-.001
  control.stop();control.setLookAt(x+i,h+j,z+k,x,h,z,false)
  control.zoomTo(zoom,false);control.update(.01);camera.updateProjectionMatrix();invalidate()
 },[index,revision,camera,size.width,size.height,invalidate])
 return <CameraControls makeDefault ref={ref} maxPolarAngle={Math.PI/2} minPolarAngle={.00001} minZoom={1.5} maxZoom={1300} dollyToCursor smoothTime={.13}/>
}
class Catch extends React.Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){fail()}
 render(){return this.state.failed?null:this.props.children}
}
buttons.forEach((b,i)=>b.onclick=()=>choose(i===20?51:i))
el('reset').onclick=()=>choose(useView.getState().index,true)
el('plus').onclick=()=>control?.zoomTo(control.camera.zoom*1.3,true)
el('minus').onclick=()=>control?.zoomTo(control.camera.zoom/1.3,true)
el('share').onclick=async()=>{
 const url=location.origin+'/'+(['','','#shrines','','','#front','#dragon','#head','#ridge','#pearl','#birds','#bird','#lions','#lion','#caishen','#pueng','#thapthim','#doors','#swing','#tables','#lefttable','#table','#righttable','#bowl','#tiger','#dragonwall','#leftposts', '#rightposts', '#lotus', '#inside', '#backwall', '#outerleaf', '#innerleaf', '#leftmural', '#rightmural','#leftcoil','#rightcoil','#scrollleft','#scrollcentre','#scrollright','#fish','#prawn','#aisle','#phoenix','#dragonfloor','#baseleft','#basecentre','#baseright','#ducks','#cranes','#supports','#ceiling','#beams','#sidebeams','#leftdisc','#rightdisc','#leftgate','#rightgate','#longbeam','#frontleft','#frontright','#animal','#sign','#eaves','#eaveside','#roofleft','#roofright','#roofwest','#roofeast','#roofrear','#roofdetail','#cap47','#ridge47','#dragon47','#soffit47','#visor47','#corner47','#entry48','#pillar48','#eastgate48','#eastL48','#eastR48','#paintL48','#paintR48','#beamR48','#beamWide48','#beamOuter48','#row49','#end49','#line49','#joint49','#join410','#angle410','#wing410','#other410','#canopyall','#canopyl','#canopyc','#canopyr','#canopybeam','#intradosl','#intradosc','#intradosr','#canopycrest','#canopyends','#niche-left','#niche-centre','#niche-right'][useView.getState().index])
 try{
  if(navigator.share){await navigator.share({title:document.title,url});return}
  await navigator.clipboard.writeText(url)
  el('message').textContent='คัดลอกลิงก์แล้ว';el('message').hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>{el('message').hidden=true},2200)
 }catch(e){if(e.name!=='AbortError')window.prompt('คัดลอกลิงก์นี้',url)}
}
function readAnchor(){
 const index=location.hash==='#dragon'?6:location.hash==='#head'?7:location.hash==='#ridge'?8:location.hash==='#pearl'?9:location.hash==='#birds'?10:location.hash==='#bird'?11:location.hash==='#shrines'?2:location.hash==='#lions'?12:location.hash==='#lion'?13:location.hash==='#caishen'?14:location.hash==='#pueng'?15:location.hash==='#thapthim'?16:location.hash==='#front'?5:location.hash==='#doors'?17:location.hash==='#swing'?18:location.hash==='#tables'?19:location.hash==='#lefttable'?20:location.hash==='#table'?21:location.hash==='#righttable'?22:location.hash==='#bowl'?23:location.hash==='#tiger'?24:location.hash==='#dragonwall'?25:location.hash==='#leftposts'?26:location.hash==='#rightposts'?27:location.hash==='#lotus'?28:['#inside','#leftframes','#rightframes'].includes(location.hash)?29:location.hash==='#backwall'?30:location.hash==='#outerleaf'?31:location.hash==='#innerleaf'?32:location.hash==='#leftmural'?33:location.hash==='#rightmural'?34:location.hash==='#leftcoil'?35:location.hash==='#rightcoil'?36:location.hash==='#scrollleft'?37:location.hash==='#scrollcentre'?38:location.hash==='#scrollright'?39:location.hash==='#fish'?40:location.hash==='#prawn'?41:location.hash==='#aisle'?42:location.hash==='#phoenix'?43:location.hash==='#dragonfloor'?44:location.hash==='#baseleft'?45:location.hash==='#basecentre'?46:location.hash==='#baseright'?47:location.hash==='#ducks'?48:location.hash==='#cranes'?49:location.hash==='#supports'?50:location.hash==='#ceiling'?51:location.hash==='#beams'?52:location.hash==='#sidebeams'?53:location.hash==='#leftdisc'?54:location.hash==='#rightdisc'?55:location.hash==='#leftgate'?56:location.hash==='#rightgate'?57:location.hash==='#longbeam'?58:location.hash==='#frontleft'?59:location.hash==='#frontright'?60:location.hash==='#animal'?61:location.hash==='#sign'?62:location.hash==='#eaves'?63:location.hash==='#eaveside'?64:location.hash==='#roofleft'?65:location.hash==='#roofright'?66:location.hash==='#roofwest'?67:location.hash==='#roofeast'?68:location.hash==='#roofrear'?69:location.hash==='#roofdetail'?70:location.hash==='#cap47'?71:location.hash==='#ridge47'?72:location.hash==='#dragon47'?73:location.hash==='#soffit47'?74:location.hash==='#visor47'?75:location.hash==='#corner47'?76:location.hash==='#entry48'?77:location.hash==='#pillar48'?78:location.hash==='#eastgate48'?79:location.hash==='#eastL48'?80:location.hash==='#eastR48'?81:location.hash==='#paintL48'?82:location.hash==='#paintR48'?83:location.hash==='#beamR48'?84:location.hash==='#beamWide48'?85:location.hash==='#beamOuter48'?86:location.hash==='#row49'?87:location.hash==='#end49'?88:location.hash==='#line49'?89:location.hash==='#joint49'?90:location.hash==='#join410'?91:location.hash==='#angle410'?92:location.hash==='#wing410'?93:location.hash==='#other410'?94:location.hash==='#canopyall'?95:location.hash==='#canopyl'?96:location.hash==='#canopyc'?97:location.hash==='#canopyr'?98:location.hash==='#canopybeam'?99:location.hash==='#intradosl'?100:location.hash==='#intradosc'?101:location.hash==='#intradosr'?102:location.hash==='#canopycrest'?103:location.hash==='#canopyends'?104:location.hash==='#niche-left'?105:location.hash==='#niche-centre'?106:location.hash==='#niche-right'?107:0
 choose(index)
 if(index===2||index>=5)el('photo').src=shots[index]
}
function Gallery(){
 const index=useView(s=>s.index)
 const facade=index===5||(index>=54&&index<=57)
 const overhead=(index>=51&&index<=53)||index===58
 const doorway=index===17||(index>=59&&index<=62)
 const eaves=index===8||index>=63
 const entrance=index===56||index===57||(index>=77&&index<87)
 const tabs=index>=105?[[105,'ผนังซ้าย'],[106,'ผนังกลาง'],[107,'ผนังขวา'],[index-9,'มองขึ้น'],[index-91,'องค์เทพ']]:index>=95?[[95,'สามซุ้ม'],[96,'ซุ้มซ้าย'],[97,'ซุ้มกลาง'],[98,'ซุ้มขวา'],[103,'มังกรคู่'],[104,'หัวคานคู่'],[99,'คานและฝ้า'],[100,'ใต้ซุ้มซ้าย'],[101,'ใต้ซุ้มกลาง'],[102,'ใต้ซุ้มขวา']]:index>=91?[[87,'สามช่วง'],[89,'แนวสัน'],[91,'ช่วงกลาง'],[92,'มุมเฉียง'],[93,'ช่วงหน้า'],[94,'ช่วงหลัง']]:index>=87||index===69?[[8,'ภาพรวม'],[87,'สามช่วง'],[88,'ฝั่งตรงข้าม'],[89,'แนวสัน'],[91,'ปลายสัน'],[90,'รอยต่อ'],[69,'ด้านหลัง'],[73,'หัวคาน']]:index===73||index>=84?[[5,'หน้าศาล'],[85,'แนวคาน'],[77,'คานโคม'],[71,'สันหลังคา'],[73,'หัวซ้าย'],[84,'หัวขวา'],[86,'หัวริมผนัง'],[74,'ใต้ชายคา']]:index===56||index===57||index>=82?[[5,'หน้าศาล'],[77,'คานโคม'],[79,'ประตูเหล็ก'],[73,'หัวคาน'],[56,'ประตูซ้าย'],[82,'ภาพซ้าย'],[57,'ประตูขวา'],[83,'ภาพขวา']]:index>=79?[[5,'หน้าศาล'],[77,'คานโคม'],[56,'ประตูซ้าย'],[57,'ประตูขวา'],[80,'ภาพซ้าย'],[79,'ประตูเหล็ก'],[81,'ภาพขวา']]:entrance?[[5,'หน้าศาล'],[77,'คานโคม'],[78,'เสามังกร'],[73,'หัวคาน'],[56,'ประตูซ้าย'],[57,'ประตูขวา'],[79,'ประตูเหล็ก']]:index>=71?[[8,'ภาพรวม'],[71,'ปลายสัน'],[72,'ลายสัน'],[73,'หัวคาน'],[77,'คานโคม'],[74,'ใต้ชายคา'],[75,'ประตูเล็ก'],[76,'ปลายงอน']]:eaves?[[8,'ภาพรวม'],[63,'ชายคา'],[64,'มุมเฉียง'],[65,'หน้าซ้าย'],[66,'หน้าขวา'],[67,'สันซ้าย'],[68,'สันขวา'],[87,'สามช่วง'],[70,'ซูมลาย'],[73,'หัวคาน ›']]:doorway?[[17,'ประตู'],[62,'ป้ายไทย'],[59,'หน้าซ้าย'],[60,'หน้าขวา'],[61,'ล่างขวา'],[40,'มุมซ้าย'],[41,'มุมขวา']]:facade?[[5,'หน้าศาล'],[85,'แนวคาน'],[77,'คานโคม'],[62,'ป้ายไทย'],[54,'ผนังซ้าย'],[55,'ผนังขวา'],[56,'ประตูซ้าย'],[57,'ประตูขวา']]:[[51,'เพดาน'],[52,'คานกลาง'],[53,'คานข้าง'],[58,'คานยาว']]
 return <>{(facade||overhead||doorway||eaves)&&<div className={'offerbar details'+(tabs.length===8?' eight':tabs.length===10?' ten':index>=105?' niche':'')+(entrance||facade?' fronttabs rooftabs closeups':index>=71||index===69?' rooftabs closeups':eaves?' rooftabs':doorway?' fronttabs doorpaint':facade?' fronttabs':'')} role="group" aria-label={index>=95?'ซุ้มประทับ':index>=87||index===69?'หลังคาโถงสามช่วง':entrance?'คานและประตูทางเข้า':index>=71?'รายละเอียดสันหลังคาและหัวคาน':eaves?'หลังคาและชายคาหน้าศาล':doorway?'ภาพข้างประตูกลาง':facade?'ด้านหน้าศาล':'เพดานและคาน'}>
  {tabs.map(([view,title])=><button key={view} aria-pressed={view===index} onClick={()=>choose(view)}>{title}</button>)}
 </div>}<WallBar index={index===1?0:(index===40||index===41)?index-26:index>=24&&index<=36?index-23:-1} onView={i=>choose(i===0?1:i>=14?i+26:i+23)}/><OfferBar index={index>=42&&index<=50?index-34:index>=37&&index<=39?index-32:index<24?index-19:-1} onView={n=>choose(n>=8?n+34:n>=5?n+32:19+n)}/><Photos visible={index===2}/>{index===2&&<div className="niche-links"><button type="button" className="canopy-link" onClick={()=>choose(106)}>ผนังและเสาซุ้ม</button><button type="button" className="canopy-link" onClick={()=>choose(97)}>ส่วนบนของซุ้ม</button></div>}
 {(index>=14&&index<=16||index>=95&&index<=104)&&<button type="button" className={'canopy-link jump-niche'+(index>=95?' below-tabs':'')} onClick={()=>choose(index<17?index+91:index>=96&&index<=98?index+9:index>=100&&index<=102?index+5:106)}>ผนังและเสาซุ้ม</button>}{[0,5,12,17,18,56,57].includes(index)&&!fallback&&<GateBar/>}</>
}
createRoot(el('gallery')).render(<Gallery/>)
window.addEventListener('hashchange',readAnchor)
if(location.hash)readAnchor()
if(!document.createElement('canvas').getContext('webgl2'))fail()
else createRoot(el('world')).render(<Catch><Canvas orthographic shadows={{type:T.PCFShadowMap}} flat frameloop="demand" dpr={[1,1.6]} camera={{position:[35,50,60],near:.1,far:240,zoom:12}} gl={{antialias:true}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',fail)}>
 <hemisphereLight intensity={1.58} color="#f5faff" groundColor="#b7c2bd"/>
 <directionalLight position={[-23,47,42]} castShadow intensity={2.14} color="#fff7ea" shadow-mapSize={[1536,1536]} shadow-bias={-.00018} shadow-normalBias={.018} shadow-camera-left={-45} shadow-camera-right={45} shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-far={135}/>
 <directionalLight position={[22,10,-14]} intensity={.48}/>
 <Suspense fallback={null}><Model/></Suspense>
 <mesh rotation={[-Math.PI/2,0,0]} receiveShadow position={[15,-.02,13]}><planeGeometry args={[360,360]}/><shadowMaterial opacity={.18} transparent/></mesh>
 <Rig/>
</Canvas></Catch>)
setTimeout(()=>{if(!el('still').hidden&&!fallback)fail()},24000)
