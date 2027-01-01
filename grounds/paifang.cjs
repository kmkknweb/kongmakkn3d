// Street elevation. Origin at the centre of the six metre opening.
// The posts, tablets and each pair of eaves are separate depth layers.
const T=require('three')
const {curbZ}=require('./frontage.cjs')
const {PI,sin,cos}=Math
const sand=0xe6b888,brick=0x9c5140,russet=0x69372a,red=0xc53223,coral=0xf35937,
 emerald=0x12845a,jade=0x25b575,leaf=0x68bc29,pine=0x215a45,blue=0x155598,
 sky=0x28aed2,gold=0xf2b53b,ivory=0xfff2c5,pink=0xe45686,black=0x271d24
module.exports=function paifang(B,g){
 const {box,panel,poly,surface}=B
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
    for(const [l,h,c] of [[0,-.1,red],[-.1,-.126,ivory],[-.126,-.21,blue],[-.21,-.24,coral]]){
     poly(c,[offset(A,l),offset(D,l),offset(D,h),offset(A,h)])
    }
    B.leaf((A[0]+D[0])/2,(A[1]+D[1])/2-.164,A[2]+f*.004,.117,.041,i%2?sky:ivory)
    const C=P(a,1,f),E=P(b,1,f)
    for(const [l,h,c] of [[-.058,.017,red],[.017,.19,blue],[.19,.24,gold]])
     poly(c,[offset(C,l,.083*f),offset(E,l,.083*f),offset(E,h,.083*f),offset(C,h,.083*f)])
    B.leaf((C[0]+E[0])/2,(C[1]+E[1])/2+.1,.088*f,.121,.078,i%2?ivory:sky)
   }
   for(const s of signs){
    const u=s>0?1:0,A=P(u,0,f)
    for(let j=0;j<6;j++){
     const C=P(u,j/6,f),D=P(u,(j+1)/6,f)
     poly(red,[C,D,[D[0],y-.23,D[2]],[C[0],y-.23,C[2]]])
    }
    // Close the underside of the flared corner back to the soffit.
    poly(red,[[A[0],y-.23,A[2]],[A[0]-s*.34,y-.23,0],[A[0]-s*.34,y-.23,A[2]]])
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
  box(x,y-.242,0,w-.694,.156,2*d-.064,red)
  box(x,y-.328,0,w-1.12,.055,2*d-.15,pine)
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
 const picture=i=>[320+i%3*404,1180+Math.floor(i/3)*176,394,166]
 function mosaic(x,y,height){
  for(const f of signs){
   const corners=[[x-.27,y-height/2],[x+.27,y-height/2],[x+.27,y+height/2],[x-.27,y+height/2]]
   poly(0xffffff,corners.map(([u,v])=>[u,v,.346*f]),[[.002,.565],[.002,.66],[.278,.66],[.278,.565]])
  }
 }
 function brace(x,y,s){
  for(const f of signs){
   const z=.18*f
   poly(sand,[[x,y,z],[x+s*.57,y,z],[x+s*.29,y-.139,z],[x,y-.495,z]])
   B.band(x,y-.454,x+.406*s,y,z+.004*f,.063,brick)
   flower(x+.122*s,y-.127,z+.009*f,.094,emerald)
  }
 }
 function beam(x,y,w,h,art,span,depth=.49){
  box(x,y,0,w,h,depth,brick)
  for(const s of signs){
   box(x,y+s*(h/2-.025),0,w,.048,depth+.027,russet)
   box(x,y+s*(h/2-.058),0,w,.016,depth+.03,sand)
  }
  if(art)panel(x,y,depth/2+.009,span,h-.092,art)
 }
 // Main transom, inset tablet and upper fascia with paired paintings.
 beam(0,5.63,6,.5,null)
 for(let i=0;i<3;i++)panel((i-1)*1.769,5.63,.256,1.775,.357,picture(i))
 beam(0,6.338,6,.921,8,5.894,.536)
 beam(0,7.083,6,.579,[320,1024,450,144],1.764)
 for(const s of signs){
  panel(s*1.875,7.083,.255,1.775,.39,picture(s<0?4:5))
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
   for(const dx of signs)box(x+dx*.245,(foot+top)/2,0,.018,top-foot,.699,0xb07755)
   box(x,H-.047,0,.656,.197,1.59,red)
   box(x,H-.174,0,.643,.062,.989,gold)
   for(const f of signs){
    box(x,H-.283,f*.75,.323,.303,.818,red)
    box(x,H-.398,f*.756,.327,.093,.693,pine)
    flower(x,H-.255,f*1.164,.149,jade)
   }
  }
  brace(s*3,5.38,-s)
  brace(s*3.6,3.83,s)
  brace(s*(3.6+g.side),3.83,-s)
  beam(s*u,4.064,g.side,.468,picture(s<0?2:3),1.674)
  beam(s*u,4.556,g.side,.524,[s<0?780:1150,1024,360,144],1.905)
  beam(s*u,5.004,g.side,.379,picture(s<0?1:5),1.658)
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
