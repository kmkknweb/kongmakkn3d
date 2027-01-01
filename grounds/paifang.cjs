// Street elevation. Origin at the centre of the six metre opening.
// The posts, tablets and each pair of eaves are separate depth layers.
const T=require('three')
const {curbZ}=require('./frontage.cjs')
const {PI,sin,cos}=Math
const sand=0xe6b888,brick=0x9c5140,russet=0x69372a,red=0xc53223,coral=0xf35937,
 emerald=0x12845a,jade=0x25b575,leaf=0x68bc29,pine=0x215a45,blue=0x155598,
 sky=0x28aed2,gold=0xf2b53b,ivory=0xfff2c5,pink=0xe45686,black=0x271d24
module.exports=function paifang(B,g,detail){
 const {box,poly,surface}=B
 const paint=require('./gate-detail.cjs').painter(detail)
 const panel=(x,y,z,w,h,key)=>B.panel(x,y,z,w,h,key,false,[1])
 function tablet(key,x,y,z,w,h,a=0,b=1){
  const l=x-Math.sign(z)*w/2,r=2*x-l
  paint(key,[[l,y-h/2,z],[r,y-h/2,z],[r,y+h/2,z],[l,y+h/2,z]],a,b)
 }
 const signs=[-1,1]
 function orb(x,y,z,w,h,d,c,n=8,m=5){
  surface(n,m,(i,a)=>{
   const t=PI*(i/m-.5)
   return [x+w*cos(t)*cos(a),y+h*sin(t),z-d*cos(t)*sin(a)]
  },c)
 }
 function tube(points,r,c,n=6,m=points.length*2){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const {normals,binormals}=curve.computeFrenetFrames(m,false)
  const line=curve.getSpacedPoints(m)
  surface(n,m,(j,a)=>{
   const R=typeof r==='function'?r(j/m):r,pt=line[j],u=normals[j],v=binormals[j]
   const A=R*cos(a),D=R*sin(a)
   return [pt.x+A*u.x+D*v.x,pt.y+A*u.y+D*v.y,pt.z+A*u.z+D*v.z]
  },c)
 }
 function flower(x,y,z,r,c){
  for(let j=0;j<5;j++){
   const a=j*PI*.4
   orb(x+r*.64*cos(a),y+r*.64*sin(a),z,.45*r,.45*r,.42*r,c,6,3)
  }
  orb(x,y,z,r*.49,r*.49,r*.59,gold,6,4)
 }
 function spray(x,y,z,s,k){
  const P=(u,v,t=0)=>[x+s*k*u,y+k*v,z+t*k]
  for(let j=0;j<3;j++){
   const a=.12+j*.18,h=.36+.14*j
   tube([P(-.46,0),P(-.08,.14),P(a,h)],t=>k*(.075-.045*t),[emerald,sky,leaf][j])
   flower(...P(a,h),k*.142,[coral,pink,red][j])
   tube([P(-.21,.13),P(a-.18,h),P(a-.25,h+.094)],t=>.043*k*(1-t),gold)
  }
 }
 function dragon(s){
  const P=(x,y,z=0)=>[s*x,8.62+y,z]
  const body=[[.54,.77,.02],[.88,.54,.12],[.66,.23,.1],[.94,.106,.02],[1.4,.62,-.09],[1.82,.71,0],[2.23,.32,.095],[2.69,.27,0],[2.88,.49,-.03],[2.71,.72,-.08]].map(p=>P(...p))
  const rad=t=>.186*(1-.71*t**2)
  tube(body,rad,emerald,10,56)
  const path=new T.CatmullRomCurve3(body.map(p=>new T.Vector3(...p)))
  const spine=path.getSpacedPoints(40)
  for(let i=1;i<40;i++){
   const {x,y,z}=spine[i],r=rad(i/40)
   const u=path.getTangentAt(i/40),a=-u.y*s,b=u.x*s
   for(const f of signs){
    const p=(d,t)=>[x+r*(a*d+u.x*t),y+r*(b*d+u.y*t),z+f*r*.26]
    poly(i%3?gold:coral,[p(.65,-.55),p(1.76,1),p(.63,.55)])
    if(i%2===0)orb(x,y,z+f*r*.928,r*.43,r*.32,.019,leaf,5,3)
   }
  }
  for(const x of [1.21,2.01]){
   const d=x<1.5?-1:1
   tube([P(x,.54),P(x+.13*d,.29,.18),P(x+.29*d,.12,.17)],.054,leaf)
   for(let i=-1;i<=1;i++)tube([P(x+.29*d,.12,.17),P(x+.29*d+i*.093,.028,.22)],t=>.037*(1-t*.7),gold,5,2)
  }
  for(let j=0;j<5;j++)tube([P(2.77,.52),P(2.52+.096*j,.85,.12),P(2.55+.1*j,1.05-.043*j)],t=>.08*(1-t),[leaf,sky,red,gold,jade][j])
  // Antlers, swept mane, whiskers, open jaws, eyes and fangs.
  for(const f of signs){
   const F=(x,y,z)=>P(x,y,z*f)
   tube([F(.62,.93,.08),F(.82,1.15,.13),F(1.04,1.21,.14)],t=>.049*(1-t*.8),gold)
   tube([F(.83,1.15,.13),F(.87,1.28,.16)],.018,gold)
   for(let j=0;j<6;j++)tube([F(.61,.87,.13),F(.87,1.05-.119*j,.14),F(1.08,1.11-.13*j,.08)],t=>.081*(1-t),[coral,red,gold][j%3])
   tube([F(.39,.92,.144),F(.55,1.02,.19),F(.77,1.08,.165)],t=>.053*(1-.78*t),leaf)
   orb(...F(.49,.88,.198),.083,.083,.046,ivory)
   orb(...F(.464,.882,.236),.047,.056,.021,black)
   tube([F(.316,.75,.101),F(.254,.53,.184),F(.45,.37,.23),F(.54,.45,.224)],t=>.022*(1-t*.84),gold)
   tube([F(.35,.766,.084),F(.36,.648,.094)],t=>.03*(1-t),ivory)
  }
  orb(...P(.599,.805),.24,.214,.213,emerald,12,8)
  orb(...P(.383,.796),.169,.081,.139,jade)
  orb(...P(.289,.833),.063,.058,.114,leaf)
  orb(...P(.424,.675),.155,.065,.091,red)
  tube([P(.53,.659),P(.375,.602),P(.274,.622)],.049,emerald)
  for(let i=0;i<3;i++)tube([P(.394+i*.06,.596),P(.422+.09*i,.423),P(.381+i*.12,.309)],t=>.046*(1-t),coral)
 }
 function roof(x,y,w,d,rise,kind){
  const main=kind===2,wing=kind===1
  const n=main?34:wing?12:11
  const lift=u=>(main?.51:.33)*Math.pow(Math.abs(2*u-1),main?12:5)
  const P=(u,v,f)=>[x+(u-.5)*(w-.68*v),y+lift(u)*(1-.42*v)+rise*(.65*v+.35*v*v),f*d*(1-v)]
  const offset=([X,Y,Z],dy,dz=0)=>[X,Y+dy,Z+dz]
  for(const f of signs){
   for(let i=0;i<=n;i++){
    const a=i/n,b=(i+1)/n,A=P(a,0,f),D=P(b,0,f)
    const size=kind?.079:.066
    tube([0,.28,.62,1].map(v=>P(a,v,f)),size,i%3?emerald:0x16764c,7,5)
    orb(...offset(A,0,f*.022),size*1.17,size*1.12,.047,jade,8,4)
    orb(...offset(A,0,f*.067),.047,.047,.012,gold,6,3)
    if(i===n)break
    for(let j=0;j<5;j++){
     const v=j/5,t=v+.2
     poly((j+i)%3?0xe4864a:0xf09e5c,[P(a,v,f),P(b,v,f),P(b,t,f),P(a,t,f)])
    }
    // Rolled tile ends, pointed green drip tiles and painted fascia.
    poly(red,[A,D,offset(D,-.26),offset(A,-.26)])
    poly(pine,[A,offset(D,-.01),[(A[0]+D[0])/2,(A[1]+D[1])/2-.12,A[2]+f*.023]])
    const segment=main?6:4
    paint('scroll',[offset(A,-.241,f*.009),offset(D,-.241,f*.009),offset(D,-.112,f*.009),offset(A,-.112,f*.009)],(i%segment)/segment,(1+i%segment)/segment)
    // A pitched, continuous painted ceiling runs into the raised corners.
    const eave=(u,v)=>[x+(u-.5)*(w-.68*v),y-.26+lift(u)*(1-.42*v)+.33*v,f*d*(1-v)]
    paint('sky',[eave(a,0),eave(b,0),eave(b,1),eave(a,1)],a,b,f<0?0:1,.5)
    const C=P(a,1,f),E=P(b,1,f)
    for(const [l,h,c] of [[-.058,.017,red],[.017,.19,blue],[.19,.24,gold]])
     poly(c,[offset(C,l,.083*f),offset(E,l,.083*f),offset(E,h,.083*f),offset(C,h,.083*f)])
    B.leaf((C[0]+E[0])/2,(C[1]+E[1])/2+.1,.088*f,.121,.078,i%2?ivory:sky)
   }
   for(const s of signs){
    const u=s>0?1:0,A=P(u,0,f)
    for(let j=0;j<6;j++){
     const C=P(u,j/6,f),D=P(u,(j+1)/6,f)
     const underside=(point,v)=>[point[0],y-.26+lift(u)*(1-.42*v)+.33*v,point[2]]
     poly(red,[C,D,underside(D,(j+1)/6),underside(C,j/6)])
    }
    const [X,Y,Z]=A
    for(const [h,c] of [[0,emerald],[.08,ivory],[.147,red]])
     tube([[X-s*.71,Y-.32+h,Z],[X-s*.21,Y-.09+h,Z],[X+s*.115,Y+.286+h,Z]],.041,c)
    spray(X-s*.34,Y-.08,Z,s,main?.91:.59)
   }
   const X=x+f*(w/2-.34),Y=y+rise+lift(0)*.58
   tube([[X-f*.83,Y-.2,0],[X,Y+.04,0],[X+f*.24,Y+.54,0]],t=>.134*(1-.8*t),jade)
   tube([[X-f*.83,Y-.09,0],[X,Y+.148,0],[X+f*.24,Y+.62,0]],.033,ivory)
   if(main){
    for(let j=0;j<3;j++){
     const X=f*(.35+j*.19)
     tube([[X-f*.21,8.52,.113],[X,8.67+.09*(2-j),.125],[X+f*.25,8.55,.11]],.036,j%2?sky:ivory)
    }
    tube([[f*2.12,8.61,0],[f*3.34,8.74,0],[f*3.72,9.22,0]],.075,gold)
    spray(f*3.34,8.87,0,f,.97)
    dragon(f)
   }else if(wing&&x*f>0){
    // Small blue ceramic beasts at the outer ends of the lower ridges.
    const x0=X-f*.51
    orb(x0,Y+.112,0,.208,.127,.124,blue)
    orb(x0-f*.161,Y+.234,0,.12,.12,.107,sky)
    for(const t of signs){
     orb(x0-f*.19,Y+.26,t*.095,.031,.032,.02,ivory)
     tube([[x0+t*.093,Y+.083,0],[x0+t*.14,Y-.059,.03]],.036,sky)
    }
    tube([[x0+f*.126,Y+.116,0],[x0+f*.302,Y+.293,0],[x0+f*.233,Y+.372,0]],r=>.044*(1-.6*r),sky)
    spray(X,Y,0,f,.64)
   }else spray(X,Y,.017,f,.76)
  }
  tube([[x-w/2+.4,y-.089,0],[x+w/2-.4,y-.089,0]],.194,0xd82121,12,2)
  box(x,y+.016,0,w-.79,.105,.205,0xd82121)
  box(x,y+rise+.074,0,w-.72,.22,.155,blue)
  if(main){
   orb(0,9.345,0,.175,.175,.172,red,12,8)
   for(const f of signs){
    tube([[f*.17,9.348,0],[f*.101,9.54,0],[0,9.704,0]],t=>.052*(1-t),coral)
    for(let i=0;i<4;i++)orb(f*(.065+i*.088),8.81+.083*sin(i*2),0,.14,.141,.13,i%2?sky:blue)
    tube([[f*.349,8.732,.09],[f*.22,8.98,.09],[f*.026,9.109,.09]],.04,ivory)
   }
  }
 }
 // Cantilever ends are independent of the ridge dragons. Their jaws look
 // away from the lintel on each face, with a swept mane down both cheeks.
 function dragonEnd(x,y,z,f){
  const pt=(a,b,c)=>[x+a,y+b,z+f*c]
  orb(...pt(0,.032,0),.158,.122,.123,gold,10,6)
  orb(...pt(0,.024,.09),.139,.046,.081,0xfdd252)
  orb(...pt(0,-.042,.091),.131,.053,.073,0xb81420)
  orb(...pt(0,-.092,.074),.136,.031,.098,gold)
  for(const side of signs){
   const p=(a,b,c)=>pt(side*a,b,c)
   orb(...p(.117,.083,.065),.045,.044,.045,ivory)
   orb(...p(.14,.086,.086),.024,.027,.023,black)
   orb(...p(.061,.057,.148),.024,.014,.014,russet)
   tube([p(.064,.104,.123),p(.127,.138,.051),p(.154,.16,-.087)],t=>.026*(1-t*.8),0x087043,5,3)
   tube([p(.108,.004,.134),p(.104,-.058,.144)],t=>.018*(1-t),ivory,5,2)
   for(let i=0;i<5;i++){
    const h=.061-i*.046
    tube([p(.138,h,-.011),p(.19,h-.028,-.097),p(.186,h-.029,-.24),p(.169,h+.02,-.363+.013*i)],t=>.033*(1-t*t),[pine,emerald,0x0ab24d,leaf,emerald][i],5,5)
   }
  }
  for(let i=-3;i<=3;i++){
   const u=i*.031
   tube([pt(u,-.098,.105),pt(u*1.3,-.155,.057),pt(u*1.55,-.19,-.055)],t=>.027*(1-t*t),i%2?emerald:leaf,5,3)
   orb(...pt(u,-.021,.158),.014,.016,.009,ivory,5,3)
  }
 }
 function bracket(x,roofY,d,seed){
  const top=roofY-.493
  for(const f of signs){
   const end=d-.097
   box(x,top-.149,f*end/2,.318,.298,end,0xd71a21)
   dragonEnd(x,top-.142,f*end,f)
   const cap=k=>.58-.33*k/d
   const rim=(a,b)=>[x+a,top+b,f*end]
   poly(0xc51e20,[rim(-.142,0),rim(.142,0),rim(.142,cap(end)),rim(-.142,cap(end))])
   tablet('scroll',x,top+cap(end)*.5,f*(end+.008),.285,cap(end)-.025,.07,.27)
   // Trapezoidal bird panels on both sides of the red beams.
   for(const side of signs){
    const point=(k,v,r)=>[x+side*r,top+v,f*k]
    const quad=(pad,r)=>{
     const a=.336+pad,b=end-pad
     return [point(a,0,r),point(b,0,r),point(b,cap(b)-pad,r),point(a,cap(a)-pad,r)]
    }
    poly(0x182544,quad(0,.142))
    const face=quad(.024,.145)
    face[0][1]+=.023;face[1][1]+=.023
    paint('bird'+((seed+(f<0?2:0)+(side>0?0:1))%4),face)
   }
  }
 }
 const picture=i=>[320+i%3*404,1180+Math.floor(i/3)*176,394,166]
 function mosaic(x,y,height){
  const corners=[[x-.27,y-height/2],[x+.27,y-height/2],[x+.27,y+height/2],[x-.27,y+height/2]]
  poly(0xffffff,corners.map(([u,v])=>[u,v,.346]),[[.002,.565],[.002,.66],[.278,.66],[.278,.565]])
 }
 function brace(x,y,s){
  const edge=[[0,-.49],[.095,-.477],[.137,-.366],[.2,-.355],[.247,-.255],[.347,-.222],[.374,-.152],[.505,-.11],[.56,0]]
  const pt=([a,b],z)=>[x+s*a,y+b,z]
  for(let j=1;j<edge.length;j++){
   const A=edge[j-1],D=edge[j]
   poly(ivory,[pt(A,.177),pt(D,.177),pt(D,-.177),pt(A,-.177)])
   for(const f of signs)poly(0xf4d4a0,[pt([0,0],.177*f),pt(A,.177*f),pt(D,.177*f)])
  }
  for(const f of signs){
   const z=.183*f
   tube([[x+.047*s,y-.392,z],[x+.082*s,y-.276,z],[x+.197*s,y-.178,z],[x+.363*s,y-.069,z],[x+.485*s,y-.062,z]],.012,pine,4,8)
   for(let i=0;i<3;i++)B.leaf(x+s*(.051+i*.086),y-.277+.089*i,z,.04,.082,i===1?sky:emerald)
   flower(x+.117*s,y-.112,z,.086,brick)
   flower(x+.327*s,y-.072,z,.051,0xb85159)
  }
 }
 function cartouche(x,y,h,scene,frame){
  for(const side of signs){
   const a=side<0?0:.788
   tablet(frame,x+.761*side,y,.266,.405,h,a,a+.212)
  }
  // Narrow curved caps keep the painted corners visible.
  const corners=(a,extra,z)=>{
   const X=x+1.164*(a-.5)
   const r=h*(.41-.182*Math.pow(Math.abs(2*a-1),10))+extra
   return [[X,y-r,z],[X,y+r,z]]
  }
  for(let j=0;j<20;j++){
   const a=j/20,b=(j+1)/20
   const slice=(e,z)=>{const A=corners(a,e,z),B=corners(b,e,z);return [A[0],B[0],B[1],A[1]]}
   poly(black,slice(.009,.27))
   paint('bird'+scene,slice(0,.274),a,b)
  }
 }
 function beam(x,y,w,h,art,span,depth=.49){
  box(x,y,0,w,h,depth,brick)
  for(const s of signs){
   box(x,y+s*(h/2-.025),0,w,.048,depth+.027,russet)
   box(x,y+s*(h/2-.058),0,w,.016,depth+.03,sand)
  }
  if(art)panel(x,y,depth/2+.019,span,h-.092,art)
 }
 // Main transom, inset tablet and upper fascia with paired paintings.
 beam(0,5.63,6,.5,null)
 for(let i=0;i<3;i++)panel((i-1)*1.769,5.63,.265,1.775,.357,picture(i))
 beam(0,6.338,6,.921,8,5.894,.536)
 beam(0,7.083,6,.579,[320,1024,450,144],1.764)
 // Read right to left from the court: 合境平安. No Thai or couplets here.
 tablet('peace',0,6.338,-.29,5.965,.856)
 tablet('peony',0,7.083,-.268,5.97,.501)
 tablet('lotus',0,5.63,-.268,5.97,.44)
 for(const s of signs){
  panel(s*1.875,7.083,.265,1.775,.39,picture(s<0?4:5))
  const u=g.w/2+g.pier+g.side/2
  for(const outer of [false,true]){
   const x=s*(outer?u+g.side/2+g.pier/2:3.30)
   const H=outer?5.22:7.50,foot=outer?1.08:1.78,top=outer?3.83:5.38
   box(x,H/2,0,g.pier,H,.682,sand)
   mosaic(x,foot/2,foot-.016)
   panel(x,(top+foot)/2,.346,.474,top-foot,outer?
    (s<0?[100,1024,26,400]:[150,1024,24,358]):
    (s<0?[0,1024,38,481]:[50,1024,40,497]))
   mosaic(x,top+.653,1.303)
   for(const dx of signs)box(x+dx*.245,(foot+top)/2,.341,.018,top-foot,.018,0xb07755)
   box(x,H+.136,0,g.pier,.281,.682,sand)
   bracket(x,outer?5.562:7.83,outer?1.149:1.436,outer?(s>0?3:1):2)
  }
  bracket(s*3.53,5.562,1.149,s>0?1:2)
  brace(s*3,5.38,-s)
  brace(s*3.6,3.83,s)
  brace(s*(3.6+g.side),3.83,-s)
  beam(s*u,4.064,g.side,.468,null)
  beam(s*u,4.556,g.side,.524,[s<0?780:1150,1024,360,144],1.905)
  beam(s*u,5.004,g.side,.379,null)
  const i=s>0?0:1
  tablet('court'+i,s*u,5.004,-.267,1.93,.36)
  tablet('court'+(i+2),s*u,4.556,-.267,1.87,.492)
  tablet('court'+(i+4),s*u,4.064,-.267,1.93,.433)
  // Retain the street inscriptions 安民 / 泰國 between painted cartouches.
  for(const upper of [false,true]){
   const h=upper?.356:.43,y=upper?5.004:4.064
   const scene=upper?(s>0?5:3):(s>0?4:1)
   cartouche(s*u,y,h,scene,'court'+(4+i))
  }
  roof(s*(u+.439),5.562,3.427,1.149,.807,1)
  const m=s*(3+2*g.pier+g.side+1.373)
  box(m,1.562,0,2.80,3.124,.358,sand)
  box(m,1.464,0,2.59,2.55,.38,russet)
  box(m,1.464,0,2.51,2.47,.406,ivory)
  roof(m,3.405,3.2,.758,.385,0)
 }
 // Straight throat on the court axis. Only the last section splays
 // to meet the existing curved curb, which is farther away on the right.
 function edge(s,t,y,offset=0){
  const half=g.w/2+.12,flare=1.14
  const x=s*(half+flare*t**8+offset)
  const end=curbZ(g.x+s*(half+flare+offset))-g.z-.055
  return [x,y,.342+(end-.342)*t]
 }
 for(let j=0;j<16;j++){
  const t=j/16,T=(j+1)/16
  poly(0xb9afa1,[edge(-1,t,.015),edge(-1,T,.015),edge(1,T,.015),edge(1,t,.015)])
  for(const s of signs){
   const c=j%2?0xf29c37:0xfffaf1
   const corner=(v,k,y=.128)=>edge(s,v,y,k*.12)
   poly(c,[corner(t,-1),corner(T,-1),corner(T,1),corner(t,1)])
   for(const k of signs)poly(c,[corner(t,k),corner(T,k),corner(T,k,0),corner(t,k,0)])
   if(j===15)poly(c,[corner(T,-1),corner(T,1),corner(T,1,0),corner(T,-1,0)])
  }
 }
 roof(0,7.83,10.2,1.436,.672,2)
}
