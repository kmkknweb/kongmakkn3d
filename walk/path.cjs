const {gunzipSync}=require('three/addons/libs/fflate.module.js')
const {data,w,h,x0,z0,scale}=require('./terrain.json')
const {centres:{kiln},kilnYaw}=require('../entrance/model.cjs')
const places={
 insidegate:['ประตูใหญ่จากในลาน',14.5,56,180,.32],
 outside:['หน้าประตูศาลเจ้า',14.5,70.98,0,.245],
 khruout:['หน้าประตูปู่ครูเย็น',33.29,77.234,11.1,.264],
 rearout:['ประตูเลื่อนหลังห้องเก็บของ',35.21,1.14,-8.38,.005],
 entry:['ทางเข้าลาน',14.5,60,0,.105],
 west:['ศาลาแปดเหลี่ยม 1',2.2,54.9,-90,.16],
 kiln:['เตาเผา',kiln[0]+6.55*Math.sin(kilnYaw),kiln[1]+6.55*Math.cos(kilnYaw),-kilnYaw*180/Math.PI,.23],
 east:['ศาลาแปดเหลี่ยม 2',17,59,90,.16],
 pavilion:['ศาลาฟ้าดิน',14.5,55.2,0,.15],
 ceremony:['อาคารอเนกประสงค์',6,39.7,-90,.12],
 tiju:['ศาลาตี่จู้เอี๊ยะ',-4.52,31,0,.11],
 front:['หน้าศาลเจ้า',14.5,38,0,.16],
 outlook:['มองออกสู่ศาลาฟ้าดิน',14.5,30.75,180,.05],
 hall:['ในโถงศาลเจ้า',14.5,23,0,.04],
 passage:['ทางเดินด้านข้าง',6.15,24.8,0,0],
 meeting14:['หน้าห้องประชุม 14',6.94,25.82,-34,.028],
 meeting16:['หน้าห้องประชุม 16',22.06,12.18,146,.028],
 dining:['ห้องอาหาร',13.5,7.45,0,-.21],
 sink:['ซิงก์และตู้แช่',13.25,1.68,92,-.31],
 small:['ห้องเก็บของเล็ก',17.39,7.48,19,-.195],
 stores:['หน้าห้องพัสดุ',6.5,9.27,-90,0],
 s1:['ห้องพัสดุ 1',1.4,7.2,0,-.08],
 s2:['ห้องพัสดุ 2',9.35,7.3,-46,-.11],
 wc:['ทางเข้าห้องน้ำ',23.84,9.2,0,0],
 rollwide:['ประตูม้วนศาลาฝั่งกว้าง',-8.39,49.6,0,-.08],
 rollnarrow:['ประตูม้วนศาลาฝั่งแคบ',-7.48,30.8,180,-.08],
 rollrear:['ประตูม้วนหลังอาคาร',32.6,-2.45,-90,0],
 khru:['ศาลเจ้าปู่ครูเย็น',44.25,39,0,.245],
 eaststore:['อาคารเก็บของด้านขวา',51,16,0,.09]
}
function nearby(key){
 if(key==='lights'||key==='plaza')return 'front'
 if(key==='outlook')return 'outlook'
 if(key==='sanctuary'||key==='altar'||key==='interior')return 'hall'
 if(key==='fence-inside'||key.startsWith('fence-inner-'))return 'insidegate'
 if(key.startsWith('fence-')&&!['fence-khru','fence-centre','fence-pair','fence-rear'].includes(key))return 'outside'
 if(key==='fence-khru'||key==='fence-centre'||key==='fence-pair')return 'khruout'
 if(key==='fence-rear')return 'rearout'
 if(key==='door-meeting')return 'meeting14'
 if(key==='door-meeting-r')return 'meeting16'
 if(key==='door-annex')return 'rollrear'
 if(key==='ceremony-store-wide')return 'rollwide'
 if(key==='ceremony-store-narrow')return 'rollnarrow'
 if(key==='east-store')return 'eaststore'
 if(key==='khru-yen'||key==='east-plan')return 'khru'
 if(key.startsWith('oct-'))return key.split('-')[1]
 if(key.startsWith('kiln'))return 'kiln'
 if(key.startsWith('ceremony')||key.startsWith('tiju'))return key.split('-')[0]
 if(key==='dining-sink')return 'sink'
 if(key==='dining'||key==='door-dining')return 'dining'
 if(key==='small-store'||key==='door-small')return 'small'
 if(key==='store1'||key==='store2')return 's'+key.slice(-1)
 if(key==='stores'||key.startsWith('door-'))return 'stores'
 if(key==='restrooms'||key.startsWith('wc-'))return 'wc'
 if(key.startsWith('passage-'))return 'passage'
 if(['exterior','site','entrance','street','floor-plan'].includes(key))return 'entry'
 if(['front','dragon','doors','floor-steps','building'].includes(key)||key.startsWith('lion'))return 'front'
 if(['pavilion','court'].includes(key)||/^(pole-|heaven-|censers|gable|corner-)/.test(key))return 'pavilion'
 return 'hall'
}
let cells
function height(x,z){
 cells??=gunzipSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))
 const u=Math.floor((x-x0)*scale),v=Math.floor((z-z0)*scale)
 const n=u<0||u>=w||v<0||v>=h?0:cells[u+v*w]
 return !n||n===255?NaN:(n-1)*.01
}
function start(name){
 const [,x,z,angle,pitch]=places[name]
 return {x,z,yaw:angle*Math.PI/180,pitch,eye:1.6+height(x,z)}
}
const rim=Array.from({length:12},(_,i)=>[.18*Math.cos(i*Math.PI/6),.18*Math.sin(i*Math.PI/6)])
function clear(x,z,from){
 const y=height(x,z)
 if(!Number.isFinite(y)||Math.abs(y-from)>.29)return false
 for(const [u,v] of rim)if(!Number.isFinite(height(x+u,z+v)))return false
 return true
}
function advance(p,strafe,forward,dt,blocked=()=>false){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
 const travel=dt*2.05/Math.max(1,Math.hypot(strafe,forward))
 const count=Math.max(1,Math.ceil(travel/.04)),step=travel/count
 const dx=(c*strafe+s*forward)*step,dz=(s*strafe-c*forward)*step
 for(let i=0;i<count;i++){
  if(dx&&clear(p.x+dx,p.z,height(p.x,p.z))&&!blocked(p.x+dx,p.z))p.x+=dx
  if(dz&&clear(p.x,p.z+dz,height(p.x,p.z))&&!blocked(p.x,p.z+dz))p.z+=dz
 }
 const target=1.6+height(p.x,p.z)
 p.eye+=(target-p.eye)*(1-Math.exp(-dt*15))
 if(Math.abs(p.eye-target)<.001)p.eye=target
 return p.eye!==target
}
module.exports={places,nearby,start,height,clear,advance}
