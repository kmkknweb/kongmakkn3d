// Metres in A-05, +Z towards the street. The two portals share a baseline,
// with a separate track along the oblique north edge of the open shed.
const T=require('three')
const {swing,pose}=require('../doors/model.cjs')
const {left,right,boundary}=require('./frontage.cjs')
const {outline}=require('./east.cjs')
const {fence,rear}=require('../west/roof.cjs')
const {sin,cos,PI,hypot}=Math
const art='fence-art-603.webp'
const slope=Math.atan2(right[1]-left[1],right[0]-left[0])
const scale=1/cos(slope)
const gates=[
 {x:14.5,w:6,side:1.65,pier:.57,id:'shrineGate',small:'shrineWicket'},
 {x:33.1,w:4.89,side:1.28,pier:.52,id:'khruGate',small:'khruWicket',thai:true}
]
const [a,b,c]=outline
// The boundary bends at the shed. Align the rail with the longer wall so
// the entire panel parks inside the property, clear of the shed's apron.
const yaw=Math.atan2(b[1]-c[1],c[0]-b[0])
const endZ=a[1]-(b[0]-a[0])*Math.tan(yaw)
const track={x:(a[0]+b[0])/2,z:(a[1]+endZ)/2,yaw,span:(b[0]-a[0])/cos(yaw)}
const views={'fence-main':'shrineGate','fence-khru':'khruGate','fence-rear':'rearGate','fence-line':''}
const active=key=>Object.hasOwn(views,key)||['site','exterior','street','east-plan','east-store','khru-yen','rear-yard'].includes(key)
const green=0x09523f,pine=0x06392e,jade=0x1b856c,red=0xb32b25,ox=0x74251c,
 ochre=0xbb682b,gold=0xe6af42,lemon=0xffdf80,ivory=0xfff6dd,cream=0xffe4be,peach=0xdfaf82,
 white=0xf4f3e9,blue=0x175673,gray=0x777877
const colors=new Map()
function batch(){
 const p=[],idx=[],c=[],uv=[]
 function poly(color,verts,tex){
  const start=p.length/3
  if(!colors.has(color))colors.set(color,new T.Color(color).toArray())
  for(let i=0;i<verts.length;i++){
   p.push(...verts[i]);c.push(...colors.get(color))
   uv.push(...(tex?tex[i]:[.245,.926]))
   if(i>=2)idx.push(start,start+i-1,start+i)
  }
 }
 function box(x,y,z,w,h,d,color){
  const X=x+w/2,Y=y+h/2,Z=z+d/2
  x-=w/2;y-=h/2;z-=d/2
  const a=[x,y,Z],b=[X,y,Z],c=[X,Y,Z],d0=[x,Y,Z],e=[x,y,z],f=[X,y,z],g=[X,Y,z],h0=[x,Y,z]
  poly(color,[a,b,c,d0]);poly(color,[f,e,h0,g]);poly(color,[e,a,d0,h0])
  poly(color,[b,f,g,c]);poly(color,[d0,c,g,h0]);poly(color,[e,f,b,a])
 }
 function panel(x,y,z,w,h,key,flip=false){
  const [u,v,W,H]=key<0?[0,384,760,470]:key>7?[0,(key-8)*192,1536,184]:[768+key%2*384,384+Math.floor(key/2)*158,380,154]
  let l=(u+2)/1536,r=(u+W-2)/1536
  if(flip)[l,r]=[r,l]
  const t=(v+2)/1024,b=(v+H-2)/1024
  for(const s of [-1,1]){
   const X=x+s*w/2,L=x-s*w/2,Y=y+h/2,B=y-h/2
   poly(0xffffff,[[L,B,s*z],[X,B,s*z],[X,Y,s*z],[L,Y,s*z]],[[l,b],[r,b],[r,t],[l,t]])
  }
 }
 function band(x,y,X,Y,z,w,color){
  const k=w*.5/hypot(X-x,Y-y),a=(Y-y)*k,b=(x-X)*k
  poly(color,[[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z]])
 }
 function ring(x,y,z,r,w,color,n=24){
  const at=(i,t)=>[x+t*cos(i*2*PI/n),y+t*sin(i*2*PI/n),z]
  for(let i=0;i<n;i++)poly(color,[at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w)])
 }
 function disk(x,y,z,r,color,n=10){
  poly(color,Array.from({length:n},(_,j)=>[x+r*cos(j*2*PI/n),y+r*sin(j*2*PI/n),z]))
 }
 function leaf(x,y,z,w,h,color){
  poly(color,[[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z]])
 }
 function finish(parent,name,metal=false){
  const g=new T.BufferGeometry()
  for(const [key,data,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
  g.setIndex(idx);g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:metal?.28:.03,roughness:metal?.38:.79}))
  m.name=name;m.receiveShadow=true;m.castShadow=true
  parent.add(m)
  return m
 }
 return {poly,box,panel,band,ring,disk,leaf,finish}
}
// Twin serpentine dragons, each tied to its own leaf at the centre seam.
function dragon(B,s,origin,y,k,z,paint){
 const {band,poly,disk,ring}=B
 const P=(x,h,d=0)=>[origin+s*k*x,y+k*h,z+d]
 const line=(a,b,w,c,d=0)=>band(...P(...a).slice(0,2),...P(...b).slice(0,2),z+d,w*k,c)
 const path=[[.24,.56],[.44,.57],[.62,.36],[.77,.19],[.98,.18],[1.24,.39],[1.48,.48],[1.71,.37],[1.9,.21],[2.1,.15],[2.31,.25]]
 for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j],w=.26-.014*j
  line(a,b,w,ochre);line(a,b,w*.77,paint,.002)
  disk(...P(...b,.003),w*.39*k,paint)
  for(const f of [.25,.75]){
   const x=a[0]+(b[0]-a[0])*f,h=a[1]+(b[1]-a[1])*f
   poly(paint,[P(x-.045,h+.03),P(x+.09,h+.21-j*.008),P(x+.06,h+.03)])
   ring(...P(x,h,.005),k*.043,k*.012,lemon,7)
  }
 }
 for(const h of [.07,.23,.4])poly(paint,[P(2.14,.17),P(2.68,h+.1),P(2.34,h)])
 for(const x of [.68,1.48]){
  line([x,.32],[x-.13,.12],.06,paint)
  for(const t of [-1,0,1])line([x-.13,.12],[x-.19+t*.073,.024],.032,paint)
 }
 for(const h of [.45,.58,.69,.8])poly(paint,[P(.38,.56),P(.79,h+.08),P(.55,h-.088)])
 disk(...P(.4,.56,.009),.153*k,paint)
 line([.19,.49],[.43,.53],.123,paint,.012)
 line([.2,.45],[.42,.48],.022,ox,.016)
 for(const x of [.33,.44])line([x,.64],[x+.16,.87],.04,lemon)
 disk(...P(.341,.6,.017),.052*k,ivory)
 disk(...P(.336,.599,.02),.031*k,pine)
}
function lattice(B,x,y,w,h,frame=true){
 const {box,band,leaf}=B
 const n=Math.max(4,Math.round(w/.167)),step=(w-.08)/n
 if(frame){
  for(const s of [-1,1]){
   box(x+s*(w-.09)/2,y,0,.09,h,.105,green)
   box(x,y+s*(h/2-.05),0,w,.1,.108,green)
  }
 }
 for(let i=0;i<n;i++){
  const u=x+step*(i+.5-n/2)
  box(u,y,0,.021,h-.13,.023,gold)
  for(const dy of [-h/2+.18,0,h/2-.18]){
   const Y=y+dy
   leaf(u,Y,0,.067,.103,gold)
   leaf(u,Y,.002,.032,.056,lemon)
   if(frame){
    for(const f of [-1,1])for(const k of [-1,1]){
     const L=u+f*step*.304,H=Y+k*.082
     band(u,Y+k*.114,L,H,0,.012,gold)
     band(L,H,L-f*.011,H-k*.028,0,.012,gold)
     leaf(L-f*.018,H-k*.028,.001,.014,.02,lemon)
    }
   }
   for(const f of [-1,1]){
    band(u,Y+.132,u+step*f/2,Y+.034,0,.015,gold)
    band(u,Y-.132,u+step*f/2,Y-.034,0,.015,gold)
   }
  }
 }
 for(const dy of [-h/2+.17,0,h/2-.17])for(const s of [-1,1])box(x,y+dy+s*.041,0,w,.019,.027,gold)
}
function opening(parent,id,i,hinge,dir,w,h,twin){
 const g=new T.Group(),B=batch(),x=dir*w/2
 lattice(B,x,.074+h/2,w-.032,h)
 for(const side of [-1,1]){
  const u=dir*(w-.172)
  B.box(u,1.05,side*.092,.036,.32,.037,lemon)
  for(const dy of [-.145,.145])B.box(u,1.05+dy,side*.065,.035,.032,.07,gold)
 }
 if(twin){
  const k=w/3
  dragon(B,-dir,dir*w,h+.073,k,0,gold)
  if(i===0){
   B.ring(dir*(w-.012),h+.57,0,.188,.037,lemon)
   B.disk(dir*(w-.012),h+.57,0,.112,red)
   B.box(dir*(w-.063),h+.231,0,.043,.328,.04,gold)
  }
 }else{
  for(let j=-4;j<=4;j++)B.leaf(x+j*w*.09,h+.064,0,.072,.246-.025*Math.abs(j),gold)
 }
 B.finish(g,'alloy',true)
 // A transparent pick surface makes taps through the open fretwork reliable.
 const hit=new T.Mesh(new T.PlaneGeometry(w-.02,h),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}))
 hit.name='pick';hit.position.set(x,h/2+.074,0);g.add(hit)
 parent.add(swing(g,id+'.'+i,hinge,0,0,dir*PI/2))
 pose(g,0)
}
function seal(B,x,y,z){
 const r=.435
 B.ring(x,y,z,r,.045,lemon,36)
 B.ring(x,y,z,r-.055,.013,gold,36)
 const line=(a,b,c,d)=>B.band(x+a,y+b,x+c,y+d,z,.038,lemon)
 for(const [v,w] of [[.232,.196],[.119,.27],[0,.314],[-.113,.28],[-.232,.187]])line(-w,v,w,v)
 line(0,.336,0,.12);line(-.22,.12,-.22,0);line(.22,.12,.22,0)
 line(-.16,-.116,-.16,-.23);line(.02,-.116,.02,-.23);line(.154,-.016,.154,-.295)
}
function fenceBays(B,a,b){
 const n=Math.round((b-a)/2.72),w=(b-a)/n
 for(let j=0;j<=n;j++){
  const x=a+w*j
  B.box(x,1.11,0,.235,2.22,.32,peach)
  B.box(x,2.22,0,.27,.063,.37,cream)
  if(j===n)break
  const m=x+w/2
  B.box(m,.502,0,w-.19,1.004,.238,peach)
  B.box(m,.369,0,w-.346,.543,.25,ox)
  B.panel(m,.369,.129,w-.4,.493,j%6)
  B.box(m,.837,0,w-.2,.265,.265,0xa86257)
  lattice(B,m,1.574,w-.215,1.18)
  for(const s of [-1,1])seal(B,m,1.575,s*.065)
 }
}
// Curved porcelain ridges and alternating glazed half-rounds.
function canopy(B,x,h,w,d,rise,high){
 const {box,poly,band,leaf,disk}=B
 const curve=u=>Math.pow(Math.abs(2*u-1),5)*(high?.58:.24)
 const P=(u,v,s)=>[x+(u-.5)*(w-v*.52),h+curve(u)+rise*(.68*v+.32*v*v),s*d*.5*(1-v)]
 const n=Math.round(w/.14)
 for(const s of [1,-1]){
  for(let i=0;i<n;i++){
   const u=i/n,t=(i+1)/n
   for(let j=0;j<5;j++){
    const v=j/5,l=(j+1)/5
    poly((j+i)%3===1?green:0x11604e,[P(u,v,s),P(t,v,s),P(t,l,s),P(u,l,s)])
    const A=P(u,v,s),D=P(u,(j+1)/5,s)
    const rib=(a,dx)=>[a[0]+dx,a[1]+.042,a[2]]
    for(const f of [-1,1])poly(f===1?jade:0x389b70,[A,rib(A,f*.035),rib(D,f*.035),D])
   }
   const a=P(u,0,s),b=P(t,0,s)
   poly(red,[a,b,[b[0],b[1]-.17,b[2]],[a[0],a[1]-.17,a[2]]])
   disk(a[0],a[1],a[2]+s*.012,.057,jade,8)
   disk(a[0],a[1],a[2]+s*.019,.026,gold,6)
   const c=P(u,1,s),e=P(t,1,s)
   band(c[0],c[1]+.066,e[0],e[1]+.066,0,.155,blue)
   band(c[0],c[1]+.115,e[0],e[1]+.115,.01,.055,lemon)
  }
  const l=x+s*(w/2-.26)
  for(const v of [-1,1]){
   for(let j=0;j<5;j++){
    const a=P(s>0?1:0,j/5,v),b=P(s>0?1:0,(j+1)/5,v)
    poly(red,[a,b,[b[0],h-.05,b[2]],[a[0],h-.05,a[2]]])
    poly(gold,[a,b,[b[0],b[1]+.074,b[2]],[a[0],a[1]+.074,a[2]]])
   }
  }
  const base=h+rise+curve(1)
  band(l-s*.42,base-.02,l+s*.12,base+.23,0,.1,jade)
  leaf(l+s*.106,base+.247,0,.082,.20,red)
  if(high)dragon(B,s,x,base-.29,1.19,.045,0xe3a13b)
 }
 if(high){
  const y=h+rise+.91
  disk(x,y,0,.238,gold);disk(x,y,.01,.185,red)
  for(let i=0;i<7;i++)leaf(x+.32*cos(i*PI/6),y+.32*sin(i*PI/6),0,.066,.132,red)
 }
 box(x,h-.163,0,w-.56,.185,d-.175,ox)
 box(x,h-.27,0,w-.75,.071,d-.286,jade)
 box(x,h-.314,0,w-.85,.036,d-.36,gold)
}
function chinese(B,g){
 const {box,panel,band,leaf}=B
 box(0,5.02,0,7,.99,.515,peach)
 box(0,5.085,0,6.56,.87,.554,ox)
 panel(0,5.09,.28,6.42,.765,8)
 box(0,4.365,0,6.54,.48,.44,ochre)
 panel(0,4.373,.228,5.989,.393,6)
 for(const s of [-1,1]){
  const x=s*3.285
  box(x,5.28,0,.795,.276,.846,ox)
  box(x,5.088,0,.694,.123,.71,jade)
  for(const f of [-1,1]){
   band(s*2.35,4.19,s*3.07,3.604,f*.078,.18,ox)
   for(let j=0;j<5;j++)leaf(s*(2.45+j*.119),4.128-j*.087,f*.108,.066,.125,gold)
   for(let i=0;i<9;i++)leaf(x,1.794+i*.235,f*.326,.085,.096,red)
  }
  box(x,2.784,0,.406,2.342,.632,cream)
  panel(x,.845,.321,.44,1.438,7)
  const u=s*(3+g.pier+g.side/2)
  box(u,3.17,0,2.12,.67,.473,peach)
  panel(u,3.115,.244,1.63,.397,s<0?1:3)
  canopy(B,u,3.76,2.875,1.55,.71,false)
  const m=s*(3+g.pier*2+g.side+1.373)
  box(m,1.554,0,2.8,3.108,.358,peach)
  box(m,1.426,0,2.561,2.452,.395,green)
  box(m,1.426,0,2.436,2.343,.423,ivory)
  panel(m,1.426,.221,2.32,2.178,-1,s>0)
  canopy(B,m,3.174,3.13,1.11,.449,false)
 }
 canopy(B,0,5.824,8.368,2.725,1.356,true)
}
function thaiGable(B,x,y,w,h,d){
 const {box,poly,band,leaf,disk}=B
 box(x,y-.09,0,2*w,.2,2*d,ox)
 for(const s of [-1,1]){
  const z=s*d
  poly(ox,[[x-w,y,z],[x+w,y,z],[x,y+h,z]])
  for(const f of [-1,1]){
   const t=x+f*w
   poly(0xa53428,[[t,y,z],[x,y+h,z],[x,y+h,0],[t,y,0]])
   for(let j=1;j<=10;j++){
    const u=j/11,X=t*(1-u)+x*u
    box(X,y+h*u,s*d/2,.048,.038,d,0xdb6552)
   }
   band(t,y,x,y+h,z+s*.01,.132,gold)
   band(t,y+.062,x,y+h+.062,z+s*.02,.045,lemon)
   band(t,y,t+f*.11,y+.261,z,.072,gold)
   leaf(t+f*.11,y+.265,z,.051,.14,lemon)
   for(let j=0;j<10;j++)leaf(t+(x-t)*(j+.5)/10,y+h*(j+.5)/10+.066,z+s*.025,.04,.09,gold)
  }
  for(let j=1;j<=5;j++){
   const k=5-j
   for(let i=-k;i<=k;i++)leaf(x+i*w*.166,y+j*h*.146,z+s*.013,w*.069,h*.076,gold)
  }
  disk(x,y+.336*h,z+s*.021,w*.192,ochre)
  leaf(x,y+.336*h,z+s*.027,w*.128,h*.247,lemon)
  leaf(x,y+h+.126,z,.077,.312,gold)
 }
 box(x,y+h,0,.09,.1,d*2,gold)
}
function thai(B,g){
 const {box,panel,leaf}=B
 for(const s of [-1,1]){
  const u=s*(g.w/2+g.pier+g.side/2)
  box(u,3.03,0,2.02,.41,.79,cream)
  thaiGable(B,u,3.32,1.218,1.51,.77)
  box(s*2.62,4.969,0,.81,.352,1.26,cream)
  box(s*2.62,5.172,0,.87,.13,1.33,gold)
 }
 box(0,4.61,0,5.71,.99,.906,ivory)
 box(0,4.65,0,5.331,.743,.94,ochre)
 panel(0,4.533,.478,4.86,.537,9)
 for(const y of [4.038,4.203,5.09])box(0,y,0,5.98,.093,1.064,gold)
 for(let j=-15;j<=15;j++)leaf(j*.172,4.11,.538,.07,.115,gold)
 thaiGable(B,0,5.371,3.159,1.41,1.11)
 for(let j=0;j<2;j++)thaiGable(B,0,6.04+.389*j,1.92-.281*j,2.053-.12*j,1.199-j*.263)
 for(let i=0;i<6;i++)box(0,8.35+i*.156,0,.45-i*.072,.162,.45-i*.072,i%2?lemon:gold)
}
function portal(root,g){
 const {w,side,pier,thai:t,id,small}=g,B=batch(),group=new T.Group()
 group.position.set(g.x,0,boundary(g.x));group.rotation.y=-slope;group.name=id;root.add(group)
 for(const s of [-1,1]){
  const x=w/2+pier/2,X=x+side+pier
  for(const [u,h] of [[x,t?5.12:5.52],[X,3.47]]){
   B.box(s*u,h/2,0,pier,h,t?.762:.602,t?ivory:peach)
   for(const [v,d,l,c] of [[.121,.241,.15,t?cream:0x945453],[.267,.07,.19,t?gold:peach],[h-.33,.145,.126,gold],[h-.094,.154,.204,ox]])
    B.box(s*u,v,0,pier+l,d,.793+l,c)
  }
  opening(group,id,s===-1?0:1,s*(w/2-.04),-s,w/2-.04,t?2.358:2.726,!t)
  opening(group,small,s===-1?0:1,s*(X-pier/2-.044),-s,side-.086,2.28,false)
 }
 if(t)thai(B,g);else chinese(B,g)
 B.finish(group,'masonry')
}
function build(){
 const root=new T.Group()
 root.name='perimeter'
 const line=new T.Group(),B=batch()
 line.position.set(0,0,boundary(0));line.rotation.y=-slope
 let start=left[0]*scale
 for(const gate of gates){
  portal(root,gate)
  const half=gate.w/2+2*gate.pier+gate.side+(gate.thai?0:2.773)
  const x=gate.x*scale
  fenceBays(B,start,x-half);start=x+half
 }
 fenceBays(B,start,right[0]*scale)
 B.finish(line,'street-fence')
 root.add(line)
 const wall=batch()
 // Extrude along each boundary segment in world space, maintaining the
 // skew along the store return and leaving the complete rear span open.
 function segment([x,z],[X,Z]){
  const l=hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l
  function bar(u,len,y,h,d,c){
   const p=(s,t,v)=>[x+dx*(u+s*len/2)-dz*t*d/2,y+v*h/2,z+dz*(u+s*len/2)+dx*t*d/2]
   for(const s of [-1,1]){
    wall.poly(c,[p(-s,s,-1),p(s,s,-1),p(s,s,1),p(-s,s,1)])
    wall.poly(c,[p(s,s,-1),p(s,-s,-1),p(s,-s,1),p(s,s,1)])
    wall.poly(c,[p(-1,s,s),p(1,s,s),p(1,-s,s),p(-1,-s,s)])
   }
  }
  bar(l/2,l,.956,1.916,.137,white)
  bar(l/2,l,.108,.206,.172,0xd7d2c9)
  bar(l/2,l,1.806,.094,.166,red)
  bar(l/2,l,1.948,.077,.207,white)
  const n=Math.ceil(l/3.65)
  for(let i=0;i<=n;i++){
   bar(l*i/n,.202,1.015,2.03,.21,white)
   bar(l*i/n,.238,2.04,.069,.245,red)
  }
 }
 const west=[a,[fence(rear),rear],...[30.096,32.096,54.096].map(z=>[fence(z),z]),left]
 for(const chain of [west,outline.slice(1,-1)])for(let i=1;i<chain.length;i++)segment(chain[i-1],chain[i])
 segment(b,[b[0],endZ])
 wall.finish(root,'walls')
 const rearGroup=new T.Group(),D=batch(),F=batch()
 rearGroup.name='rearGate';rearGroup.position.set(track.x,0,track.z);rearGroup.rotation.y=track.yaw
 root.add(rearGroup)
 const L=track.span
 for(const s of [-1,1]){
  F.box(s*(L/2-.087),1.144,-.12,.226,2.29,.276,white)
  F.box(s*(L/2-.087),2.307,-.12,.292,.082,.333,red)
  F.box(s*(L/2-.087),2.021,.046,.211,.193,.08,gray)
 }
 // Running gear and a continuous footing inside the wall along the parking side.
 F.box(L/2,-.042,.172,L*2,.092,.31,0xbcb6a9)
 F.box(L/2,.017,.16,L*2,.022,.053,gray)
 F.finish(rearGroup,'track')
 const width=L-.123
 D.box(0,1.115,0,width,2.097,.09,0x562f23)
 const n=Math.round(width/.166)
 for(let i=0;i<n;i++){
  const u=width/n*(i+.5)-width/2
  D.box(u,1.129,0,width/n-.011,2.01,.112,i%3===1?0x884e35:0x80442d)
 }
 for(const s of [-1,1]){
  for(const y of [.112,2.128])D.box(0,y,0,width,.114,.152,0x48291e)
  D.box(s*(width/2-.046),1.124,0,.083,2.122,.139,0x49251a)
  D.box(-width/2+.31,1.14,s*.111,.041,.438,.04,0xd6c0a0)
  for(const h of [.925,1.352])D.box(-width/2+.31,h,s*.082,.059,.045,.074,gray)
 }
 const slider=D.finish(rearGroup,'brown-panel',true)
 swing(slider,'rearGate.0',0,.16,0,0,L-.137)
 pose(slider,0)
 root.updateMatrixWorld(true)
 return root
}
module.exports={build,art,views,active,gates,track,slope}
