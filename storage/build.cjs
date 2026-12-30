// Generate the private source model outside the web root. Use seal.cjs for distribution.
const {box,drum,layer,save,surface,art}=require('../pavilion/studio.cjs')
const {stones}=require('../pavilion/paint.cjs')
const {rooms,racks}=require('./layout.cjs')
const out=process.env.STORE_BUILD
if(!out||!out.startsWith('/tmp/'))throw Error('Set STORE_BUILD to a private temporary directory')
const q=Math.PI/2,base=.561,blue='114573',dark='0a2d49',orange='ed6c1b',edge='b54914',steel='b8c7c7'
const pieces={}
function place(shape,id,x,z,angle=0){
 ;(pieces[shape]??=[]).push({part:id,translation:[x,base,z],rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)]})
}
const b=(x,y,z,w,h,d,c,r)=>box([x,y,z],[w,h,d],c,r)
const front=(x,y,z,w,h,name)=>surface((u,v)=>[x+w*(u-.5),y+h*(.5-v),z],name,1,1,undefined,true)
const top=(x,y,z,w,h,name)=>surface((u,v)=>[x+w*(u-.5),y,z+h*(v-.5)],name,1,1,undefined,true)
const textures={stone:stones('#b7b3a9')},atlas=[['stone',null,252,252]]
function sign(key,text,w,h,bg,fg='10212b',size=.71){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#'+bg+'"/><text x="50%" y="75%" text-anchor="middle" font-family="DejaVu Sans" font-weight="bold" font-size="'+h*size+'" fill="#'+fg+'">'+text+'</text></svg>'
 textures[key]=Buffer.from(svg)
 atlas.push([key,null,w,h])
}
function unit(){
 layer('frame')
 for(const x of [-.925,.925]){
  for(const z of [-.259,.259]){
   b(x,.815,z,.048,1.63,.043,blue)
   b(x,.014,z,.067,.028,.063,dark)
   b(x,.813,z+.022,.012,1.61,.003,'265d8e')
   for(let j=1;j<29;j++)b(x,.055*j,z+.024,.008,.016,.002,dark)
  }
  for(let j=0;j<4;j++){
   b(x,.22+.409*j,0,.033,.031,.512,blue)
   if(j<3)b(x,.424+.409*j,0,.023,.028,.636,'25587b',[j%2?.67:-.67,0,0])
  }
 }
 for(let level=1;level<=4;level++){
  const y=.234+(level-1)*.409
  for(const s of [-1,1]){
   b(0,y,s*.263,1.807,.073,.036,orange)
   b(0,y-.037,s*.263,1.798,.009,.034,edge)
   for(const x of [-.876,.876]){
    b(x,y,s*.284,.04,.071,.008,'d45313')
    drum([x,y,s*.29],.008,.008,.007,steel,[q,0,0],8)
   }
  }
  for(let c=1;c<=4;c++){
   const x=(c-2.5)*.45
   b(x,y+.021,0,.447,.024,.484,level===4?'ba6836':'a65528')
   front(x,y,.282,.15,.067,'cell'+c+level)
  }
 }
}
function shelves(){
 for(const {id,x,z,yaw} of racks){
  const code=id.slice(3)
  place('frame',id,x,z,yaw)
  const label='id-'+code
  if(!pieces[label]){
   layer(label)
   b(-.798,1.552,.286,.214,.119,.012,'e2a91f')
   front(-.798,1.552,.294,.212,.117,code)
  }
  place(label,id,x,z,yaw)
  layer('plan-'+id)
  b(0,1.521,0,.448,.018,.326,'fcfbf6')
  top(0,1.532,0,.44,.31,'tag'+code)
  place('plan-'+id,id,x,z)
 }
}
function room(id,{left,right,door:[a,d],center}){
 const w=right-left
 layer('floor-'+id)
 b(center,-.006,4,w,.008,7.84,'8d8b80')
 const nearby=racks.filter(r=>r.id.startsWith(id))
 for(let j=0;j<8;j++)for(let i=0;i<6;i++){
  function pos(u,v){return [left+(i+u)*w/6+.0015-.003*u,0,.08+(j+v)*.98+.0015-.003*v]}
  surface(pos,'stone',6,6,undefined,true,(u,v)=>{
   const [x,,z]=pos(u,v)
   let k=1-.27*Math.exp(-Math.min(x-left,right-x,z-.08,7.92-z)*8)
   for(const r of nearby){
    const vertical=Math.abs(Math.sin(r.yaw))>.5
    const X=Math.max(0,Math.abs(r.x-x)-(vertical?.26:.92)),Z=Math.max(0,Math.abs(r.z-z)-(vertical?.92:.26))
    k*=1-.45*Math.exp(-6*Math.hypot(X,Z))
   }
   return k
  })
 }
 place('floor-'+id,id,0,0)
 layer('shell-'+id)
 b(center,-.087,4,w+.15,.15,7.99,'aa9980')
 const wall=(x,z,W,D,h)=>{
  b(x,h/2,z,W,h,D,'f0ddbb')
  b(x,.072,z,W+.012,.144,D+.012,'906343')
  b(x,h+.008,z,W+.005,.016,D+.005,'d1b996')
 }
 wall(center,.042,w+.146,.076,2.43)
 for(const x of [left-.038,right+.038])wall(x,4,.076,7.84,.62)
 wall((left+a)/2,7.958,a-left,.076,.39)
 wall((right+d)/2,7.958,right-d,.076,.39)
 place('shell-'+id,id,0,0)
 layer('door-'+id)
 const double=id==='S2',L=(d-a)/(double?2:1)-.035
 for(const side of double?[-1,1]:[1]){
  const x=side===1?d-.023:a+.023
  b(x,1.04,7.912-L/2,.045,2.065,L,'936641')
  for(let s of [-1,1]){
   b(x+s*.024,1.065,7.912-L/2,.007,1.8,L-.154,'af8159')
   b(x+s*.055,1,8.095-L,.037,.025,.143,steel)
  }
 }
 place('door-'+id,id,0,0)
}
function pallet(){
 layer('pallet')
 for(let x of [-.378,0,.378])b(x,.063,0,.093,.104,1.20,'855630')
 for(let i=0;i<6;i++)b(0,.127,-.5+i*.2,.87,.029,.167,'b68b5d')
 for(let side of [-1,1]){
  const z=side*.294
  b(0,.413,z,.825,.535,.573,side===1?'bd8d59':'cda16d')
  b(0,.685,z,.83,.009,.575,'d6ad7a')
  b(0,.69,z,.079,.003,.577,'957044')
  for(let x of [-.265,.265]){
   b(x,.691,z,.019,.004,.578,'534330')
   for(let k of [-1,1])b(x,.416,z+.288*k,.019,.544,.003,'534330')
  }
 }
 for(let j=0;j<3;j++)place('pallet','S2',5.861+.929*j,6.742)
 layer('large')
 top(6.788,.706,6.742,1.75,.335,'large')
 place('large','S2',0,0)
}
async function build(){
 for(let c=1;c<=4;c++)for(let l=1;l<=4;l++)sign('cell'+c+l,''+c+l,124,54,'fffdf6')
 for(const code of new Set(racks.map(r=>r.id.slice(3)))){
  sign(code,code,140,78,'ffce28')
  sign('tag'+code,code,148,104,'fcfbf6','10212b',.62)
 }
 sign('large','Large Item Area',424,81,'fff9ed','2a2926',.51)
 await art(atlas,textures,1024,96)
 unit();shelves();pallet()
 for(const [id,data] of Object.entries(rooms))room(id,data)
 save(out+'/storage.glb','M5.7.9',pieces)
}
build()
