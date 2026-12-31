// A-05 footprint, elevation proportions estimated from the exterior photographs.
// Four identical porticoes. The core and its cap are permanently opaque.
const T=require('three')
const core=2.95
function shrine([cx,cz]){
 const pos=[],rgb=[],idx=[],palette=new Map()
 const {PI,sin,cos}=Math
 let turn=0
 function vertex([x,y,z],c){
  if(!palette.has(c))palette.set(c,new T.Color(c).toArray())
  const i=pos.length/3
  pos.push(cx+[x,z,-x,-z][turn],y,cz+[z,-x,-z,x][turn])
  rgb.push(...palette.get(c))
  return i
 }
 function face(c,...points){
  const i=pos.length/3
  for(const p of points)vertex(p,c)
  for(let j=2;j<points.length;j++)idx.push(i,i+j-1,i+j)
 }
 function block(x,y,z,w,h,d,c){
  const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2
  const a=[l,b,f],e=[r,b,f],m=[r,t,f],n=[l,t,f],A=[l,b,k],E=[r,b,k],M=[r,t,k],N=[l,t,k]
  face(c,a,e,m,n);face(c,E,A,N,M);face(c,n,m,M,N)
  face(c,A,E,e,a);face(c,A,a,n,N);face(c,e,E,M,m)
 }
 function lathe(x,z,profile,c,n=16,stretch=1){
  let prev
  for(const [y,r] of profile){
   const row=[]
   for(let i=0;i<n;i++){
    const a=i*2*PI/n,j=vertex([x+r*sin(a),y,z+stretch*r*cos(a)],c)
    row.push(j)
    if(prev){
     const l=(i+1)%n
     idx.push(prev[i],prev[l],j,j,prev[l],row[0]+l)
    }
   }
   prev=row
  }
 }
 function oval(x,y,z,w,h,d,c,n=10){
  lathe(x,z,Array.from({length:9},(_,j)=>[y-h*cos(j*PI/8),w*sin(j*PI/8)]),c,n,d/w)
 }
 // A narrow ribbon in the facade plane, for filigree and inlaid borders.
 function line(x,y,X,Y,z,w,c){
  const f=.5*w/Math.hypot(X-x,Y-y),a=(Y-y)*f,b=(x-X)*f
  face(c,[x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z])
 }
 const white=0xfff8e5,shade=0xe1dcca,stone=0xc7bdae,grey=0x69615f,coal=0x403b39,
  red=0x931e24,rose=0xc44640,dark=0x5c191d,wood=0x432620,bronze=0x9a5526,gold=0xe4a334,light=0xffdc7c
 function lotus(x,y,z,r,c=gold){
  for(let j=0;j<8;j++){
   const a=j*PI/4,p=(h,w)=>[x+r*(h*sin(a)+w*cos(a)),y+r*(h*cos(a)-w*sin(a)),z]
   face(c,p(.09,0),p(.58,.2),p(1,0),p(.58,-.2))
  }
  face(light,[x-r*.22,y,z+.005],[x,y-r*.22,z+.005],[x+r*.22,y,z+.005],[x,y+r*.22,z+.005])
 }
 function scroll(x,y,z,r,s){
  let px=x,py=y
  for(let j=0;j<=20;j++){
   const a=j*.39,t=r*(1-j*.042),u=x+s*t*sin(a),v=y-t*cos(a)
   if(j)line(px,py,u,v,z,.028+r*.058,gold)
   if(j%4===1&&j<12)lotus(u,v,z+.006,.29*t,light)
   px=u;py=v
  }
 }
 block(0,.025,0,13.9,.05,13.9,stone)
 block(0,.5,0,8.34,.9,8.34,shade)
 block(0,.98,0,8.56,.14,8.56,white)
 block(0,2.96,0,core*2,3.86,core*2,white)
 block(0,4.71,0,6.31,.64,6.31,dark)
 block(0,4.476,0,6.47,.123,6.47,red)
 block(0,4.561,0,6.5,.047,6.5,gold)
 function facade(){
  // Six dark stone treads with pale nosings and stepped balustrades.
  for(let j=0;j<6;j++){
   const y=.05+(j+1)/6,z=5.93-j*.30
   block(0,(y+.05)/2,z,2.6,y-.05,.304,j%2?grey:coal)
   block(0,y-.02,z+.152,2.6,.04,.025,shade)
   for(const s of [-1,1]){
    block(s*1.42,(y+.62)/2,z,.56+y,.31,.305,white)
    block(s*1.42,y+.60,z,.36,.078,.315,shade)
   }
  }
  for(const s of [-1,1]){
   for(const [x,z,h] of [[1.42,5.99,.95],[1.42,4.08,1.96],[2.72,4.08,1.96],[4.08,4.08,1.96]]){
    block(s*x,h/2,z,.38,h,.38,white)
    block(s*x,h,z,.46,.12,.46,shade)
    lathe(s*x,z,[[h+.06,.14],[h+.1,.105],[h+.15,.125],[h+.24,.06],[h+.33,0]],gold,10)
   }
   block(s*2.79,1.37,4.07,2.48,.68,.24,white)
   for(const y of [1.18,1.64,1.76])block(s*2.79,y,4.07,2.51,.085,.34,y===1.76?white:shade)
   for(const [x,z] of (s===1?[[1.39,3.91],[2.79,2.79]]:[[1.39,3.91]])){
    const col=(y,w,h,c)=>block(s*x,y,z,w,h,w,c)
    col(1.39,.53,.73,white);col(1.72,.61,.13,shade);col(1.85,.49,.15,white)
    col(3.12,.36,2.56,white)
    for(const [y,w,h,c] of [[2.53,.394,.32,0xd11f54],[2.74,.39,.035,gold],[2.79,.39,.032,0x168468],[4.04,.42,.21,bronze],[4.18,.52,.13,gold],[4.28,.64,.08,light],[4.37,.71,.12,bronze]])col(y,w,h,c)
    for(let i=-2;i<=2;i++)line(s*x+i*.064,3.91,s*x+i*.082,4.16,z+.22,.032,light)
   }
   // Closed, dark recessed entrance behind the exterior columns.
   block(s*.575,2.53,core+.026,1.15,2.96,.05,wood)
   for(const x of [.04,1.10])block(s*x,2.54,core+.065,.047,2.95,.04,bronze)
   block(s*1.195,2.54,core+.09,.13,2.98,.18,gold)
   for(const y of [1.29,3.78])block(s*.57,y,core+.06,1.05,.042,.03,bronze)
   face(bronze,[s*1.26,3.55,4.05],[s*1.26,4.39,4.05],[s*.49,4.39,4.05])
   scroll(s*.999,4.08,4.066,.235,s)
  }
  block(0,4.14,core+.095,2.59,.23,.19,bronze)
  block(0,4.92,3.758,3.43,1.006,.816,red)
  block(0,4.44,3.65,3.47,.19,1.04,dark)
  for(let j=-3;j<=3;j++)lotus(j*.29,4.35,4.19,j===0?.24:.153)
  for(const [y,w,h,c] of [[4.5,3.8,.13,gold],[4.62,3.58,.11,bronze],[4.97,3.32,.64,dark],[5.31,3.63,.095,gold],[5.4,3.57,.075,light]])block(0,y,3.76,w,h,.89,c)
  for(const s of [-1,1]){
   for(const x of [.34,.98])scroll(x*s,4.98,4.22,.277,s)
   block(1.44*s,4.97,4.23,.136,.6,.12,white)
  }
  lotus(0,4.97,4.235,.265)
  for(let i=-13;i<=13;i++)lotus(i*.126,4.63,4.24,.069,light)
 }
 function roof(){
  // The outer two gables overlap the pitched cross at its centre.
  for(const [front,back,w,peak,eave] of [[2.87,0,2.38,8.93,5.7],[3.68,2.84,2.18,8.56,5.55],[4.48,3.65,1.97,8.2,5.37]]){
   const pitch=(peak-eave)/w
   block(0,(eave+4.87)/2,(front+back-.3)/2,2*w,eave-4.87,front-back-.3,red)
   face(red,[-w,eave,front],[w,eave,front],[0,peak,front])
   for(const s of [-1,1]){
    const P=(x,z,dy=0)=>[s*x,peak-pitch*x+dy,z]
    // Diamond courses, using the same vertex-colour batch as the eaves.
    const n=17
    for(let i=0;i<n;i++){
     const a=w*i/n,b=w*(i+1)/n
     face(0x8a3126,P(a,front),P(b,front),P(b,Math.max(back,b)),P(a,Math.max(back,a)))
     for(let z=front-.115-(i%2)*.108;z>Math.max(back,b)+.04;z-=.216){
      const m=(a+b)/2
      face([0xb4482a,0xc04f30,0xb64127,0xca5632][(i+Math.round(9*z))%4],
       P(a,z-.099,.012),P(a,z+.099,.012),P(m,z+.099,.019),P(b+.025,z,.027),P(m,z-.099,.019))
     }
    }
    const inner=Math.max(w,back)
    block(s*w,eave-.11,(front+inner)/2,.14,.23,front-inner,red)
    block(s*w,eave-.14,(front+inner)/2,.17,.04,front-inner,rose)
    face(red,P(0,front),P(w,front),P(w,front,-.17),P(0,front,-.17))
    for(const [dy,width,c,z] of [[-.055,.25,dark,.015],[.02,.143,gold,.023],[.07,.046,light,.03]])
     line(0,peak+dy,s*w,eave+dy,front+z,width,c)
    for(let j=1;j<=16;j++){
     const x=w*j/17,y=peak-pitch*x
     face(light,[s*x,y+.06,front+.04],[s*(x+.082),y+.175,front+.04],[s*(x+.074),y-.016,front+.04])
    }
    const flame=(x,y,z)=>{
     const p=(dx,dy)=>[s*(x+dx),y+dy,z]
     face(gold,p(-.23,.31),p(0,-.07),p(.17,.17),p(.16,.43))
     face(light,p(.16,.4),p(.17,.16),p(.28,.73))
     scroll(s*x,y+.2,z+.012,.132,s)
    }
    flame(w,eave,front+.057)
    // Broad lower skirt running down to the hip.
    const outer=w+.65,limit=Math.max(back,outer)
    face(0xb74c31,P(w,front,-.14),[s*outer,eave-.77,front],[s*outer,eave-.77,limit],P(w,inner,-.14))
    block(s*outer,eave-.85,(limit+front)/2,.13,.19,Math.max(.04,front-limit),red)
    block(s*outer,eave-.81,(limit+front)/2,.142,.042,Math.max(.04,front-limit),rose)
    line(s*w,eave-.13,s*outer,eave-.77,front+.025,.16,dark)
    line(s*w,eave-.09,s*outer,eave-.73,front+.03,.065,gold)
    flame(outer,eave-.76,front+.04)
   }
   block(0,peak+.012,(front+back)/2,.1,.09,front-back,light)
   lathe(0,front+.025,[[peak-.17,.11],[peak+.01,.075],[peak+.29,0]],gold,8)
  }
  // Front tympanum, mirrored vine scrolls and a lotus drop.
  const z=4.536
  face(0x691c1c,[-1.72,5.46,z],[1.72,5.46,z],[0,7.95,z])
  for(const s of [-1,1]){
   line(s*1.73,5.46,0,7.95,z+.006,.052,light)
   for(const [x,y,r] of [[.79,5.99,.405],[.35,6.59,.273],[.21,7.14,.145],[1.28,5.68,.128],[.28,5.66,.137]])scroll(s*x,y,z+.02,r,s)
   for(let i=0;i<7;i++)lotus(s*(1.49-i*.2),5.63+i*.294,z+.03,.092,light)
   line(s*.04,5.58,s*.04,7.3,z+.018,.046,bronze)
  }
  for(const [y,r] of [[5.96,.366],[6.43,.17],[6.9,.15],[7.53,.17]])lotus(0,y,z+.04,r,light)
  block(0,5.42,4.386,3.74,.09,.387,gold)
  for(let i=-11;i<=11;i++)lotus(i*.15,5.42,4.59,.065,light)
 }
 for(turn=0;turn<4;turn++){facade();roof()}
 turn=0
 // White, red and gilt lotus tiers taper to a small gold finial.
 for(let j=0;j<5;j++){
  const h=8.54+j*.465,r=.747-j*.052
  lathe(0,0,[[h,r*.82],[h+.074,r],[h+.172,r*.98],[h+.23,r*.81]],red,32)
  lathe(0,0,[[h+.12,r*1.02],[h+.166,r*1.02],[h+.21,r*.92],[h+.238,r*.88]],gold,32)
  lathe(0,0,[[h+.205,r*.91],[h+.368,r*.89],[h+.52,r*.74]],white,32)
  for(let i=0;i<20;i++){
   const a=i*PI/10,p=(b,y,f)=>[sin(a+b)*r*f,h+y,cos(a+b)*r*f]
   face(light,p(-.14,.18,.99),p(.14,.18,.99),p(0,.383,.93))
  }
 }
 oval(0,10.97,0,.38,.51,.38,white,20)
 lathe(0,0,[[11.36,.15],[11.45,.13],[11.69,0]],gold)
 // Exterior ornaments flanking the front steps.
 for(const s of [-1,1]){
  const x=s*3.25,z=5.65
  block(x,.118,z,.95,.14,1.49,grey)
  oval(x,.96,z,.425,.52,.677,white,14)
  for(const u of [-1,1]){
   for(const v of [-1,1])lathe(x+.229*u,z+.381*v,[[.18,.143],[.26,.135],[.51,.105],[.836,.156]],white,10)
   oval(x+.324*u,1.17,z+.42,.22,.335,.105,shade)
   oval(x+.18*u,1.22,z+.758,.032,.037,.032,coal)
   lathe(x+.135*u,z+.82,[[.748,.009],[.88,.034],[1.07,.048]],light,8)
  }
  oval(x,1.205,z+.485,.329,.362,.341,white,14)
  for(let j=0;j<=9;j++)oval(x,1.169-.083*j,z+.74+.23*sin(j*.26),.133-j*.006,.138,.12-j*.004,white,8)
  for(let i=-8;i<=8;i++)oval(x+.348*sin(i*.167),.823+.02*Math.abs(i),z+.596-.18*(i/8)**2,.054,.064,.055,i%3?gold:0xf58215,7)
  // Garden at the corners, clear of all four stair runs.
  for(const v of [-1,1]){
   const X=s*4.55,Z=v*4.48
   lathe(X,Z,[[.05,.46],[.55,.57],[.66,.6],[.68,0]],grey,12)
   lathe(X,Z,[[.65,.134],[1.94,.086]],0x845737,7)
   for(let k=0;k<18;k++){
    const a=k*2.4,r=.76+.14*(k%4),h=2.69-.048*k
    const p=(d,w,y)=>[X+r*d*cos(a)-w*sin(a),y,Z+r*d*sin(a)+w*cos(a)]
    for(const sign of [-1,1]){
     const c=sign===1?0x496735:0x678d45
     face(c,p(0,0,1.79),p(.53,.174*sign,h-.09),p(.56,0,h))
     face(c,p(.56,0,h),p(.53,.174*sign,h-.09),p(1,0,h-.46))
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}))
 m.name='ศาลเจ้าปู่ครูเย็น';m.userData.part='khru';m.castShadow=m.receiveShadow=true
 return m
}
module.exports={shrine,core}
