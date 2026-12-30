// No. 06. Survey sequence IMG20261230072237 .. IMG20261230072352.
// Local +Z looks out towards the ceremony hall. Units are metres.
const {layer,box,orb,drum,lathe,rim,surface,path,art,save}=require('../pavilion/studio.cjs')
const {dragonHead,lotus,cloud}=require('../pavilion/build.cjs')
const {carving}=require('../ceremony/carving.cjs')
const {PI,cos,sin,abs,sqrt}=Math,T=PI*2,S=[-1,1]
const red='ba2322',ruby='981c1d',gold='ecab37',light='ffe4a0',pine='00624a',jade='11855f',blue='114d81',ivory='f4e7ce'
const seq=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function face(x,y,z,w,h,key,s=1){
 surface((u,v)=>[x+s*w*(u-.5),y+(.5-v)*h,z],key,1,1,undefined,s>0)
}
function side(x,y,z,w,h,key,s=1){
 surface((u,v)=>[x,y+(.5-v)*h,z-s*w*(u-.5)],key,1,1,undefined,s>0)
}
async function survey(){
 const list=[
 ['pillarL',0,114,785,[64,154,84,155,77,238,56,237]],
 ['pillarR',0,114,785,[328,156,347,156,351,242,330,241]],
 ['ridge',0,740,110,[135,75,293,75,293,88,135,88]],
 ['rock',3,585,870,[222,139,339,150,347,260,225,278]],
 ['pediment',3,1120,405,[71,60,340,70,340,147,71,128]],
 ['phoenix',4,730,1010,[150,78,284,91,275,234,149,256]],
 ['tiger',8,730,1010,[159,90,309,74,303,266,158,237]],
 ['scroll',6,1280,160,[116,92,354,97,364,136,115,133]],
 ['lanternL',7,340,280,[158,172,242,172,242,233,158,233]],
 ['lanternR',6,340,280,[189,157,276,157,276,217,189,217]],
 ['inner',12,1100,213,[0,86,329,150,336,207,0,151]],
 ['birdL',13,1200,300,[37,86,388,85,388,151,37,148]],
 ['birdR',14,1200,300,[483-400,126,384,72,390,132,83,184]],
 ['lintel',16,1270,216,[73,94,392,91,392,141,73,143]],
 ['moneyL',17,188,590,[168,77,216,75,218,183,174,184]],
 ['moneyR',18,188,590,[153,71,201,67,202,175,155,178]],
 ['lotus',21,950,950,[115,91,323,91,323,221,115,221]],
 ['stone',21,188,280,[29,143,99,143,99,270,29,270]],
 ['marble',20,392,117,[100,263,294,262,294,277,100,278]],
 ['carved',20,960,1280],
 ['inscription',20,278,356,[158,106,239,106,239,172,158,172]],
 ['pillarGold',20,161,510,[80,106,112,106,110,164,83,164]],
 ['tablet',20,325,131,[156,61,239,61,238,78,157,78]],
 ['crestBack',16,1220,284,[79,146,379,142,385,200,76,203]]
 ]
 // For geometry-only revisions reuse the same survey JPEG at original quality.
 let cached=null
 if(process.env.REUSE_TIJU){
  const b=require('fs').readFileSync(process.env.REUSE_TIJU)
  const n=b.readUInt32LE(12),d=JSON.parse(b.toString('utf8',20,20+n))
  const {byteOffset,byteLength}=d.bufferViews[d.images[0].bufferView]
  cached=b.subarray(n+28+byteOffset,n+28+byteOffset+byteLength)
 }
 await art(list.map(([name,index,...rest])=>[name,'courtref0_'+index,...rest]),{},4096,94,cached)
}
function walls(){
 layer('base')
 box([0,.028,0],[2.76,.056,2.76],'aa685e')
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
  surface((u,v)=>[.92*(i+u-.5),.057,.92*(j+v-.5)],'stone',1,1,undefined,true)
 surface((u,v)=>[.57*v*sin(u*T),.059,.64-.57*v*cos(u*T)],'lotus',80,3,(u,v)=>[.5+.5*v*sin(u*T),.5-.5*v*cos(u*T)],true)
 box([0,.102,-.69],[2.36,.09,1.25],'8c5240')
 box([0,.148,-.69],[2.36,.006,1.25],'93574c')
 layer('back')
 box([0,1.21,-1.246],[2.51,2.33,.115],ruby)
 face(0,1.104,-1.188,2.29,1.979,'b32122')
 for(let s of S){
  for(let [x,w,c] of [[1.115,.024,gold],[1.085,.037,pine],[1.059,.009,gold]]){
   box([s*x,1.216,-1.186],[w,2.14,.006],c)
   box([0,1.216+s*(x-.048),-1.186],[2*x,w,.006],c)
  }
  for(let t of S){
   for(let [a,b,w,h] of [[0,.075,.025,.15],[.075,.15,.15,.022],[.15,.075,.025,.15],[.085,.076,.115,.019]]){
    box([s*(1.088-a),1.216+t*(1.04-b),-1.18],[w,h,.009],pine)
   }
  }
  box([s*.706,1.433,-1.162],[.219,.782,.049],gold)
  face(s*.706,1.433,-1.135,.221,.782,s<0?'moneyL':'moneyR')
  layer(s<0?'left':'right')
  box([s*1.216,1.21,-.647],[.124,2.33,1.3],red)
  side(s*1.152,1.233,-.62,1.138,2.18,s<0?'phoenix':'tiger',-s)
  if(s>0)side(1.28,1.207,-.66,1.259,2.292,'rock')
  box([s*1.211,1.212,.016],[.166,2.32,.167],red)
  layer('back')
 }
 // Cut around the gold couplet at the bottom right of the photograph.
 surface((u,v)=>[-1.09+2.18*u,2.243-.415*v,-1.176],'crestBack',40,1,
  (u,v)=>[u,v*(1-.148*Math.min(1,Math.max(0,(u-.805)*32)))],true)
}
function returns(){
 // Protect the unphotographed faces with a plain red finish. Return the
 // existing stepped edging at the corners without copying painted figures.
 layer('back')
 for(let s of S){
  box([s*1.22,1.199,-1.306],[.128,2.28,.029],red)
  box([s*1.138,1.21,-1.307],[.021,2.13,.012],pine)
  box([s*1.121,1.21,-1.308],[.009,2.114,.013],gold)
  box([0,1.21+s*1.059,-1.307],[2.28,.021,.012],pine)
  box([0,1.21+s*1.043,-1.308],[2.24,.009,.013],gold)
 }
 box([0,.096,-1.318],[2.565,.076,.018],'8e3e32')
 layer('left')
 for(let s of S)for(let [w,c,d] of [[.024,pine,0],[.011,gold,.019]]){
  box([-1.282,1.21,-.679+s*(.547-d)],[.008,2.144-2*d,w],c)
  box([-1.282,1.21+s*(1.065-d),-.679],[.008,w,1.1-2*d],c)
 }
 box([-1.283,.096,-.68],[.014,.076,1.215],'8e3e32')
 layer('right')
 for(let z of [-1.291,-.04])box([1.285,1.206,z],[.014,2.29,.016],blue)
 for(let y of [.066,2.336])box([1.285,y,-.666],[.015,.014,1.265],pine)
}
function columns(){
 layer('posts')
 for(let s of S){
  const x=1.24*s,z=1.18
  drum([x,.08,z],.246,.246,.16,'c89262')
  lathe([x,0,z],[[.16,0],[.16,.231],[.18,.231],[.205,.192],[.238,.19],[.262,.239],[.287,.26],[.33,.277],[.378,.277],[.422,.258],[.457,.218],[.477,.18],[.477,0]],'ad6867')
  for(let [y,r] of [[.178,.225],[.232,.193],[.434,.24]])rim([x,y,z],r,.007,'cb8581')
  drum([x,1.308,z],.144,.144,1.688,'d2a067')
  surface((u,v)=>[x+.146*sin((u-.5)*1.27),2.008-1.435*v,z+.146*cos((u-.5)*1.27)],s<0?'pillarL':'pillarR',14,1,undefined,true)
  for(let [y,r,c] of [[.479,.16,'809283'],[2.093,.15,blue],[2.119,.16,gold],[2.14,.166,blue],[2.163,.172,gold]])drum([x,y,z],r,r,.025,c)
  lotus(x,2.248,z,.206)
 }
}
function lamps(){
 for(let s of S){
  const x=s*.58,y=2.022,z=1.135
  const pos=(u,v,d=0)=>{
   let a=(u-.5)*PI,b=(v-.5)*2.48
   return [x+(.207+d)*sin(a)*cos(b),y-.143*sin(b),z+(.207+d)*cos(a)*cos(b)]
  }
  drum([x,2.242,z],.007,.007,.16,'38241a')
  orb([x,y,z],[.205,.142,.205],'b72318',[],32,18)
  for(let t of [0,1])surface((u,v)=>{let [a,b,c]=pos(u,v);return t?[2*x-a,b,2*z-c]:[a,b,c]},s<0?'lanternL':'lanternR',28,14,(u,v)=>[.5+.461*sin(PI*(u-.5))*cos(2.48*(v-.5)),.5+.455*sin(2.48*(v-.5))],true)
  for(let i=0;i<14;i++){
   let a=T*(i+.5)/14
   path(seq(12,u=>{let b=(u-.5)*2.4;return [x+.208*sin(a)*cos(b),y+.143*sin(b),z+.208*cos(a)*cos(b)]}),.0016,'df9c4a',4,1)
  }
  for(let t of S)drum([x,y+t*.141,z],.073,.073,.027,'cfaa64')
  for(let j=-3;j<=3;j++)drum([x+.009*j,y-.209,z],.003,.004,.127+.016*cos(j*2),j%2?red:'e13c22',[],6)
 }
}

// Curved eaves and the two interior gables. Keep the longitudinal stripes on
// the underside separate from both the terracotta and the structural beams.
const pitch=t=>2.514+.576*(1-t)**1.32
function beams(){
 layer('beams')
 for(let s of S){
  if(s>0)box([0,2.356,1.192*s],[2.73,.17,.154],red)
  box([s*1.224,2.356,0],[.147,.17,2.437],red)
  face(s*.683,2.359,1.271,1.367,.152,'scroll',s)
  face(s*.566,2.359,1.113,1.133,.152,'inner',s)
  side(s*1.149,2.359,0,2.23,.164,'scroll',-s)
  surface((u,v)=>[s*1.15,2.432+(.562*(1-abs(2*u-1))+.012)*(1-v),s*(2*u-1)*1.115],s<0?'birdL':'birdR',30,3,(u,v)=>[u,1-(1-abs(2*u-1))*(1-v)],s<0)
 }
 layer('lintel')
 box([0,2.356,-1.19],[2.325,.173,.154],red)
 face(0,2.356,-1.111,2.3,.172,'lintel')
 layer('beams')
 for(let x of [-.66,.66]){
  rim([x,2.902,0],.019,.004,'9a3823',[0,0,0],16)
  box([x,2.913,0],[.027,.024,.022],ruby)
 }
 drum([0,2.975,0],.071,.071,2.396,red,[0,0,PI/2])
 lamps()
 layer('ceiling')
 for(let s of S)for(let j=0;j<29;j++){
  surface((u,v)=>[(j+u-14.5)*.104,pitch(v)-.066,s*v*1.486],j%2?'254f83':ivory,1,13,undefined,s<0)
 }
}
function roof(){
 layer('roof')
 for(let s of S){
  const P=(x,t,d=0)=>[x,pitch(t)+d,s*1.487*t]
  for(let d of [0,-.058])surface((u,v)=>P(3.09*(u-.5),v,d),d?ivory:'bd7743',1,20,undefined,d? s<0:s>0)
  box([0,2.444,1.485*s],[3.1,.144,.041],red)
  // Close both hip returns and the soffit edge.
  for(let end of S){
   surface((u,v)=>P(end*1.546,u,-.064*v),ivory,20,1,undefined,s===end)
   const cheek=(u,v)=>[end*(1.309+.226*u),2.425+.12*v,s*1.469]
   surface(cheek,'scroll',6,2)
   for(let j=0;j<3;j++)box([end*1.419,2.506+j*.024,s*1.475],[.263,.024,.061],[blue,gold,ivory][j])
  }
  // Twelve tile rolls with pointed relief aprons between them.
  for(let i=0;i<12;i++){
   let x=(i-5.5)*.275
   path(seq(17,t=>P(x,t,.016)),.057,i%2?'067858':'0a805a',10,1)
   for(let j=1;j<=10;j++){
    let t=j/10
    drum(P(x,t,.016),.061,.061,.017,pine,[PI/2+s*Math.atan(.51*(1-t)**.32),0,0],14)
    if(i<11)path([P(x+.05,t),P(x+.138,t,-.001),P(x+.226,t)],.006,'daa06c',5,1)
   }
   const z=s*1.522
   drum([x,2.525,z],.064,.064,.05,pine,[PI/2,0,0])
   rim([x,2.525,s*1.549],.054,.006,jade,[0,0,0],20)
   for(let k=0;k<6;k++)orb([x+.026*cos(k*PI/3),2.525+.026*sin(k*PI/3),s*1.549],[.018,.009,.008],jade,[0,0,k*PI/3],6,4)
   if(i<11){
    surface((u,v)=>[x+.275*u,2.494-.102*(1-abs(2*u-1))*v,s*(1.51+.014*sin(PI*u))],pine,8,2,undefined,s>0)
    for(let k=0;k<2;k++)path([[x+.025,2.489,z],[x+.1375,2.411+.025*k,z],[x+.25,2.489,z]],.006,jade,5,1)
   }
  }
  // The photographed outer east gable has a seated figure. The opposite
  // gable retains only the enamel scroll, without duplicating the portrait.
  for(let sign of S){
   surface((u,v)=>[s*(sign>0?1.304:1.15),2.269+(pitch(abs(2*u-1)*.864)-2.34)*(1-v),s*(.5-u)*2.573],ruby,32,3)
  }
  surface((u,v)=>[s*1.307,2.268+(pitch(abs(2*u-1)*.864)-2.34)*(1-v),s*(.5-u)*2.573],s>0?'pediment':'scroll',38,6,(u,v)=>{
   const x=u<.5?(.033+u*1.08):(.573+(u-.5)*.832)
   return s>0?[x,.939-(1-v)*(.225+.648*(1-abs(2*u-1)))]:[abs(2*u-1),v]
  },s>0)
  for(let t of S){
   const rail=(q,dx,dy)=>[s*(1.389+dx),pitch(q)+.032+dy+.13*(1-q)**9,t*1.502*q]
   for(let [dx,dy,r,c] of [[0,0,.089,blue],[.065,-.024,.031,ivory],[.086,0,.017,gold],[0,.066,.04,jade]]){
    path(seq(20,q=>rail(q,dx,dy)),r,c,9,1)
   }
   surface((u,v)=>rail(u,.09,.048-.086*v),'scroll',20,2)
   // Solid end cheeks behind the colour bands. The old steps were floating.
   for(let [j,c] of [blue,ivory,jade,ivory,red,pine].entries()){
    let z=1.33-.105*j
    const h=pitch(z/1.502)+.1+j*.027
    box([s*1.392,h-.041-j*.012,t*z],[.18,.1+.024*j,.144],blue)
    box([s*1.392,h,t*z],[.188,.078,.145],c)
    const outside=t*(z+.073)
    for(let e of S)box([s*1.392,h+e*.024,outside],[.159,.007,.004],j%2?pine:ivory)
    for(let e of S)box([s*1.392+.078*e,h,outside],[.007,.054,.004],j%2?pine:ivory)
   }
   surface((u,v)=>[s*(1.03+.36*u),3.053+.147*u*u+.118*(1-v),t*(.085+.662*u)],'scroll',16,3)
   for(let j=0;j<3;j++)path(seq(15,u=>[s*(1.03+.36*u),3.086+.143*u*u+j*.019,t*(.085+.662*u)]),.009,[blue,ivory,pine][j],6,1)
   box([s*1.392,3.022,t*.769],[.125,.26,.092],ivory)
   for(let j=0;j<3;j++)orb([s*1.392,3.02+j*.047,t*.821],[.021,.021,.01],gold)
  }
  face(0,3.184,.084*s,2.096,.252,'ridge',s)
  for(let [r,y,c] of [[.024,3.056,red],[.022,3.312,pine],[.011,3.288,gold]])path([[-1.05,y,.086*s],[1.05,y,.086*s]],r,c)
  for(let t of S){
   let crest=(u,v)=>[s*(1.035+.495*u),3.312+.207*u**3-(1-v)*(.252-.052*u),t*.088]
   surface(crest,'scroll',18,3)
   surface((u,v)=>[s*(1.035+.495*u),3.312+.207*u**3,(v-.5)*.175],pine,18,1)
   for(let j=0;j<3;j++)path(seq(13,u=>crest(u,1-j*.083)),.012,[jade,gold,blue][j],6,1)
  }
 }
 path(seq(30,u=>[(u-.5)*3.04,3.314+.192*abs(2*u-1)**6,0]),.039,pine,10,1)
 box([0,3.181,0],[2.091,.244,.162],pine)
 crown()
}
function crown(){
 for(let s of S){
  const T3=require('three')
  const spine=new T3.CatmullRomCurve3([
   [.354,3.747,0],[.508,3.722,-.019],[.571,3.572,-.022],[.432,3.487,.06],
   [.644,3.43,.088],[.826,3.617,0],[1,3.66,-.056],[1.171,3.51,.01],
   [1.242,3.627,.035],[1.391,3.713,0]
  ].map(([x,y,z])=>new T3.Vector3(s*x,y,z)))
  const pt=u=>spine.getPointAt(u).toArray()
  const pts=seq(62,pt)
  path(pts,pts.map((p,i)=>.084-.049*(i/62)**3),pine,12,1)
  for(let i=1;i<62;i++){
   let u=i/62,[x,y,z]=pts[i],r=.08-.049*u**3
   for(let t of S){
    for(let j=-1;j<=1;j++)orb([x,y+.54*j*r,z+t*r*(1-.18*abs(j))],[.021,.38*r,.014],j<0?'e7b143':(i+j)%2?'249658':'45b763',[0,0,s*.36],6,4)
   }
   path([[x,y+.57*r,z],[x+s*(u<.37?.094:.037),y+r+.056,z]],[.015,.001],i%2?'9e1b30':'ca3231',5,1)
  }
  dragonHead(...pt(0),-s,.59)
  for(let t of S){
   for(let j=0;j<7;j++)cloud(s*(.107+j*.195),3.379+.155*(j/6)**5,t*.048,s,.122,t)
   path([[s*.826,3.606,t*.053],[s*.685,3.474,t*.08],[s*.558,3.452,t*.109]],[.032,.022,.019],jade)
   for(let n=-1;n<=1;n++)path([[s*.558,3.452,t*.109],[s*.501,3.439+n*.026,t*.12],[s*.492,3.411+n*.025,t*.135]],[.013,.011,.001],light,5,2)
  }
  for(let n=0;n<7;n++)path([pt(1),[s*1.45,3.716+.019*n,0],[s*(1.458+.034*n),3.777+.02*n,0]],[.014,.024,.001],n%2?red:jade)
 }
 for(let j=0;j<3;j++)cloud(0,3.439+.059*j,.01,1,.088)
 orb([0,3.717,0],[.086,.086,.086],'fff4dc')
 rim([0,3.717,0],.104,.022,red,[0,0,0])
 for(let j=0;j<9;j++){
  let a=-.28+j*.464
  path([[.1*cos(a),3.717+.1*sin(a),0],[.158*cos(a+.14),3.717+.158*sin(a+.14),0],[.206*cos(a),3.717+.206*sin(a),0]],[.022,.019,.001],j%2?red:gold,6,2)
 }
}

// Trace reliefs in survey 20 (720 x 960 coordinates). The lower altar,
// vases, offering tray, tiled roofs and columns remain independent solids.
function detail(contour,x,y,z,scale=.00178,depth=.027,step=3){
 const pairs=contour.split(' ').map(Number),pts=[]
 for(let i=0;i<pairs.length;i+=2)pts.push([pairs[i],pairs[i+1]])
 const mid=(a)=>.5*(Math.min(...a)+Math.max(...a))
 const cx=mid(pts.map(p=>p[0])),cy=mid(pts.map(p=>p[1]))
 carving({loops:[pts],width:720,height:960,paint:'carved',lip:.003,depth:()=>depth,bevel:16,uvInset:2,step,
  project:(u,v,d)=>[x+(u-cx)*scale,y+(cy-v)*scale,z+d]})
}
// Atlas region 'carved' is the full 720 × 960 altar survey (07:23:49).
// Only the surfaces belonging to each piece are sampled here.
function cut(x,y,z,w,h,l,t,r,b){
 surface((u,v)=>[x+(u-.5)*w,y+(.5-v)*h,z],'carved',1,1,
  (u,v)=>[(l+u*(r-l))/720,(t+v*(b-t))/960],true)
}
function altar(){
 layer('altar')
 const stone='dfccb1'
 function slab(y,z,w,h,d){
  box([0,y,z],[w,h,d],stone)
  face(0,y,z+d/2+.001,w,h,'marble')
  for(let s of S)side(s*(w/2+.001),y,z,d,h,'marble',s)
 }
 slab(.162,-.518,1.116,.105,1.141)
 slab(.311,-.705,1.035,.2,.728)
 slab(.425,-.723,1.073,.035,.763)
 slab(.8,-1.059,.795,.72,.088)
 // Map the visible inscription around the actual figure, excluding its silhouette.
 for(let [a,b,c,d] of [[0,0,1,.462],[0,.462,.306,1],[.77,.462,1,1]]){
  surface((u,v)=>[(a+(c-a)*u-.5)*.312,1.023-(b+(d-b)*v)*.438,-1.013],'inscription',1,1,(u,v)=>[a+(c-a)*u,b+(d-b)*v],true)
 }
 face(.012,.686,-1.012,.147,.25,'bd936e')
 // Recessed panels beside the central inscription.
 for(let s of S){
  for(let [x,z,r] of [[.346,-.683,.054],[.267,-.852,.036]]){
   const p=[s*x,.756,z]
   drum(p,r,r,.624,stone)
   surface((u,v)=>[p[0]+(r+.001)*sin(T*u-PI),1.051-.581*v,z+(r+.001)*cos(T*u-PI)],'pillarGold',32,2,(u,v)=>[(u*2+.5)%1,v],true)
   for(let j=0;j<2;j++)path(seq(32,t=>[p[0]+r*sin(T*t*1.45+j*PI),.494+t*.52,z+r*cos(T*t*1.45+j*PI)]),.009,gold,6,1)
   for(let t of S)rim([p[0],.756+t*.299,z],r,.009,light)
  }
  for(let z of [-1.015,-.843,-.646]){
   box([s*.457,.488,z],[.034,.103,.036],gold)
   orb([s*.457,.551,z],[.024,.035,.024],gold)
  }
  box([s*.457,.5,-.835],[.021,.027,.365],light)
  box([s*.346,.465,-.445],[.244,.047,.084],gold)
  detail(s<0?'115 625 119 598 142 590 161 556 179 560 205 549 203 567 185 584 212 607 242 612 259 629 256 640 170 640 161 620':'468 638 485 603 504 612 530 579 507 558 534 557 552 562 575 554 587 581 609 594 608 624 585 616 550 637',s*.341,.551,-.442,.00156,.019)
  detail(s<0?'215 289 241 264 275 270 289 290 278 314 297 341 288 391 299 421 289 453 300 495 284 538 260 565 213 575 212 548 233 520 226 491 241 450 224 410 235 380 216 334 234 311':'426 290 454 265 478 273 499 298 481 315 500 343 482 383 494 430 482 450 495 491 483 511 503 548 494 563 436 567 426 533 424 489 438 451 423 403 439 383 419 352 439 313',s*.196,.772,-.579,.00191,.04)
  // Two small guardian figures on plinths and the pair of stone cups.
  box([s*.116,.462,-.717],[.053,.036,.096],'c69944')
  detail(s<0?'296 505 304 491 315 502 314 521 319 531 314 559 292 564 287 541 294 525':'402 514 413 499 423 506 430 520 424 535 428 558 400 563 397 543 402 531',s*.116,.532,-.705,.00184,.016,2)
  lathe([s*.367,.443,-.523],[[0,0],[0,.04],[.013,.048],[.062,.036],[.102,.048],[.117,.058],[.13,.055],[.13,.042],[.114,.038],[.09,.022],[.09,0]],'ebdec8',22)
  // Gilded ends of the three tiered roofs.
  for(let j=0;j<3;j++){
   const top=1.093+j*.102,edge=s*(.517-j*.111),q=-.642-j*.041
   detail(s<0?'41 251 49 241 57 256 66 238 72 253 85 250 84 274 75 285 53 285':'627 247 639 253 646 237 657 247 673 236 666 269 651 281 632 281',edge,top+.018,q,.00139,.013,3)
   for(let d of [-1,1])path([[edge,top,q],[edge+s*.035,top+.019,q+d*.016],[edge+s*.045,top+.053,q+d*.024]],[.009,.013,.001],gold,6,2)
   path([[edge,top,q],[edge-s*.04,top+.013,q-.157],[edge-s*.095,top+.08,q-.237]],.008,light)
  }
  const a=s*.46
  path([[a,1.044,-.618],[a,.931,-.618]],.003,gold)
  drum([a,.944,-.618],.032,.032,.079,ruby,[],6)
  for(let j=0;j<6;j++)drum([a+.031*sin(j*T/6),.944,-.618+.031*cos(j*T/6)],.003,.003,.08,gold,[],5)
  for(let j of S)drum([a,.944+j*.041,-.618],.04,.04,.011,gold,[],6)
  cut(a,.943,-.584,.035,.06,...(s<0?[94,326,114,360]:[604,327,625,363]))
  for(let t of S){
   orb([a+t*.031,.892,-.611],[.005,.009,.005],gold)
   path([[a+t*.031,.916,-.611],[a+t*.031,.886,-.611]],.002,light)
  }
  orb([a,.879,-.618],[.01,.012,.01],pine)
  drum([a,.838,-.618],.004,.011,.067,red)
 }
 for(let j=0;j<3;j++){
  const n=9-2*j,y=1.064+.102*j,z=-.595-.041*j,w=.057*n
  slab(y-.015,(z-1.12)/2,w*1.96,.044,1.12+z)
  if(j)slab(y-.076,(z-1.15)/2-.065,w*1.85,.084,.99+z)
  for(let i=-n;i<=n;i++){
   let x=i*.057
   box([x,y-.002,(z-1.11)/2],[.058,.027,z+1.11],'c9b49d')
   path([[x,y+.053,-1.112],[x,y+.018,z-.134],[x,y+.014,z]],.025,'e8d6bf',10,2)
   orb([x,y+.01,z],[.025,.025,.009],ivory)
   if(i<n){
    const a=x+.0285
    surface((u,v)=>[a+(u-.5)*.051*(1-.74*v),y-.005-.031*v,z+.003+.004*sin(PI*u)],'deb054',4,2,undefined,true)
    for(let k=-1;k<=1;k++)path([[a+k*.015,y-.009,z+.008],[a+k*.004,y-.032,z+.007]],.0017,light,4,1)
   }
  }
 }
 box([0,1.194,-.626],[.267,.104,.102],'a17b3e')
 face(0,1.194,-.574,.251,.093,'tablet')
 detail('253 272 286 264 301 268 318 258 343 262 384 262 420 257 457 271 464 299 434 343 274 342 270 310',0,1.003,-.545,.00174,.019)
 detail('158 102 182 81 198 50 216 44 259 52 237 32 279 45 299 30 319 44 354 30 390 43 413 28 450 46 476 32 462 56 502 45 527 59 533 86 553 100 524 134 505 145 206 145 176 131',0,1.412,-.819,.00186,.035,2)
 box([0,1.317,-.838],[.619,.033,.119],gold)
 orb([0,1.461,-.783],[.021,.023,.012],red)
 // The photographed seated figure, pedestal and tea cups.
 drum([0,.469,-.749],.055,.047,.054,gold)

 detail('344 440 373 440 376 456 388 473 386 490 393 513 387 532 377 536 386 548 350 550 336 546 342 534 329 531 333 505 331 473 342 461',0,.618,-.749,.00223,.055,1.5)
 box([0,.453,-.52],[.165,.021,.093],'80271a')
 for(let i=-1;i<=1;i++)for(let j of S){
  drum([i*.046,.479,-.52+j*.022],.019,.014,.031,ruby,[],12)
  drum([i*.046,.495,-.52+j*.022],.016,.016,.002,'521c11',[],12)
 }
}
function offerings(){
 layer('offerings')
 for(let s of S){
  let x=s*.382
  lathe([x,.215,-.171],[[0,0],[0,.062],[.016,.067],[.029,.054],[.05,.042],[.07,.045],[.122,.067],[.179,.078],[.202,.074],[.229,.049],[.253,.046],[.267,.049],[.284,.08],[.298,.074],[.301,.052],[.282,.043],[.238,.035],[.231,0]],'ece4db')
  for(let [y,r] of [[.024,.059],[.232,.049]])rim([x,.215+y,-.171],r,.004,gold)
 }
 const z=-.142
 lathe([0,.215,z],[[0,0],[0,.077],[.019,.084],[.051,.109],[.092,.127],[.123,.126],[.126,.113],[.093,.1],[.093,0]],'c68b34')
 for(let [y,r] of [[.324,.126],[.233,.084]])rim([0,y,z],r,.006,gold)
 drum([0,.327,z],.117,.115,.008,'b7aba2')
 // Keep the ash bed and the red sticks visible inside the brass rim.
 surface((u,v)=>[.127*sin(2.38*(u-.5)),.307-.062*v,z+.127*cos(2.38*(u-.5))-.014*v**2],
  'carved',24,4,(u,v)=>[(309+123*u)/720,(767+33*v)/960],true)
 for(let j=0;j<25;j++){
  let x=.076*sin(j*9),q=z+.062*cos(5*j)
  path([[x,.33,q],[x*1.1,.356+.082*(j%6)/5,q+.009]],.0022,j%3?red:'6a4e38',5,1)
 }
 for(let s of S){
  path([[s*.033,.323,z],[s*.072,.479,z],[s*.16,.572,z]],.0025,gold)
  for(let j=0;j<13;j++){
   let k=j/13
   path([[s*(.072+.081*k),.479+.088*k,z],[s*(.091+.085*k),.51+.086*k,z],[s*(.11+.105*k),.577+.034*k,z]],.0012,pine,4,2)
  }
  for(let [i,c] of ['195c52','998340','184073'].entries())orb([s*.154,.582,z+i*.006],[.032-i*.008,.052-i*.013,.009],c,[0,0,-s*.52])
  // Brocade tapers from the pair of peacock feathers into the ash.
  const flag=(u,v)=>[s*(.036+.073*(u-.5)*v+.048*(1-v)),.486-.109*v,z+.019+.006*sin(7*u)]
  surface(flag,'carved',12,5,(u,v)=>[(s<0?304+38*v-(u-.5)*42*v:419-29*v+(u-.5)*43*v)/720,(621+68*v)/960],s>0)
  for(let u of [0,1])path(seq(8,v=>flag(u,v)),.002,light,5,1)
  for(let j=0;j<6;j++){
   let [x,y,q]=flag((j+.5)/6,1)
   path([[x,y,q],[x+.003*sin(j),y-.022,q]],.0014,j%2?red:gold,4,1)
  }
 }
}
async function build(){
 await survey()
 walls();returns();columns();beams();roof();altar();offerings()
 save('dist/tiju.glb','M5.7.3')
}
build()
