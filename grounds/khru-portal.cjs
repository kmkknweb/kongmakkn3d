// Khru Yen street portal. Keep the 4.89 m clear span from the site plan.
// Proportions from the three street views. Preserve the existing hinge axes.
const {PI,sin,cos}=Math
const red=0xc02a1e, vermilion=0xe34227, ox=0x852117, dark=0x6c2116,
 gold=0xf3b63d, honey=0xc58122, light=0xffdf84, white=0xfff7e3,
 cream=0xfff2d8, jade=0x19884a, pine=0x126635, bronze=0xa56528
const signs=[-1,1]

// The two passages and both vehicle leaves use the same open diamond casting.
function grille(B,x,w,h){
 const y=.074+h/2
 for(const f of signs){
  B.box(x+f*(w-.088)/2,y,0,.088,h,.095,jade)
  B.box(x,y+f*(h-.043)/2,0,w,.056,.1,pine)
 }
 // Staggered rows of gilded cast rosettes. The openings are real holes.
 const n=Math.round((w-.15)/.176),m=7
 const dx=(w-.148)/n,dy=(h-.095)/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const u=x+(i+.5-n/2)*dx,v=y+(j+.5-m/2)*dy
  for(const s of signs)for(const t of signs){
   B.band(u+s*dx/2,v,u,v+t*dy/2,0,.025,gold)
   B.poly(light,[[u,v+t*dy*.505,.004],[u+s*dx*.26,v+t*dy*.245,.004],[u,v+t*dy*.33,.004]])
  }
 }
 for(let j=0;j<=2*m;j++)for(let i=0;i<n+(j%2);i++){
  const u=x+(i+(1-j%2-n)/2)*dx,v=y+(j-m)*dy/2
  B.leaf(u,v,0,.057,.073,honey)
  for(const t of signs){
   B.leaf(u+t*.031,v,.004,.023,.032,gold)
   B.leaf(u,v+t*.034,.005,.021,.033,light)
  }
  B.disk(u,v,.01,.024,gold,6)
 }
 for(const f of signs)B.box(x+f*(w-.151)/2,y,0,.019,h,.023,light)
 for(let j=0;j<n;j++)for(const f of signs){
  const U=x+(j+.5-n/2)*dx,V=y+f*(h/2-.119)
  B.disk(U,V,.012,.047,bronze,8)
  B.leaf(U,V,.017,.029,.042,light)
 }
}

function build(B,g,art){
 const {box,band,poly,surface,leaf,disk}=B
 const span=g.w/2,inner=span+g.pier/2,side=span+g.pier+g.side/2
 const outer=side+(g.side+g.pier)/2
 // Profile is a series of [height,radius] pairs.
 function turn(x,y,z,profile,c,n=14){
  surface(n,profile.length-1,(i,a)=>{
   const [dy,r]=profile[i]
   return [x+r*cos(a),y+dy,z-r*sin(a)]
  },c)
 }
 function spear(x,y,z,h,r,c){
  turn(x,y,z,[[0,0],[.01,r*.71],[h*.21,r],[h*.49,r*.65],[h,0]],c,7)
 }
 function line(points,z,width,c){
  for(let i=1;i<points.length;i++)band(...points[i-1],...points[i],z,width,c)
 }
 function scroll(x,y,z,s,k,c=gold){
  const points=[]
  for(let j=0;j<19;j++){
   const a=PI*(.5+j*.106),r=k*(1-j*.045)
   points.push([x+s*r*cos(a),y+r*sin(a)])
  }
  line(points,z,.22*k,c)
  disk(x,y,z,.19*k,light,7)
 }
 function lotus(x,y,z,k,s=1){
  for(const dir of signs){
   const p=(a,b)=>[x+dir*a*k,y+s*b*k,z]
   poly(gold,[p(0,-.55),p(.28,-.12),p(.42,.49),p(.08,.18)])
   poly(light,[p(.16,-.16),p(.34,.33),p(.13,.14)])
  }
  leaf(x,y+.29*k*s,z,.128*k,.38*k,light)
  leaf(x,y+.27*k*s,z+.001*Math.sign(z),.055*k,.19*k,red)
 }
 function cornice(x,y,w,d,k){
  for(const [h,a,b,c] of [[0,.08,0,honey],[.06,.12,.08,red],[.16,.075,.16,gold],[.236,.065,.22,cream],[.314,.1,.30,red],[.405,.076,.36,light]])
   box(x,y+h*k,0,w+b*k,a*k,d+b*k,c)
  const n=Math.round(w/(.125*k))
  for(const f of signs)for(let j=0;j<n;j++)leaf(x+w*((j+.5)/n-.5),y+.306*k,f*(d/2+.157*k),.048*k,.082*k,gold)
 }
 function post(x,top){
  const tall=top>4
  const w=g.pier,d=tall?.905:.81
  box(x,top/2,0,w,top,d,cream)
  for(const [h,size,extra,c] of [[.12,.24,.145,white],[.28,.093,.21,cream],[.365,.091,.065,white],[.498,.18,-.025,white],[.625,.083,.155,light],[.729,.131,.112,white],[.831,.071,.035,gold]]){
   box(x,h,0,w+extra,size,d+extra,c)
  }
  const low=.82,high=top-.44,y=(low+high)/2
  box(x,y,d/2,.563,high-low,.035,red)
  // Gilded relief and the red inset are on the street face only.
  const z=d/2+.028
  art.panel(x,y,z,.57,high-low,[0,430,240,tall?1090:667],false,[1])
  for(const f of signs){
   box(x+f*.28,y,z,.021,high-low,.034,light)
   for(let j=0;j<6;j++){
    const h=.13+.031*j
    spear(x+f*(.023+j*.046),low+h/2-.023,z+.015,h,.032,gold)
    box(x+f*(.023+j*.046),low-.03,z+.015,.045,h+.073,.048,honey)
   }
  }
  capital(x,top,0,w,d)
 }
 function capital(x,y,z,w,d){
  for(const [dy,h,c] of [[-.436,.05,gold],[-.384,.052,jade],[-.329,.058,red],[-.147,.304,honey]])
   box(x,y+dy,z,w+.017,h,d+.033,c)
  for(const t of signs)for(let j=-4;j<=4;j++){
   const X=x+j*w/9,Z=z+t*(d/2+.024)
   turn(X,y-.289,Z,[[0,.029],[.055,.039],[.245,.049],[.31,.057]],gold,7)
   spear(X,y-.54,Z,.09,.045,light)
  }
 }
 // Paired scallops, rolled tips and a hanging lozenge at each arch centre.
 function arch(x,y,w,d,k){
  const half=w/2
  const profile=w>4?[[0,.94],[.05,.73],[.075,.48],[.107,.349],[.167,.265],[.229,.246],[.286,.269],[.32,.33],[.333,.424],[.31,.47],[.377,.416],[.437,.293],[.485,.269],[.865,.255],[1,.433]]:
   [[0,.88],[.066,.65],[.119,.418],[.172,.322],[.263,.249],[.374,.215],[.679,.215],[.824,.251],[1,.435]]
  box(x,y-.066*k,0,w,.134*k,d,red)
  for(const t of signs){
   const X=x+t*half
   for(let i=1;i<profile.length;i++){
    const pt=(j,f,top=false)=>[X-t*half*profile[j][0],y-(top?0:k*profile[j][1]),f*d/2]
    poly(honey,[pt(i-1,1),pt(i,1),pt(i,-1),pt(i-1,-1)])
    for(const f of signs){
     const z=f*(d/2+.005)
     poly(gold,[pt(i-1,f,true),pt(i,f,true),pt(i,f),pt(i-1,f)])
     for(const [offset,width,c] of [[-.049,.074,honey],[-.022,.027,light],[-.085,.022,light]]){
      const [a,b]=pt(i-1,f),[u,v]=pt(i,f)
      band(a,b+offset*k,u,v+offset*k,z+f*.007,width*k,c)
     }
    }
   }
   for(const f of signs){
    const z=f*(d/2+.021)
    scroll(X-t*.116*k,y-.34*k,z,t,.097*k,honey)
    for(let j=0;j<4;j++)leaf(X-t*(.042+.03*j)*k,y-(.22+.096*j)*k,z,.045*k,.123*k,light)
   }
  }
  for(const f of signs){
   const z=f*(d/2+.031)
   const n=Math.round(w/(.203*k))
   for(let j=0;j<n;j++){
    const a=x+((j+.5)/n-.5)*w
    const toward=a<x?-1:1
    const point=(u,v,d=0)=>[a+toward*u*k,y-v*k,z+f*d]
    poly(honey,[point(-.098,.215),point(-.12,.093),point(-.061,.032),point(.109,0),point(.063,.108),point(.09,.19)])
    poly(light,[point(-.079,.197,.003),point(-.087,.091,.003),point(-.055,.047,.003),point(.084,.018,.003),point(.022,.085,.003),point(.055,.163,.003)])
    leaf(a-.027*toward*k,y-.122*k,z+f*.006,.04*k,.061*k,gold)
   }
   for(const [a,c] of [[.293,honey],[.261,light],[.21,gold],[.16,honey],[.132,light],[.081,gold]])
    leaf(x,y-.206*k,z+f*(.3-a)*.08,a*k,a*k,c)
   turn(x,y-.574*k,z,[[0,.002],[.073*k,.051*k],[.16*k,.012]],gold,8)
  }
 }
 function hat(x,y,k){
  const profile=(pts,c)=>turn(x,y,0,pts.map(([a,r])=>[a*k,r*k]),c,18)
  profile([[0,.331],[.138,.33],[.18,.239],[.264,.216],[.379,.274]],white)
  profile([[.36,.283],[.434,.328],[.514,.322],[.575,.245]],red)
  profile([[.524,.236],[.61,.319],[.784,.368],[.891,.31],[1.06,.196],[1.263,0]],gold)
  profile([[.47,.248],[.711,.346]],jade)
  for(let i=0;i<16;i++){
   const a=PI*i/8
   turn(x+k*.299*cos(a),y+.444*k,k*.299*sin(a),[[0,.025*k],[.223*k,.047*k],[.297*k,.079*k],[.332*k,.022*k]],gold,7)
  }
 }
 // Small overlapping red roof tiles with a visible rounded end course.
 function tiles(point,n,m){
  // Overlapping fish-scale clay tiles with alternating half-width offsets.
  for(let j=0;j<m;j++)for(let i=0;i<n+(j%2);i++){
   const u=(i+.5-.5*(j%2))/n
   const p=(a,b,lift=0)=>{const q=point(Math.min(1,Math.max(0,u+a/n)),(j+b)/m);q[1]+=lift;return q}
   const c=[0xd74332,0xde4a36,0xd94834,0xc83727][(i+3*j)%4]
   const L=p(-.49,.25,.049),R=p(.49,.25,.049),T=p(0,-.18,.06)
   poly(c,[L,T,R,p(.49,1,.012),p(-.49,1,.012)])
   for(const f of signs)poly(ox,[T,f<0?L:R,p(f*.49,.25,.025),p(0,-.18,.036)])
  }
 }
 function naga(x,y,s){
  const P=(u,v,z=0)=>[x+s*u,y+v,z]
  const pts=[]
  for(let i=0;i<=48;i++){
   const t=i/48
   pts.push(P(-1.22+1.995*t,.089+(.117+.069*t)*(1-cos(t*PI*4))))
  }
  pts.push(P(.857,.103),P(.92,.154),P(.949,.227),P(.908,.325),P(.904,.41),P(.943,.503))
  surface(10,pts.length-1,(j,a)=>{
   const [X,Y]=pts[j],r=.085*(.51+.49*Math.min(j/14,1))
   const prev=pts[Math.max(j-1,0)],next=pts[Math.min(j+1,pts.length-1)]
   const theta=Math.atan2(next[1]-prev[1],next[0]-prev[0])
   return [X-r*sin(theta)*cos(a),Y+r*cos(theta)*cos(a),r*sin(a)]
  },0x118039)
  for(const f of signs){
   const z=.083*f
   for(let i=1;i<pts.length;i++){
    const [u,v]=pts[i],[a,b]=pts[i-1]
    band(a,b+.063,u,v+.063,f*.049,.018,red)
    for(let j=-1;j<=1;j++)leaf(u+j*.009,v+.032*j,z,.017,.019,i%2?0x51b34f:0x32914c)
   }
   for(const j of [14,34,50]){
    const [u,v]=pts[j]
    band(u-.044*s,v+.081,u+.041*s,v-.079,z+f*.005,.052,gold)
   }
   // The tail curls up on the column side, the gilded head looks outward.
   for(const [a,b,dir,k] of [[.938,.47,1,1],[-1.171,.068,-1,.83]]){
    const Q=(u,v)=>P(a+dir*u*k,b+v*k,z+f*.012)
    const curve=[[0,0],[.128,.041],[.24,.147],[.317,.3],[.288,.391],[.31,.504]]
    for(let j=1;j<curve.length;j++){
     const A=Q(...curve[j-1]),C=Q(...curve[j])
     band(A[0],A[1],C[0],C[1],A[2],.137*k/j**.48,gold)
     band(A[0],A[1],C[0],C[1],A[2]+f*.002,.04*k/j,light)
    }
    for(let j=1;j<4;j++)poly(gold,[Q(...curve[j-1]),Q(.092*j-.054,.143*j),Q(...curve[j])])
    scroll(x+s*(a+dir*.117*k),y+b+.104*k,z+f*.02,dir*s,.084*k,honey)
   }
   poly(gold,[P(.93,.53,z),P(1.184,.503,z),P(1.104,.439,z),P(1.198,.4,z),P(1.106,.366,z),P(.979,.405,z)])
   disk(x+s*1.024,y+.511,z+f*.032,.028,dark)
   band(x+s*1.08,y+.422,x+s*1.168,y+.41,z+f*.012,.017,red)
  }
 }
 function sideRoof(s){
  const x=s*(side+.548),y=4.038,w=1.448,d=1.014,h=.924
  box(x,y-.059,0,w*2,.162,d*2,red)
  for(const f of signs){
   const P=(u,v)=>[x+w*(2*u-1),y+h*v,d*f*(1-v)]
   poly(ox,[P(0,0),P(1,0),P(1,1),P(0,1)])
   tiles(P,16,8)
   box(x,y-.113,f*d,w*2,.152,.095,red)
   for(const t of signs)art.panel(x+t*w/2,y-.111,d+.052,w,.149,[778,224,756,186],false,[f])
   const X=x+f*w
   poly(red,[[X,y,d],[X,y,-d],[X,y+h,0]])
   for(const t of signs){
    const A=[X+f*.016,y,t*d],D=[X+f*.016,y+h,0]
    poly(gold,[A,D,[D[0],y+h-.24,0],[A[0],y,t*(d-.24)]])
    for(let i=0;i<7;i++){
     const v=i/7
     spear(X+f*.025,y+h*v,t*d*(1-v),.205,.064,light)
    }
   }
   if(f!==s)continue
   for(const v of signs){
    const p=(u,a)=>[X+f*a,y+h*u,v*d*(1-u)]
    poly(white,[p(0,0),p(0,-.145),p(1,-.145),p(1,0)])
    poly(white,[p(0,0),p(1,0),[X+f*.105,y+h+.543,0]])
   }
   spear(X+f*.102,y+h+.402,0,.401,.056,gold)
   for(const t of signs)spear(X,y-.098,t*d,.525,.076,red)
  }
  box(x,y+h+.053,0,w*2,.156,.241,white)
  for(const t of signs)for(const f of signs){
   const X=x+t*w
   const p=(v,a)=>[X-t*a,y+h*v+.069,f*d*(1-v)]
   poly(white,[p(0,0),p(1,0),p(1,.286),p(.78,.128),p(0,.104)])
  }
  naga(x-s*.035,y+h+.03,s)
 }
 // A freestanding seated figure, visible through the pavilion from both sides.
 function figure(){
  const skin=0xffe2b0,robe=0x59a344,Z=.555
  function oval(x,y,z,a,b,c,color){
   surface(12,8,(i,t)=>{
    const v=i*PI/8
    return [x+a*sin(v)*cos(t),y-b*cos(v),z+c*sin(v)*sin(t)]
   },color)
  }
  function limb(A,C,r,color){
   const [x,y,z]=A,dx=C[0]-x,dy=C[1]-y,dz=C[2]-z
   const a=Math.atan2(dy,dx),b=Math.atan2(dz,Math.hypot(dx,dy))
   surface(9,1,(i,t)=>{
    const u=r*cos(t),v=r*sin(t)
    return [x+dx*i-u*sin(a)-v*cos(a)*sin(b),y+dy*i+u*cos(a)-v*sin(a)*sin(b),z+dz*i+v*cos(b)]
   },color)
  }
  box(0,6.961,Z,.813,.174,.59,white)
  box(0,7.046,Z,.891,.054,.649,gold)
  oval(0,7.12,Z,.398,.099,.22,robe)
  oval(0,7.322,Z,.183,.233,.112,skin)
  oval(0,7.564,Z,.112,.141,.106,skin)
  for(const s of signs){
   const X=s*.162
   oval(X,7.157,Z+.054,.196,.085,.156,robe)
   limb([0,7.13,Z+.199],[s*.294,7.206,Z+.185],.048,skin)
   oval(.117*s,7.535,Z,.024,.064,.041,gold)
   oval(.044*s,7.57,Z+.098,.019,.007,.007,dark)
   for(const high of [0,1]){
    const shoulder=[X,7.401,Z],elbow=[s*(high?.37:.306),high?7.293:7.25,Z+(high?-.068:.138)]
    const hand=[s*(high?.411:.445),high?7.534:7.322,elbow[2]+.025]
    limb(shoulder,elbow,.046,skin)
    oval(...elbow,.046,.046,.046,skin)
    limb(elbow,hand,.036,skin)
    oval(...hand,.041,.059,.038,skin)
    turn(hand[0],hand[1]-.041,hand[2],[[0,.049],[.034,.049]],gold,8)
    spear(hand[0],hand[1]+.016,hand[2],high?.134:.115,.037,gold)
   }
  }
  turn(0,7.628,Z,[[0,.12],[.045,.141],[.067,.091],[.127,.065],[.154,.087],[.232,0]],gold)
  oval(0,7.518,Z+.102,.023,.008,.006,red)
  limb([-.151,7.17,Z+.121],[.16,7.456,Z+.103],.046,red)
  limb([-.133,7.152,Z+.159],[.166,7.441,Z+.14],.012,light)
  oval(0,7.303,Z+.156,.038,.043,.018,gold)
 }
 function pavilion(){
  const x=1.373,y=8.226,d=1.14,w=1.57,h=1.409
  box(0,6.811,0,3.232,.089,2.167,white)
  figure()
  for(const f of signs){
   for(const s of signs){
    const X=x*s,Z=.825*f
    box(X,7.422,Z,.327,1.197,.349,white)
    capital(X,8.058,Z,.333,.36)
    box(X,6.899,Z,.391,.101,.412,gold)
   }
   for(let j=-9;j<=9;j++)spear(j*.13,6.773,f*1.035,.211,.053,gold)
   art.panel(0,8.079,1.027,2.362,.196,[778,224,756,186],false,[f])
   for(const t of signs){
    const X=t*1.21,z=f*.99
    for(let i=0;i<6;i++){
     const a=i/6,b=(i+1)/6
     const P=(u,v)=>[X-t*u*.725,8-v*.781,z]
     poly(red,[P(a,0),P(b,0),P(b,(1-b)**2),P(a,(1-a)**2)])
    }
    scroll(t*1.026,7.797,z+f*.028,t,.176)
    scroll(t*.827,7.904,z+f*.031,-t,.088,light)
    for(let j=0;j<3;j++)lotus(t*(1.163-.04*j),7.458+j*.087,z+f*.04,.168,-1)
   }
  }
  box(0,8.067,0,3.225,.193,2.018,red)
  for(const [v,c] of [[8.19,gold],[8.256,red],[8.322,light]])box(0,v,0,3.445,.069,2.304,c)
  for(const s of signs){
   for(let i=-11;i<=11;i++)spear(i*.143,8.338,s*1.124,.2,.056,gold)
  }
  for(const s of signs){
   const P=(u,v)=>[s*w*(1-v),y+h*v+.128*(2*u-1)**4,d*(2*u-1)]
   for(let i=0;i<12;i++)poly(red,[P(i/12,0),P((i+1)/12,0),P((i+1)/12,1),P(i/12,1)])
   tiles(P,12,9)
   // Transverse gables rise behind the front and rear pediments.
   const Q=(u,v)=>[1.296*(2*u-1),y+.357+1.358*v+.218*(2*u-1)**6,s*.934*(1-v)]
   for(const u of [0,1]){
    const p=Q(u,1),b=Q(u,0)
    poly(red,[[b[0],y-.01,0],[b[0],y-.01,b[2]],b,p])
    poly(gold,[p,b,[b[0],b[1]-.114,b[2]],[p[0],p[1]-.114,p[2]]])
    spear(p[0],p[1]-.23,0,.627,.081,light)
   }
   tiles(Q,14,8)
   const z=d*s
   const H=y+h+.128
   poly(red,[[-w,y,z],[w,y,z],[0,H,z]])
   // Use a triangular UV patch, leaving the pitched silhouette clear of sky.
   const uv=(u,v)=>[(280+1232*u)/1536,(440+636*v)/1536]
   art.poly(0xffffff,[[-w,y,z+s*.009],[w,y,z+s*.009],[0,H,z+s*.009]],[uv(0,1),uv(1,1),uv(.5,0)])
   for(const f of signs){
    const X=f*w
    for(const [off,width,c] of [[.0,.184,honey],[.047,.117,light],[.091,.07,gold]])
     band(X,y+.095+off,0,H+off,z+s*off,width,c)
    for(let j=0;j<14;j++){
     const u=(j+.5)/14
     lotus(X*(1-u),y+.162+u*(H-y),z+s*.115,.169)
     leaf(X*(1-u),y+.074+u*(H-y),z+s*.119,.055,.075,light)
    }
    const point=(u,a)=>[X+f*(.083*u-a*(1-u)**3),y+.157+u*1.707,z+.032*s]
    for(let i=0;i<8;i++){
     const a=i/8,b=(i+1)/8
     poly(white,[point(a,0),point(b,0),point(b,.372),point(a,.372)])
     spear(X+f*.083*a,y+.13+a*1.697,z,.328-i*.023,.081-i*.008,gold)
    }
    spear(X,y+.119,z+s*.079,1.558,.063,red)
   }
  }
  box(0,9.588,0,.17,.121,2.29,gold)
  // Tiered finial with glazed green inset and a tapering brass needle.
  turn(0,9.65,0,[[0,.679],[.155,.624],[.311,.483],[.51,.45],[.652,.262]],white,24)
  for(let i=0;i<16;i++)spear(.483*cos(i*PI/8),9.754,.483*sin(i*PI/8),.471,.102,gold)
  turn(0,10.074,0,[[0,.407],[.207,.344],[.349,.227]],jade)
  for(let i=0;i<10;i++)spear(.325*cos(i*PI/5),10.06,.325*sin(i*PI/5),.307,.053,gold)
  turn(0,10.346,0,[[0,.27],[.06,.25],[.142,.142],[.242,.246],[.325,.25],[.452,.165],[.555,.086],[.633,.169],[.762,.139],[.89,.065],[1.009,.092],[1.024,.064],[1.817,.015],[1.877,.048],[1.964,0]],gold,20)
  for(const [dy,r] of [[.125,.191],[.534,.128],[.835,.104],[1.014,.081]])
   turn(0,10.346+dy,0,[[0,r],[.045,r*1.09],[.079,r*.8]],red)
 }
 for(const s of signs){
  post(s*inner,6.346)
  post(s*outer,3.881)
  const x=s*side
  box(x,3.53,0,g.side,.704,.751,red)
  // Two matching street inscriptions. No invented rear lettering.
  art.panel(x,3.542,.386,g.side,.657,[0,224,760,190],false,[1])
  arch(x,3.183,g.side,.788,.796)
  sideRoof(s)
 }
 box(0,5.829,0,g.w,1.022,.866,red)
 arch(0,5.344,g.w,.878,1.097)
 art.panel(0,5.884,.443,g.w,.752,[0,0,1536,210],false,[1])
 for(const f of signs)for(const t of signs){
  const X=t*1.953
  for(let i=0;i<7;i++)lotus(X+t*(i-3)*.11,6.642,f*1.088,.122)
 }
 cornice(0,6.346,7.478,1.849,1)
 for(const s of signs){
  hat(s*inner,6.782,1.067)
  for(const f of signs){
   for(let i=0;i<10;i++)spear(s*(2.569+.098*i),6.766,f*.994,.247,.048,gold)
   const x=s*2.087,z=f*1.012
   for(const v of signs){
    band(x+v*.336,6.801,x,7.32,z,.087,gold)
    band(x+v*.204,6.812,x,7.224,z,.068,red)
   }
   for(const t of signs)for(let i=0;i<6;i++)
    leaf(x+t*(.335-.052*i),6.819+i*.082,z+f*.01,.051,.098,light)
   spear(x,7.24,z,.242,.061,light)
   spear(3.728*s,6.701,z,.467,.076,gold)
   scroll(3.525*s,6.879,z,s,.115)
  }
 }
 pavilion()
 // Flush paving down the vehicle opening, flaring out at the kerb.
 const edge=(s,t)=>[s*(span+.104+.978*t**8),.418+t*(9.645+.713*s)]
 for(let i=0;i<16;i++){
  const t=i/16,T=(i+1)/16
  function at(s,u,y,offset=0){
   const [x,z]=edge(s,u)
   return [x+offset*s,y,z]
  }
  poly(0xb3a69a,[at(-1,t,.016),at(-1,T,.016),at(1,T,.016),at(1,t,.016)])
  for(const s of signs){
   const c=i%2?white:0xf2a148
   if(i===15)poly(c,[at(s,T,.115,-.087),at(s,T,.115,.087),at(s,T,.014,.087),at(s,T,.014,-.087)])
   poly(c,[at(s,t,.115,-.087),at(s,T,.115,-.087),at(s,T,.115,.087),at(s,t,.115,.087)])
   for(const k of [-.087,.087])poly(c,[at(s,t,.115,k),at(s,T,.115,k),at(s,T,.014,k),at(s,t,.014,k)])
  }
 }
 for(const s of signs){
  const x=s*(span+.581)
  turn(x,0,7.165,[[0,.118],[.132,.079],[.219,.057],[.941,.057],[.964,.093],[1.006,.066]],0xb2aba0)
  spear(x,.998,7.165,.184,.084,gold)
 }
}
module.exports={build,grille}
