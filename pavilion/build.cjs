const {layer,box,orb,drum,lathe,rim,surface,path,save}=require('./studio.cjs')
const {PI,cos,sin,abs,sqrt}=Math,tau=2*PI,half=PI/2
const S=[-1,1],red='b51f23',deep='781a24',gold='edaf3e',butter='ffe293',azure='1783b0',navy='113f52',jade='087947',pine='075442',pink='c48978',coal='322422'
const span=4,b=span/2,road=1,shrine=-1
const base=[0,.003,0]
function plane(p,w,h,s,c,side=false){
 surface((u,v)=>[p[0]+(side?0:s*w*(u-.5)),p[1]+h*(.5-v),p[2]-(side?s*w*(u-.5):0)],c,1,1,undefined,true)
}
function floor(x,y,z,w,d,c){
 surface((u,v)=>[x+w*(u-.5),y,z+d*(v-.5)],c,1,1,undefined,true)
}
function round(x,y,z,r,c){
 surface((u,v)=>[x+r*v*cos(u*tau),y,z+r*v*sin(u*tau)],c,64,1,(u,v)=>[.5+.5*v*cos(u*tau),.5+.5*v*sin(u*tau)])
}
function court(){
 layer('court')
 box([0,-.061,-4],[29,.119,24],'b8a58f')
 for(let i=-14;i<=14;i++)for(let j=-16;j<8;j++)floor(i,0,j+.5,.996,.996,'sky')
 const bronze='9f5f4e'
 for(let s of S){
  box([14.22*s,.003,-4],[.16,.004,23.53],bronze)
  for(let x of [-8.8,8.8])for(let z of [-12.4,-2.12,5.15])if(s===1) round(x,.009,z,1.95,'lotus')
  box([0,.003,-4+s*11.74],[28.6,.004,.15],bronze)
  for(let t of [1.13,1.85,2.36]){
   box([s*t,.003,-4],[.055,.004,23.5],bronze)
   box([0,.003,-7.07+s*t],[28.4,.004,.055],bronze)
  }
  for(let i=0;i<30;i++)floor(1.5*s,.006,-15.7+.39+i*.78,.3,.78,'trim')
  for(let i=0;i<36;i++)floor(-13.84+.395+i*.77,.006,-7.07+s*1.5,.77,.29,'trim')
 }
 for(let r of [5.22,5.53])rim([0,.002,-7.07],r,.022,bronze,[half,0,0],112)
 round(0,.015,-7.07,2.57,'lotus')
 layer('base')
 box([0,.058,1],[5.02,.1,6.15],pink)
 for(let x=-2;x<=2;x++)for(let j=0;j<6;j++)floor(x,.109,-1.55+j,1,1.001,'stone')
 round(0,.113,-.92,.78,'floor')
}
function lotus(x,y,z,r){
 drum([x,y,z],r*.86,r*.59,r, gold)
 for(let ring=0;ring<2;ring++)for(let i=0;i<9;i++){
  let a=(i+ring/2)*tau/9
  surface((u,t)=>{
   let q=a+(u-.5)*.83*(.28+.72*sin(t*PI)**.55),l=r*(.55+.44*sin(t*2.23)-.13*ring+.06*sin(u*PI))
   return [x+l*sin(q),y+r*(t-.61+ring*.29),z+l*cos(q)]
  },(i+ring)%2?gold:'ffcd57',4,4)
 }
}
function posts(){
 layer('columns')
 for(let s of S)for(let t of S){
  let x=b*s,z=b*t
  lathe([x,0,z],[[.1,0],[.1,.28],[.145,.29],[.195,.245],[.238,.276],[.293,.342],[.356,.35],[.418,.33],[.45,.265],[.46,.17],[.46,0]],'9a6258')
  rim([x,.195,z],.26,.013,pink)
  drum([x,1.55,z],.171,.179,2.19,'dba862')
  for(let [h,r,c] of [[.47,.186,'bf8551'],[2.55,.18,azure],[2.593,.196,gold],[2.634,.203,'18a499']])drum([x,h,z],r,r,.045,c)
  lotus(x,2.784,z,.285)
  let id=t===road?(s===1?0:1):(s===1?3:2)
  surface((u,v)=>{let a=(u-.5)*1.03
   return [x+t*.182*sin(a),2.493-v*1.965,z+t*.182*cos(a)]},'post'+id,12,1,undefined,true)
 }
}
function cloud(x,y,z,s,r,c='1e98c2'){
 const face=typeof c==='number'?c:1
 if(typeof c==='number')c='1e98c2'
 orb([x,y,z],[r*.95,r*.54,r*.55],c,[],10,6)
 orb([x+s*r*.56,y+r*.17,z],[r*.5,r*.47,r*.5],c,[],9,6)
 let points=Array.from({length:12},(_,i)=>[x+s*r*(.54-i*.038)*cos(.63*i),y+r*(.46-i*.035)*sin(.63*i),z+face*r*.56])
 path(points,r*.058,'81dacf',5,1)
}
function mouth(x,y,z,a,k=1){
 let point=(u,v,w)=>[x+k*(u*cos(a)+w*sin(a)),y+k*v,z+k*(w*cos(a)-u*sin(a))]
 let ball=(p,d,c)=>orb(point(...p),d.map(j=>j*k),c,[0,a,0])
 let curl=(pts,r,c)=>path(pts.map(p=>point(...p)),r.map(v=>v*k),c,7,2)
 ball([0,0,0],[.19,.155,.24],'955022')
 for(let s of S){
  for(let n=0;n<5;n++)curl([[s*.144,.03-.036*n,.125],[s*.208,.03-.032*n,-.048],[s*.17,.135-.064*n,-.276]],[.012,.056,.002],n%2?pine:'459e36')
  ball([s*.14,.055,.104],[.054,.05,.045],butter);ball([s*.156,.06,.134],[.031,.028,.031],coal)
  curl([[s*.056,.072,.19],[s*.144,.119,.13],[s*.2,.137,-.014]],[.009,.026,.006],gold)
 }
 ball([0,-.045,.166],[.173,.09,.174],deep)
 ball([0,.058,.178],[.166,.068,.15],gold)
 ball([0,-.113,.175],[.163,.041,.12],gold)
 for(let i=-4;i<=4;i++)for(let s of S)ball([i*.03,s*.046-.036,.305-.0025*i*i],[.016,.016,.015],'fff0d0')
}
function beams(){
 layer('beams')
 for(let t of S){
  box([0,3.093,t*b],[4.18,.39,.195],red)
  box([t*b,3.096,0],[.195,.396,4.18],red)
  plane([0,3.094,t*(b-.1)],3.84,.36,-t,t===road?'in1':'in2')
  plane([t*(b-.1),3.09,0],3.85,.355,-t,t===1?'birds':'fruit',true)
  plane([t*(b+.1),3.09,0],3.83,.352,t,t===1?'end':'end2',true)
  if(t===road)plane([0,3.09,b+.1],3.86,.35,1,'street')
  else {
   plane([0,3.09,-b-.1],1.78,.36,-1,'name')
   for(let s of S)plane([1.411*s,3.09,-b-.1],1,.354,-s,'bird')
  }
  for(let h of [2.914,3.275]){
   box([0,h,t*b],[4.29,.02,.21],gold)
   box([t*b,h,0],[.212,.02,4.29],navy)
  }
  for(let s of S){
   box([s*b,3.073,2.226*t],[.28,.32,.482],red)
   box([2.226*s,3.073,t*b],[.49,.32,.28],red)
   mouth(s*b,3.068,t*2.453,t===1?0:PI,.91)
   mouth(2.465*s,3.068,t*b,s*half,.92)
  }
  drum([0,3.615,1.022*t],.105,.105,4.21,'aa2120',[0,0,half])
 }
 box([0,3.975,0],[4.07,.245,.195],red)
 for(let s of S)for(let t of S)plane([s*.966,3.98,t*.099],1.933,.183,t,s*t===1?'center2':'center1')
}
function underside(){
 layer('ceiling')
 for(let s of S){
  for(let i=0;i<28;i++)surface((u,v)=>[-2.43+(i+u)*4.86/28,4.145-.418*v*2.18,s*v*2.18],'stripe')
  for(let t of S){
   let x=s*(t===1?1.973:2.018)
   surface((u,v)=>{
    let z=s*(t===1?1:-1)*(u-.5)*4.03
    return [x,3.28+(1-v)*(.87-.411*abs(z)),z]
   },t===1?(s===1?'side2':'side1'):navy,28,1,(u,v)=>[u,1-(1-v)*(1-.83*abs(2*u-1))],true)
  }
 }
}

function flower(x,y,z,r,c){
 for(let n=0;n<7;n++){
  let q=tau*n/7
  orb([x+.54*r*sin(q),y+.54*r*cos(q),z],[r*.27,r*.51,r*.25],c,[0,0,-q],8,5)
 }
 orb([x,y,z],[.38*r,.38*r,.34*r],gold,[],9,6)
}
function plume(x,y,z,s,k){
 for(let n=0;n<5;n++){
  let pts=[[0,0],[.27,.06],[.45,.35],[.46-.09*n,.56+.04*n],[.46-.111*n,.43+.092*n]]
   .map(([a,b])=>[x+s*k*a,y+k*b,z+n*.012])
  path(pts,[.057,.064,.052,.041,.008].map(j=>j*k),[gold,jade,'bd3541','179997',navy][n],7,4)
  flower(...pts[4],k*(n===4?.116:.106),[gold,'d44c23',gold,'ea7d2e','dc3929'][n])
 }
}
// The left side is beside the heaven pole when entering from the street.
// Sample each side in its own camera space. A station gives the top and
// bottom of a strip, from left to right as viewed from outside that gable.
function gable(s,ridge){
 const left=s<0
 const key=left?'peakLeft':'peakRight'
 const stations=left?[
  [-1,311,637,312,642],[-.63,312,574,316,640],[-.44,330,543,322,641],
  [-.37,335,504,339,646],[-.25,354,440,367,664],[-.16,371,392,400,706],
  [-.08,387,340,429,759],[0,408,307,459,794],
  [.14,475,337,533,759],[.28,550,355,613,716],[.43,624,374,683,656],
  [.62,720,389,753,594],[.8,803,403,840,516],[1,892,424,896,427]
 ]:[
  [-1,94,368,94,370],[-.82,186,340,202,381],[-.56,348,274,397,396],
  [-.27,533,191,569,412],[0,680,118,707,419],[.26,817,218,845,433],
  [.55,970,327,996,446],[.83,1110,418,1123,458],[1,1191,464,1191,465]
 ]
 function coords(u,v){
  let t=u*2-1,index=stations.findIndex(row=>row[0]>=t)
  let a=stations[Math.max(0,index-1)],b=stations[index],q=(t-a[0])/(b[0]-a[0]||1)
  let value=k=>a[k]+q*(b[k]-a[k])
  let x=value(1)*(1-v)+value(3)*v,y=value(2)*(1-v)+value(4)*v
  // In the central portrait use the actual surface height as the vertical
  // coordinate, to keep eyes and lettering level below both roof slopes.
  const z=1.69*t
  const dy=(ridge(0)-.057-(ridge(z)-.057)*(1-v)-(3.738+.253*(abs(z)/2.62)**5)*v)/(ridge(0)-.057-3.738)
  const mix=(a,b,f)=>a+(b-a)*Math.min(1,Math.max(0,f))
  if(left){
   let offset= t<0 ? (t>-.125?550*t:-68.75+(t+.125)*244) : t*563
   let px=421+offset+dy*28,py=313+dy*468-t*145
   if(t<-.22){
    const w=Math.min(1,(-t-.22)/.115)
    px=mix(px,x,w)
    py=mix(py,y,w)
    if(t<-.39){
     const k=(-.39-t)/.06
     px=mix(px,314+5*v+4*(1+t),k)
     py=mix(py,578+41*v+12*(-t),k)
    }
   }
   py=Math.min(py,value(4),649+Math.max(0,px-358)*1.32)
   x=mix(px,x,(t-.106)/.247)
   y=mix(py,y,(t-.106)/.247)
  }else{
   let central=Math.min(1,Math.max(0,(.58-Math.abs(t))/.39))
   x=mix(x,685+t*754,central)
   y=mix(y,Math.max(value(2),115+dy*307+t*50),central)
  }
  return left?[x/1050,y/868.7]:[x/1320,y/520]
 }
 // Follow the bottom of the rake moulding and stop behind the tile caps.
 const halfWidth=1.69
 const point=(u,v)=>{
  const z=s*(.5-u)*2*halfWidth
  const top=ridge(z)-.057, bottom=3.738+.253*(abs(z)/2.62)**5
  return [s*2.438,top+(bottom-top)*v,z]
 }
 surface(point,key,132,24,coords,true)
 surface((u,v)=>{let z=(.5-u)*s*5.21;return [s*2.429,3.358+(1-v)*(ridge(z)-3.36),z]},navy,64)
}
function roof(){
 layer('roof')
 function height(x,z){let q=abs(z)/2.63;return 3.375+.986*(1-q)**2+.165*(1-q)+(.18+.26*q)*(abs(x)/2.67)**6+.117*q**9}
 for(let s of S){
  const row=(x,q,d=0)=>[x,height(x,q*2.63)+d,s*q*2.63]
  surface((u,v)=>row((u-.5)*5.34,v),'b85629',36,24,undefined,s>0)
  surface((u,v)=>row((u-.5)*5.34,v,-.09),'9b251f',28,14,undefined,s<0)
  for(let i=0;i<=26;i++){
   let x=(i-13)*.202
   path(Array.from({length:14},(_,j)=>row(x,j/13)),.065,i%3?'dc8641':'eea454',9,2)
   let y=height(x,2.63)
   drum([x,y,s*2.635],.081,.081,.075,'f8b865',[half,0,0],16)
   surface((u,v)=>[x+s*.08*v*cos(u*tau),y+.08*v*sin(u*tau),s*2.674],'tile',18,1,(u,v)=>[.5+v*.5*cos(tau*u),.5-v*.5*sin(tau*u)])
   if(i<26){
    let h=height(x+.101,2.63)
    surface((u,v)=>[x+.202*u,h-.111*v*sin(u*PI),2.652*s],'d88a44',10)
   }
  }
  // Small return at the bottom corners of the fascia.
  for(let t of S)surface((u,v)=>[s*2.461,3.28+v*(.17+.2*u),t*(2.089+.491*u)],deep)
  for(let j=1;j<10;j++)path(Array.from({length:21},(_,i)=>row((i-10)*.263,j/10,.002)),.009,'a5592a',5,1)
  for(let z of [2.61,2.49]){
   surface((u,v)=>{
    let x=(u-.5)*5.34
    return [x,height(x,2.63)-.064-v*.204,s*z]
   },deep,48)
  }
  for(let n=0;n<3;n++){
   surface((u,v)=>{let x=s*((u+n)/3-.5)*5.32;return[x,height(x,2.63)-.103-v*.146,s*2.618]},'scroll',18,1,undefined,true)
  }
  for(let offset of [-.082,-.259])path(Array.from({length:35},(_,i)=>row((i-17)*2.66/17,1,offset)),.016,offset<-.1?red:butter,7,1)
  surface((u,v)=>{
   let x=(u-.5)*5.34
   return [x,height(x,2.63)-.27,s*(2.48+v*.14)]
  },red,36)
  // Painted gable above the short eaves at either end.
  let ridge=z=>height(2.42,z)-.061
  gable(s,ridge)
  surface((u,v)=>[s*(2.001+.48*u),3.31+.11*u,(v-.5)*4.98],deep)
  for(let i=0;i<2;i++){
   let t=i===0?1:-1
   surface((u,v)=>[(u-.5)*4.891,3.29+.041*v,t*(2.04+v*.494)],deep)
  }
  for(let t of S){
   for(let offset of [0,.077,.113]){
    path(Array.from({length:15},(_,j)=>[s*2.46,ridge(j*2.43/14)+offset+.086*(j/14)**8,t*j*2.43/14]),offset===0?.063:.029,offset===0?jade:offset<.09?gold:red,7,2)
   }
  }
  for(let n=0;n<2;n++)surface((u,v)=>{
   let z=(.5-(u+n)*.5)*5.23*s
   return [s*2.454,3.59-.187*v+.26*(abs(z)/2.62)**5,z]
  },'scroll',20,1,undefined,true)
  for(let n=0;n<24;n++){
   let z=(n-11.5)*.22, y=3.614+.253*(abs(z)/2.62)**5
   // Tuck the last barrel below the terminal leaf on both ends.
   const end=n===0||n===23
   path([[s*(end?2.512:2.37),y+(end?-.045:.086),z],[s*(end?2.59:2.52),y+.014,z],[s*2.667,y+.044,z]],.063,'da853d',8,2)
   drum([s*2.671,y+.044,z],.083,.083,.052,'efaa5c',[0,0,half],14)
  }
  // Close the void between the ridge cap and the two tile beds.
  for(let j=0;j<3;j++)surface((u,v)=>{
   let x=s*((u+j)/3-.5)*4.99
   return [x,4.69+.279*(x/2.5)**6-v*.219,s*.139]
  },'scroll',16,1,undefined,true)
  for(let off of [0,.115,.18])path(Array.from({length:29},(_,j)=>{let x=(j-14)*.179;return[x,4.534+.307*(x/2.51)**6+off,.06*s]}),off===0?.104:.045,off===0?jade:off<.13?navy:gold,10,2)
 }
 for(let s of S)plume(s*2.023,4.809,0,s,.73)
}
function dragonHead(x,y,z,s,k,angle=0){
 let P=(u,v,w)=>[x+s*k*u*cos(angle)+k*w*sin(angle),y+v*k,z-s*k*u*sin(angle)+k*w*cos(angle)]
 let ball=(u,v,w,d,c,r=0)=>orb(P(u,v,w),d.map(j=>k*j),c,[0,angle,r*s],12,7)
 let stroke=(points,r,c,N=7)=>path(points.map(q=>P(...q)),r.map(q=>q*k),c,N,3)
 for(let t of S){
  for(let n=0;n<7;n++){
   let h=.204-n*.056
   stroke([[-.02,h*.56,t*.079],[-.225,h,t*.131],[-.36,h+.06,t*.102],[-.34-.155*sin(n*PI/6),h+.134-.023*n,t*.069]],[.041,.055,.033,.001],n%2?jade:pine)
  }
  stroke([[-.07,.114,t*.067],[-.21,.216,t*.11],[-.28,.3,t*.128],[-.381,.315,t*.16]],[.039,.027,.018,.002],gold)
  stroke([[-.218,.22,t*.117],[-.216,.316,t*.14],[-.235,.38,t*.15]],[.021,.018,.003],butter)
 }
 ball(0,0,0,[.19,.158,.144],'b87328');ball(.18,-.06,0,[.15,.059,.115],deep,-.11)
 ball(.137,-.121,0,[.182,.04,.097],'d47e22',-.16)
 ball(.178,.049,0,[.164,.064,.115],gold,.05)
 for(let t of S){
  ball(.072,.066,t*.12,[.056,.045,.032],butter)
  ball(.09,.064,t*.148,[.021,.027,.014],coal)
  ball(.096,.074,t*.159,[.006,.008,.005],'ffffff')
  stroke([[.178,.076,t*.09],[.047,.137,t*.126],[-.073,.186,t*.12],[-.14,.229,t*.14]],[.019,.042,.027,.001],red)
  ball(.294,.089,t*.07,[.052,.04,.05],'bb5422')
  ball(.318,.103,t*.092,[.022,.015,.021],coal)
  for(let j=0;j<6;j++)stroke([[.097+.039*j,-.004,t*.092],[.108+.039*j,-(j===4?.08:.039),t*.102]],[.018,.002],butter,5)
  stroke([[.259,.052,t*.116],[.36,.021,t*.18],[.407,.184,t*.209],[.335,.242,t*.233],[.296,.224,t*.237]],[.011,.009,.007,.006,.001],butter)
  for(let j=0;j<3;j++)stroke([[.18-j*.047,-.128,t*.051],[.149-j*.064,-.203,t*.064],[.08-j*.078,-.246,t*.044]],[.021,.016,.001],jade)
 }
}
function crown(){
 layer('roof')
 for(let s of S){
  // Two sinuous gilt dragons facing the pearl. Scales follow the normal to the coil.
  let pt=u=>[s*(.518+u*1.66+.035*sin(4*PI*u)),5.105+.125*(1-u)**4+.19*cos(4*PI*u+.795)+.092*u,.068*sin(3*tau*u)]
  const pts=Array.from({length:61},(_,i)=>pt(i/60))
  path(pts,pts.map((p,i)=>.136-.083*(i/60)**3),'cb832d',12,1)
  for(let i=1;i<60;i++){
   let q=i/60,[x,y,z]=pt(q),r=.127-.08*q**3
   for(let t of S)orb([x,y,z+t*r*.99],[.042,.069,.027],i%3?gold:'ffcf67',[0,0,s*.28],6,4)
   if(i%2===0)path([[x,y+r*.64,z],[x+s*.042,y+r+.081,z]],[.035,.001],i%4?'a02127':'257959',5,1)
  }
  dragonHead(...pt(0),-s,.87)
  for(let t of S)for(let j=0;j<7;j++)cloud(s*(.19+j*.293),4.804+.096*(j/5)**3,t*.108,s,.187,t)
  for(let n=0;n<6;n++)path([[s*2.15,5.317,0],[s*2.21,5.338+n*.023,0],[s*(2.22+.032*n),5.52-n*.034,0]],[.022,.038,.002],n%2?pine:jade)
  for(let t of S){
   path([[s*1.044,5.085,t*.055],[s*.948,4.931,t*.127],[s*.754,4.948,t*.18]],[.061,.045,.027],gold)
   for(let n=-1;n<=1;n++)path([[s*.769,4.943,t*.172],[s*.693,4.925+n*.047,t*.198],[s*.68,4.897+n*.04,t*.211]],[.024,.018,.001],butter,6,2)
  }
 }
 orb([0,5.21,0],[.125,.125,.125],'fff5d6')
 rim([0,5.21,0],.151,.034,red,[0,0,0])
 for(let i=0;i<11;i++){let a=i*.45-.64;path([[.15*cos(a),5.21+.15*sin(a),0],[.24*cos(a+.13),5.21+.24*sin(a+.13),0]],[.038,.001],i%2?gold:red,5,1)}
 for(let t of S)for(let i=-1;i<=1;i++)flower(.158*i,4.86+.065*(1-abs(i)),.242*t,.122,i?'ffb12d':'d62f35')
}
function furnishings(){
 layer('offerings')
 // The carved, upturned altar table faces the main hall.
 for(let s of S){
  for(let t of S){
   let x=s*1.46,z=-1.13+t*.5
   path([[x,.116,z],[x+.041*s,.193,z],[x+.088*s,.49,z],[x+.124*s,.808,z],[x,.99,z]],[.057,.052,.068,.097,.105],red,9,4)
   box([x,.136,z],[.145,.051,.135],red)
  }
  box([s*1.508,.324,-1.13],[.091,.096,1.01],deep)
  box([0,.945,-1.13+s*.516],[3.04,.194,.089],red)
  surface((u,v)=>[s*(u-.5)*2.96,.999-v*.14,-1.13+s*.563],'desk',1,1,undefined,true)
  for(let j=0;j<4;j++)orb([s*(.175+j*.383),.871,-1.13],[.233,.082,.505],red,[],12,5)
  path([[s*1.43,1.059,-1.13],[s*1.619,1.146,-1.13],[s*1.734,1.287,-1.13]],.065,red)
  surface((u,v)=>[s*(1.423+.369*u),1.056+.258*u**1.7,-1.749+1.237*v],red,12)
  for(let t of S)path([[s*1.418,1.055,-1.13+t*.62],[s*1.563,1.108,-1.13+t*.62],[s*1.796,1.311,-1.13+t*.62]],[.012,.045,.05],gold)
 }
 box([0,1.043,-1.13],[3.15,.073,1.25],gold)
 box([0,1.086,-1.13],[3.015,.018,1.224],'523d34')
 drum([0,1.28,-1.164],.24,.205,.38,red)
 flower(0,1.324,-1.403,.139,'e94638')
 // Central terrazzo plinth
 box([0,.603,.748],[1.844,.986,1.289],'daad70')
 plane([0,.603,1.395],1.697,.866,1,'ducks')
 plane([0,.603,.1],1.702,.88,-1,'qilin')
 for(let s of S)plane([s*.924,.599,.748],1.18,.871,s,s<0?'hens':'pine',true)
 box([0,1.11,.748],[1.891,.07,1.351],'dcae73')
 floor(0,1.146,.748,1.793,1.27,'sky')
 round(0,1.148,.748,.522,'lotus')
 for(let s of S){
  box([0,1.149,.748+s*.622],[1.778,.004,.022],navy)
  box([s*.883,1.149,.748],[.022,.004,1.267],navy)
  box([.732*s,1.244,1.089],[.064,.192,.248],coal)
  lathe([s*.716,1.149,1.137],[[0,.065],[.47,.022],[.512,.035],[.59,.001]],'72392c')
 }
 box([0,1.305,1.15],[1.471,.114,.088],'743a30')
 for(let i=-5;i<=5;i++)drum([i*.123,1.247,1.14],.012,.012,.195,coal,undefined,8)
 lathe([0,1.145,.673],[[0,.219],[.041,.247],[.068,.205],[.096,.213],[.16,.33],[.24,.411],[.366,.427],[.417,.386],[.455,.415],[.467,.355],[.415,.34]],'825032',56)
 for(let h of [1.241,1.584,1.612])rim([0,h,.673],h>1.3?.401:.218,.011,gold)
 drum([0,1.579,.673],.365,.347,.012,'a8a292')
 surface((u,v)=>{let a=(u-.5)*1.23;return[-.432*sin(a),1.523-.118*v,.673-.432*cos(a)]},'bowl',18)
 for(let n=0;n<18;n++){
  let a=tau*n/18
  orb([.346*cos(a),1.329,.673+.346*sin(a)],[.068,.117,.04],gold,[0,half-a,0],8,4)
 }
 for(let s of S){
  rim([s*.438,1.431,.675],.111,.028,gold,[0,0,0])
  orb([s*.416,1.473,.668],[.093,.089,.09],gold)
  for(let j=-2;j<=2;j++)orb([s*.455,1.492+j*.032,.677],[.049,.022,.056],butter,[],7,4)
  let a=s*.129
  path([[a,1.58,.62],[a*1.43,2.143,.652],[a*2.121,2.336,.71]],[.031,.037,.005],gold)
  for(let j=0;j<6;j++)flower(a*1.2+j*a*.106,1.72+.102*j,.599,.061,j%2?gold:'bd2643')
 }
 for(let j=-4;j<=4;j++)path([[j*.017,1.565,.628],[j*.049,2.231+.1*sin(j*5),.64]],.005,'93552a',5,1)
 box([0,1.176,.244],[.348,.036,.174],red)
 for(let i=-1;i<=1;i++)lathe([i*.108,1.19,.242],[[0,.024],[.083,.043],[.083,.035],[.033,.021]],deep,14)
 // Four suspended lanterns
 layer('beams')
 for(let s of S)for(let t of S){
  if(t===shrine){
   // Looking out from the shrine, +X appears on the left. Both faces read upright.
   const x=1.50*s,z=-2.285,y=2.542
   drum([x,2.911,z],.0035,.0035,.182,coal)
   for(const side of S){
    surface((u,v)=>{
     const a=(u-.5)*PI,f=1-2*v,r=.265*(1-.978*f**6)**.28
     return [x+side*r*sin(a),y+.29*f,z+side*r*cos(a)]
    },side*s<0?'parents':'peace',64,48,undefined,true)
    drum([x,y+side*.291,z],.095,.095,.012,'91382a')
    rim([x,y+side*.29,z],.095,.005,'a83a2a')
    rim([x,y+side*.299,z],.058,.003,'bf8252')
   }
   continue
  }
  let x=s*1.702,z=t*2.285,y=2.526
  drum([x,2.821,z],.008,.008,.285,coal)
  orb([x,y,z],[.216,.232,.216],'bd2821',[],28,16)
  for(let j=0;j<14;j++){
   let a=j*tau/14
   path(Array.from({length:9},(_,j)=>[x+sin(a)*.217*sin(j*PI/8),y+.232*cos(j*PI/8),z+cos(a)*.217*sin(j*PI/8)]),.0026,gold,4,1)
  }
  for(let i of S)drum([x,y+i*.223,z],.094,.094,.044,gold)
  for(let i=-2;i<=2;i++)drum([x+.012*i,2.192,z],.006,.008,.211,gold,undefined,6)
  flower(x,y,z+t*.218,.104,gold)
 }
}
function mast(){
 layer('mast')
 const X=-4.18,H=11.04,D=.98
 box([X,.073,D],[1.33,.143,2.88],'995550')
 box([X,.163,D],[1.216,.057,2.76],'d8b576')
 floor(X,.195,D,1.055,2.589,'stone')
 for(let t of [-1,0,1]){
  let z=D+.934*t,r=t?.169:.289,h=t?2.36:H
  drum([X,(h+.193)/2,z],r*.93,r,h-.193,'c2252e')
  for(let j=0;j<8;j++){
   let ang=j*PI/4
   path(Array.from({length:8},(_,n)=>[X+r*1.02*sin(ang+n*.116),.196+r*.9*sin(n*PI/7),z+r*1.02*cos(ang+n*.116)]),.025,'1d9081',7,1)
  }
  // Project the photographed enamel on the three separate columns.
  function panel(a,w,h0,h1,key){
   surface((u,v)=>{
    let q=a+(u-.5)*w,yy=h1-v*(h1-h0),rad=r*(1-.07*(yy-.193)/(h-.193))+.0029
    return [X+rad*sin(q),yy,z+rad*cos(q)]
   },key,22,1,undefined,true)
  }
  if(t){
   for(let s of S)panel(s*half,2.79,.263,2.267,s*t===1?'poleA':'poleB')
   lotus(X,h,z,.227)
   orb([X,h+.16,z],[.156,.213,.156],'fff1b7')
   for(let y of [.746,1.673])drum([X,y,D+t*.472],.057,.057,.665,red,[half,0,0])
   for(let s of S){
    for(let g=0;g<3;g++)path(Array.from({length:10},(_,i)=>{
     let a=s*half+.06*g+.84*sin(i*.416)
     return [X+.177*sin(a),.661+i*.122,z+.177*cos(a)]
    }),[.002,.013,.01,.003],g===1?gold:pine,5,1)
   }
  }else{
   for(let s of S){
    panel(s*half,2.93,.51,2.483,s===1?'poleEmblem':'flame')
    panel(s*half,PI,.194,.599,'water')
   }
   for(let j=0;j<17;j++){
    let h=2.41+j*.459
    for(let s of S)panel(s*half,3.142,h,h+.459,'enamel')
   }
   for(let j=0;j<36;j++){
    let a=j*2.3999,h=2.54+j*.224,rad=.282-.001*j*.41
    cloud(X+rad*cos(a),h,z+rad*sin(a),j%2?1:-1,.132,['0893be','158b67','e47831'][j%3])
    for(let u=0;u<2;u++){
     let q=a+u*.21
     orb([X+.285*cos(q),h-.069*u,z+.285*sin(q)],[.094,.089,.089],['0caaa6','3bb67a','c93e2c'][j%3],[],7,4)
    }
   }
  }
 }
 // Aim in the original workshop frame. Compensate for the quarter turn
 // of the complete assembly so the muzzle and lamp still face the hall.
 const door=require('../views.json').views.find(v=>v.key==='doors').cam
 const yaw=Math.atan2(46.096+D-door[3],door[7]-(14.5+X))+half
 const turn=yaw-.42
 function winding(u){
  const q=Math.max(0,(u-.91)/.09)
  return tau*(7.81*u+.23)+turn*q*q*(3-2*q)
 }
 const point=u=>[X+.351*sin(winding(u)),2.37+8.44*u,D+.351*cos(winding(u))]
 let knots=Array.from({length:158},(_,i)=>point(i/157))
 path(knots,[.044,.162,.148,.155,.156,.154,.156],gold,11,2)
 for(let i=4;i<287;i++){
  let u=i/287,[x,y,z]=point(u),a=winding(u),r=.14*Math.min(1,.3+u*5)
  path([[x,y+r*.7,z],[x+.065*cos(a),y+r+.074,z-.065*sin(a)]],[.049,.002],i%2?'bb3133':pine,5,1)
  for(let s of [-1,0,1]){
   orb([x+r*sin(a)*(1-.17*abs(s)),y+s*.086,z+r*cos(a)*(1-.17*abs(s))],[.072,.055,.032],(i+s)%3?'e6a735':'ffcd5f',[0,a,0],6,4)
  }
 }
 for(let i=0;i<13;i++){
  let a=(i-6)*.264
  path([[X+.315,2.426,D],[X+.329*cos(a),1.864,D+.329*sin(a)],[X+.358*cos(a+.2),1.56+.13*sin(i),D+.358*sin(a+.2)]],[.014,.056,.002],i%2?jade:pine)
 }
 for(let j=0;j<5;j++){
  let [x,y,z]=point(.24+j*.154),s=j%2?1:-1
  path([[x,y,z],[x+.29*s,y-.16,z+.085],[x+.365*s,y-.382,z+.105]],[.081,.077,.056],gold)
  for(let i=-1;i<=1;i++)path([[x+.365*s,y-.371,z+.107],[x+(.35+i*.122)*s,y-.435,z+.154],[x+(.317+i*.125)*s,y-.558,z+.14]],[.041,.026,.001],butter)
 }
 // Local coordinates are forward along the muzzle and across its width.
 const head=(forward,up,right=0)=>[X+forward*cos(yaw)+right*sin(yaw),H+up,D-forward*sin(yaw)+right*cos(yaw)]
 path([point(1),head(.125,.025,.336),head(.446,-.11,.098),head(.568,-.154)],[.15,.191,.213],gold)
 dragonHead(...head(.601,-.14),1,1.794,yaw)
 require('./pole-lamp.cjs')(head(1.049,-.80),yaw)
 drum([X,H,D],.27,.27,.091,gold)
 orb([X,H+.078,D],[.244,.258,.244],gold)
 require('./studio.cjs').orientMast(X,D)
}
async function build(){
 await require('./paint.cjs')()
 court();posts();beams();underside();roof();require("./corners.cjs")();crown();furnishings();mast()
 save('dist/pavilion.glb')
}
if(require.main===module)build()
module.exports={dragonHead,lotus,cloud,flower,mouth}
