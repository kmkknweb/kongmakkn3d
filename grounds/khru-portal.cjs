// Khru Yen street portal. Keep the 4.89 m clear span from the site plan.
// The other dimensions follow the proportions of the oblique street photo.
const {PI,sin,cos}=Math
const red=0xc02a1e, vermilion=0xe34227, ox=0x852117, dark=0x6c2116,
 gold=0xf3b63d, honey=0xc58122, light=0xffdf84, white=0xfff7e3,
 cream=0xffe4ae, jade=0x19884a, pine=0x126635, bronze=0xa56528
const signs=[-1,1]

// The two passages and both vehicle leaves use the same open diamond casting.
function grille(B,x,w,h){
 const y=.074+h/2
 for(const f of signs){
  B.box(x+f*(w-.088)/2,y,0,.088,h,.095,jade)
  B.box(x,y+f*(h-.043)/2,0,w,.056,.1,pine)
 }
 const n=Math.round((w-.15)/.241),m=8
 const dx=(w-.148)/n,dy=(h-.095)/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const u=x+(i+.5-n/2)*dx,v=y+(j+.5-m/2)*dy
  for(const s of signs)for(const t of signs){
   B.band(u+s*dx/2,v,u,v+t*dy/2,0,.048,gold)
   B.poly(light,[[u,v+t*dy*.505,.003],[u+s*dx*.27,v+t*dy*.245,.003],[u,v+t*dy*.33,.003]])
  }
  B.leaf(u,v+dy*.5,.006,.084,.095,gold)
  B.leaf(u,v+dy*.5,.009,.028,.046,light)
 }
 for(let j=0;j<=m;j++)B.box(x,y+(j-m/2)*dy,0,w-.135,.016,.028,gold)
 for(const f of signs)B.box(x+f*(w-.151)/2,y,0,.019,h,.023,light)
 for(let j=0;j<n;j++)for(const f of signs){
  const U=x+(j+.5-n/2)*dx,V=y+f*(h/2-.119)
  B.disk(U,V,.012,.047,bronze,8)
  B.leaf(U,V,.017,.029,.042,light)
 }
}

function build(B,g){
 const {box,band,poly,surface,leaf,ring,disk,panel}=B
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
  turn(x,y,z,[[0,0],[.01,r*.71],[h*.21,r],[h*.49,r*.65],[h,0]],c,10)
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
  const low=.87,high=top-.42,y=(low+high)/2
  const count=tall?10:6,k=(high-low)/count
  box(x,y,0,w-.175,high-low,d+.036,red)
  box(x,y,0,w-.284,high-low,d+.058,vermilion)
  for(const f of signs){
   const z=f*(d/2+.039)
   for(const s of signs){
    box(x+s*(w/2-.131),y,0,.033,high-low,d+.078,light)
    box(x+s*(w/2-.048),y,0,.024,high-low,d+.045,gold)
   }
   for(let j=0;j<count;j++){
    const v=low+(j+.46)*k
    lotus(x,v,z,k*.909)
    for(const s of signs)scroll(x+s*.127,v+.077,z+f*.008,s,.071,light)
    for(const s of signs)band(x+s*.182,v+k*.203,x+s*.214,v-k*.22,z,.022,light)
   }
  }
  for(let i=-3;i<=3;i++)box(x+i*.097,top-.28,0,.047,.269,d+.115,light)
  box(x,top-.42,0,w+.035,.07,d+.079,honey)
  box(x,top-.115,0,w+.116,.096,d+.155,gold)
  box(x,top-.012,0,w+.186,.096,d+.222,red)
 }
 // Pierced, scalloped gold brackets just below each lintel.
 function arch(x,y,w,d,k){
  box(x,y-.057*k,0,w,.117*k,d,red)
  for(const f of signs){
   const z=f*(d/2+.005)
   for(const s of signs){
    const X=x+s*w/2
    const at=(u,v)=>[X-s*k*u,y-k*v,z]
    const contour=[[0,1.03],[.123,.744],[.164,.547],[.204,.439],[.316,.31],[.442,.246],[.607,.229],[.732,.242],[.874,.289],[.967,.355],[1.035,.487],[1.114,.313],[1.25,.235],[1.55,.17]]
    for(let i=1;i<contour.length;i++){
     const [a,b]=contour[i-1],[u,v]=contour[i]
     poly(gold,[at(a,0),at(u,0),at(u,v),at(a,b)])
     band(...at(a,b).slice(0,2),...at(u,v).slice(0,2),z+f*.004,.037*k,light)
    }
    scroll(X-s*.174*k,y-.24*k,z+.014*f,s,.158*k,ox)
    scroll(X-s*.993*k,y-.218*k,z+.014*f,s,.109*k,honey)
   }
   const n=Math.round(w/(.159*k))
   for(let j=0;j<n;j++)leaf(x+((j+.5)/n-.5)*w,y-.134*k,z+f*.006,.075*k,.116*k,light)
   lotus(x,y-.188*k,z+.009*f,.328*k,-1)
  }
 }
 function hat(x,y,k){
  const profile=(pts,c)=>turn(x,y,0,pts.map(([a,r])=>[a*k,r*k]),c,18)
  profile([[0,.331],[.138,.33],[.18,.239],[.264,.216],[.379,.274]],white)
  profile([[.36,.283],[.434,.328],[.514,.322],[.575,.245]],red)
  profile([[.524,.236],[.61,.319],[.784,.384],[.896,.296],[1.26,0]],gold)
  for(let i=0;i<12;i++){
   const a=PI*i/6
   spear(x+k*.317*cos(a),y+.54*k,k*.317*sin(a),k*.348,.068*k,i%2?honey:light)
  }
 }
 // Small overlapping red roof tiles with a visible rounded end course.
 function tiles(point,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const u=i/n,v=(i+1)/n,a=j/m,b=(j+1)/m
   const p=(s,t,dy=0)=>{const q=point(s,t);q[1]+=dy;return q}
   const mid=(u+v)/2,c=[0xd54830,0xdf533b,0xd95038,0xc53d2d][(i+3*j)%4]
   // A raised lip on every tile gives each course a separate depth.
   const L=p(u,a,.049),R=p(v,a,.049),T=p(mid,a-.035,.063)
   const back=p(mid,b,.029),tip=p(mid,a-.035,.024)
   poly(c,[L,T,back,p(u,b,.018)])
   poly(c,[T,R,p(v,b,.018),back])
   poly(0xa92f20,[L,T,tip,p(u,a,.017)])
   poly(0xb73628,[T,R,p(v,a,.017),tip])
  }
 }
 function naga(x,y,s){
  const P=(u,v,z=0)=>[x+s*u,y+v,z]
  const pts=[]
  for(let i=0;i<=42;i++){
   const t=i/42
   pts.push(P(-1.35+2.4*t,.09+.156*(1+cos(t*PI*4))))
  }
  pts.push(P(1.15,.319),P(1.207,.382),P(1.195,.482),P(1.218,.567))
  for(const u of [-.75,.45])turn(x+s*u,y-.064,0,[[0,.119],[.109,.065],[.157,.066]],jade)
  turn(x+s*1.228,y+.45,0,[[0,.034],[.073,.109],[.159,.126],[.252,.012]],gold)
  turn(x+s*1.455,y+.68,0,[[0,.048],[.065,.064],[.145,0]],light)
  surface(8,pts.length-1,(j,a)=>{
   const [X,Y]=pts[j],r=.089*(.6+.4*Math.min(j/6,1))
   return [X,Y+r*cos(a),r*sin(a)]
  },jade)
  for(const f of signs){
   const z=.078*f
   for(let j=2;j<42;j+=2)leaf(pts[j][0],pts[j][1]+.01,z,.047,.044,0x6bbc51)
   for(let i=0;i<3;i++)poly(gold,[P(1.18,.45,z),P(.911+.055*i,.745+i*.088,z),P(1.058,.606,z)])
   poly(gold,[P(1.13,.601,z),P(1.285,.712,z),P(1.487,.774,z),P(1.433,.676,z),P(1.224,.511,z)])
   band(x+s*1.175,y+.562,x+s*1.48,y+.723,z,.085,light)
   band(x+s*1.268,y+.547,x+s*1.479,y+.66,z+f*.014,.042,red)
   disk(x+s*1.292,y+.643,z+f*.023,.029,dark)
  }
 }
 function sideRoof(s){
  const x=s*(side+.435),y=4.038,w=1.566,d=1.014,h=.924
  box(x,y-.059,0,w*2,.162,d*2,red)
  for(const f of signs){
   const P=(u,v)=>[x+w*(2*u-1),y+h*v,d*f*(1-v)]
   poly(ox,[P(0,0),P(1,0),P(1,1),P(0,1)])
   tiles(P,17,6)
   box(x,y-.113,f*d,w*2,.152,.095,red)
   for(let i=-10;i<=10;i++)leaf(x+i*.142,y-.097,f*(d+.053),.058,.088,gold)
   const X=x+f*w
   poly(white,[[X,y,d],[X,y,-d],[X,y+h,0]])
   if(f!==s)continue
   for(const v of signs){
    const p=(u,a)=>[X+f*a,y+h*u,v*d*(1-u)]
    poly(white,[p(0,0),p(0,-.145),p(1,-.145),p(1,0)])
    poly(white,[p(0,0),p(1,0),[X+f*.105,y+h+.543,0]])
   }
   spear(X+f*.102,y+h+.402,0,.401,.056,gold)
   for(const t of signs)spear(X,y-.098,t*d,.525,.076,red)
  }
  box(x,y+h+.028,0,w*2,.149,.241,white)
  naga(x-s*.115,y+h+.03,s)
 }
 function pavilion(){
  // Leave daylight between the four white columns above the entablature.
  const x=1.373,y=8.226,d=1.14,w=1.649,h=1.307
  box(0,6.793,0,3.232,.174,2.167,white)
  box(0,6.905,0,3.211,.079,2.145,gold)
  for(const f of signs){
   for(const s of signs){
    const X=x*s,Z=.825*f
    turn(X,6.922,Z,[[0,.206],[.078,.225],[.155,.152],[.979,.144],[1.093,.23]],white)
    for(const dy of [.053,.992,1.11])turn(X,6.922+dy,Z,[[0,.216],[.063,.232],[.097,.204]],gold)
    for(let j=0;j<8;j++)spear(X+.146*cos(PI*j/4),7.837,Z+.146*sin(PI*j/4),.241,.044,honey)
   }
   // Gilded cutwork apron in front of the upper chamber.
   box(0,7.012,f*.944,2.39,.156,.126,cream)
   for(let j=-8;j<=8;j++)lotus(j*.139,7.091,f*1.019,.175)
  }
  arch(0,7.966,x*2,1.796,.525)
  cornice(0,7.964,3.231,2.005,.738)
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
   poly(red,[[-w,y,z],[w,y,z],[0,y+h+.128,z]])
   for(const f of signs){
    const X=f*w
    for(const [off,width,c] of [[.0,.222,honey],[.047,.155,light],[.091,.083,gold]]){
     band(X,y+.095+off,0,y+h+.128+off,z+s*off,width,c)
    }
    for(let j=0;j<10;j++){
     const u=(j+.5)/10
     lotus(X*(1-u),y+.109+u*h,z+s*.115,.168)
    }
    for(const [u,v,r] of [[.995,.328,.152],[.651,.442,.257],[.237,.905,.145]]){
     scroll(f*u,y+v,z+s*.052,f,r)
    }
    spear(X,y+.079,z,1.635,.116,gold)
    spear(X,y+.098,z+s*.079,1.418,.078,red)
    for(let j=0;j<4;j++)spear(X-f*.113*j,y+.081+j*.113,z+s*.025,.66-j*.1,.082,gold)
   }
   lotus(0,y+.488,z+s*.071,.872)
   for(let j=-7;j<=7;j++)leaf(j*.165,y+.134,z+s*.052,.061,.094,light)
  }
  box(0,9.588,0,.17,.121,2.29,gold)
  // Tiered finial with glazed green inset and a tapering brass needle.
  turn(0,9.65,0,[[0,.679],[.155,.624],[.311,.483],[.51,.45],[.652,.262]],white,24)
  for(let i=0;i<16;i++)spear(.483*cos(i*PI/8),9.754,.483*sin(i*PI/8),.471,.102,gold)
  turn(0,10.074,0,[[0,.407],[.207,.344],[.349,.227]],jade)
  for(let i=0;i<10;i++)spear(.325*cos(i*PI/5),10.06,.325*sin(i*PI/5),.307,.053,gold)
  turn(0,10.346,0,[[0,.403],[.125,.337],[.213,.231],[.371,.191],[.549,.108],[.597,.166],[.813,.093],[1.964,0]],gold,20)
  for(let i=0;i<6;i++)turn(0,10.422+i*.176,0,[[0,.285-i*.043],[.072,.297-i*.043],[.104,.262-i*.043]],i%2?light:honey)
 }
 for(const s of signs){
  post(s*inner,6.346)
  post(s*outer,3.881)
  const x=s*side
  box(x,3.466,0,g.side,.851,.751,red)
  arch(x,3.067,g.side,.788,.57)
  for(const f of signs){
   const z=f*.397
   for(const v of signs){
    line([[x+v*.97,3.724],[x+v*.78,3.679],[x+v*.59,3.776],[x,3.793]],z,.041,gold)
    line([[x+v*1,3.181],[x+v*.688,3.243],[x+v*.325,3.165],[x,3.158]],z,.048,gold)
    scroll(x+v*.814,3.381,z,v,.14)
    scroll(x+v*.442,3.454,z,-v,.097)
   }
   lotus(x,3.431,z,.336)
  }
  sideRoof(s)
 }
 box(0,5.829,0,g.w,1.022,.866,red)
 arch(0,5.344,g.w,.878,.873)
 panel(0,5.876,.446,4.245,.687,9)
 for(const f of signs){
  for(const s of signs){
   scroll(s*2.199,5.676,f*.455,s,.149)
   scroll(s*2.199,6.037,f*.455,-s,.149)
   for(let j=0;j<2;j++)lotus(s*(2.021+j*.21),6.152,f*.462,.161)
  }
 }
 cornice(0,6.346,7.478,1.849,1)
 for(const s of signs){
  hat(s*inner,6.782,1.184)
  for(const f of signs){
   for(let i=0;i<10;i++)spear(s*(2.569+.098*i),6.766,f*.95,.247,.048,white)
   const x=s*2.087,z=f*.88
   for(const v of signs){
    band(x+v*.336,6.801,x,7.32,z,.087,gold)
    band(x+v*.204,6.812,x,7.224,z,.068,red)
   }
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
