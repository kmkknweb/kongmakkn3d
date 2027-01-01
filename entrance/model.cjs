// Registration to A-05. Street is +Z. The centre of the main court is X=14.5.
// Ground positions are read from the site plan. Heights are proportional estimates.
const T=require('three'),atlas=require('./atlas.json')
const {PI,sin,cos,tan,abs,pow,sqrt}=Math,turn=PI/4,half=turn/2,K=tan(half),tau=PI*2
const centres={west:[-5.85,55.1],east:[25.02,59.05],kiln:[.87,59.49],apron:[0,0]}
const frontage=require('../grounds/frontage.cjs')
// Retain the measured orientation of the kiln independent of the paving.
const kilnYaw=Math.atan2(18.025,2.06)
const texture='entrance-art-593.webp'
const shared=k=>['exterior','east-plan','khru-yen','east-store','site','street','court','entrance'].includes(k)
const focus=k=>k==='entrance'||k.startsWith('oct-')||k.startsWith('kiln')
function visible(key,part,layers){
 if(part==='east-walk')return key!=='entrance'&&key!=='court'
 if(key.endsWith('-sky')&&part!=='beams'&&part!=='ceiling')return false
 return layers[part]??true
}
function parts(key){
 if(shared(key))return ['apron','west','east','kiln']
 if(key.startsWith('oct-'))return [key.includes('west')?'west':'east']
 if(key.startsWith('kiln'))return ['kiln']
 return []
}
const Red=0xc82b24,Dark=0x732522,Gold=0xecac39,Lemon=0xffde73,Green=0x09724e,Jade=0x18a771,Blue=0x193b6b,
 Ivory=0xffedd4,Sand=0xd6aa7d,Pink=0xba7465,Rock=0x946257,Pine=0x20554d,Cloud=0x86c6e3,Soot=0x3b3030
const P=(a,r,y)=>[r*sin(a),y,r*cos(a)]
const series=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const palette=new Map()
function build(id,fine){
 const group=new T.Group(),[cx,cz]=centres[id]
 group.name=id;group.position.set(cx,0,cz)
 let C=1,S=0,batch
 const batches=new Map()
 function layer(name){
  if(!batches.has(name))batches.set(name,{p:[],uv:[],idx:[],c:[]})
  batch=batches.get(name)
 }
 function face(a){C=cos(a);S=sin(a)}
 function grid(nx,ny,xyz,paint,tex,reverse=false){
  const {p,uv,c,idx}=batch,start=p.length/3,tile=atlas[paint]
  if(!palette.has(paint))palette.set(paint,new T.Color(tile?0xffffff:paint))
  const col=palette.get(paint)
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,[x,y,z]=xyz(u,v,i,j)
   p.push(C*x+S*z,y,C*z-S*x)
   c.push(col.r,col.g,col.b)
   if(tile){
    const [s,t]=tex?tex(u,v):[u,1-v]
    uv.push((tile[0]+1+s*(tile[2]-2))/2048,(tile[1]+1+t*(tile[3]-2))/2048)
   }else uv.push(.965,.967)
   const a=start+j*(nx+1)+i,b=a+nx+1
   if(i<nx&&j<ny)reverse?idx.push(a,b,a+1,b,b+1,a+1):idx.push(a,a+1,b,b,a+1,b+1)
  }
 }
 function front(x,y,z,w,h,paint,inward=false){
  grid(1,1,(u,v)=>[x+w*(u-.5),y+h*(v-.5),z],paint,inward?(u,v)=>[1-u,1-v]:null,inward)
 }
 function box(x,y,z,w,h,d,paint){
  front(x,y,z+d/2,w,h,paint);front(x,y,z-d/2,w,h,paint,true)
  for(const t of [-1,1]){
   grid(1,1,(u,v)=>[x+t*w/2,y+h*(v-.5),z-t*d*(u-.5)],paint)
   grid(1,1,(u,v)=>[x+w*(u-.5),y+t*h/2,z-t*d*(v-.5)],paint)
  }
 }
 function lathe(x,z,rows,paint,n=12,rot=0){
  grid(n,rows.length-1,(u,v,i,j)=>{
   const [y,r]=rows[j],a=tau*u+rot
   return [x+r*sin(a),y,z+r*cos(a)]
  },paint)
 }
 function ball(x,y,z,w,h,d,paint,n=fine?9:6){
  grid(n,Math.ceil(n*.63),(u,v)=>[x+w*sin(u*tau)*sin(PI*v),y-h*cos(PI*v),z+d*cos(u*tau)*sin(PI*v)],paint)
 }
 function tube(points,r,paint,n=fine?6:4){
  const vectors=points.map(p=>new T.Vector3(...p)),U=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3()
  const frames=vectors.map((v,i)=>{
   D.copy(vectors[Math.min(i+1,vectors.length-1)]).sub(vectors[Math.max(i-1,0)]).normalize()
   if(!i)U.set(0,1,0)
   if(Math.abs(D.dot(U))>.999)U.set(1,0,0)
   B.crossVectors(D,U).normalize();U.crossVectors(B,D).normalize()
   const radius=typeof r==='number'?r:r(i/(vectors.length-1))
   return [U.clone().multiplyScalar(radius),B.clone().multiplyScalar(radius)]
  })
  grid(n,points.length-1,(u,v,i,j)=>D.copy(vectors[j]).addScaledVector(frames[j][0],cos(tau*u)).addScaledVector(frames[j][1],sin(tau*u)).toArray(),paint)
 }
 function curve(pts,r,paint,n=fine?12:6){
  tube(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))).getPoints(n).map(v=>v.toArray()),r,paint)
 }
 function band(a,b,r,paint){
  const w=r*K
  grid(1,1,(u,v)=>[w*(u*2-1),a+(b-a)*v,r],paint)
 }
 function oct(y,h,r,paint){
  lathe(0,0,[[y,0],[y,r/cos(half)],[y+h,r/cos(half)],[y+h,0]],paint,8,half)
 }
 function stair(){
  for(let j=0;j<4;j++){
   const z=3.5-j*.32
   box(0,(j+1)*.08,z,1.73,.16*(j+1),.325,Pink)
   box(0,(j+1)*.16,z,1.73,.015,.332,'stone')
  }
  for(const s of [-1,1]){
   const x=s*.815
   box(x,.52,3.51,.19,.725,.231,Sand)
   box(x,1.01,2.34,.19,.76,.22,Sand)
   for(const z of [2.71,3.06]){
    const y=z<3?.48:.32
    lathe(x,z,[[y,.067],[y+.04,.088],[y+.09,.066],[y+.17,.083],[y+.25,.048],[y+.35,.062],[y+.426,.044],[y+.49,.07]],0xad6533)
   }
   const position=(w,t)=>[x+w,1.42-.536*t,2.255+1.356*t]
   for(const side of [-1,1])grid(1,1,(u,v)=>{let p=position(.095*side,u);p[1]-=.168*v;return p},Sand,null,side<0)
   grid(1,1,(u,v)=>position((u-.5)*.19,1-v),Sand)
   grid(1,1,(u,v)=>{let p=position((u-.5)*.146,1-v);p[1]+=.007;return p},0x88a08b)
   box(x,.81,3.61,.191,.15,.018,Sand)
  }
 }
 function bracket(s){
  const point=(u,v,z)=>[s*(.77-u),3.21-v,z]
  for(const z of [1.95,2.26]){
   grid(8,1,(u,v)=>point(.505*u,v*.42*pow(1-u,.74),z),Dark)
   for(const [x,y,r] of [[.13,.19,.104],[.302,.089,.068],[.067,.33,.047]]){
    tube(series(fine?16:9,t=>point(x+r*(1-t*.92)*cos(t*8),y+r*(1-t*.92)*sin(t*8),z+(z>2?.008:-.008))),.017,Gold)
   }
   curve([point(0,.34,z),point(.12,.291,z),point(.178,.165,z),point(.365,.144,z),point(.482,.01,z)],.026,Red,8)
  }
 }
 function hall(){
  layer('base')
  oct(0,.13,2.34,Rock);oct(.13,.48,2.31,Sand);oct(.61,.03,2.31,0xdcb097)
  lathe(0,0,[[.641,.99],[.643,.96],[.643,0]],Rock,48)
  grid(48,1,(u,v)=>P(tau*u,.924*v,.647),'rail',(u,v)=>[.5+.49*v*sin(tau*u),.5+.49*v*cos(tau*u)])
  const gate=id==='west'?2:6
  const scenes=id==='west'?['water','pink','horse','sage','crane','traveller','rider','tiger']:['rider','crane','water','tiger','sage','traveller','horse','pink']
  for(let f=0;f<8;f++){
   face(f*turn);layer('base')
   if(f===0||f===4||f===gate)stair()
   else{
    box(0,1.021,2.16,1.707,.777,.22,Sand)
    front(0,1.036,2.274,1.63,.661,'rail')
    box(0,.992,1.875,1.536,.1,.45,Pink)
    box(0,.802,1.875,.152,.33,.28,Pink)
   }
   layer('columns')
   lathe(.865,2.09,[[.631,.143],[3.928,.143]],'marble',fine?24:12)
   lathe(.865,2.09,[[3.48,.15],[3.54,.15],[3.544,.147]],Dark)
   lathe(.865,2.09,[[3.928,.143],[3.928,0]],Rock,fine?24:12)
   layer('beams')
   grid(1,1,(u,v)=>[(2*u-1)*K*(1.99+.215*v),3.18,1.99+.215*v],'pair')
   grid(1,1,(u,v)=>[(2*u-1)*K*(1.99+.236*v),4.07,1.99+.236*v],Red,null,true)
   band(3.18,3.65,2.20,Red);band(3.18,3.65,1.99,Red)
   front(0,3.407,2.204,1.512,.382,scenes[f])
   front(0,3.407,1.988,1.515,.38,scenes[(f+4)%8],true)
   for(const y of [3.19,3.623])band(y,y+.025,2.208,Gold)
   band(3.65,3.815,2.213,Ivory);band(3.675,3.79,2.214,Red)
   band(3.815,4.07,2.226,Blue)
   front(0,3.936,2.229,1.49,.224,'pair')
   for(const s of [-1,1]){
    front(s*.833,3.94,2.231,.16,.196,'knot')
    bracket(s)
   }
   layer('ceiling')
   grid(1,1,(u,v)=>[(u*2-1)*K*(1.36+.68*v),3.651,1.36+.68*v],'border')
   grid(1,1,(u,v)=>[(u*2-1)*K*(1.36+.68*v),3.657,1.36+.68*v],'border',null,true)
  }
  face(0)
  grid(64,1,(u,v)=>P(tau*u,1.481*v,3.639),'sky',(u,v)=>[.5+.498*v*sin(tau*u),.5+.498*v*cos(tau*u)],true)
  lathe(0,0,[[3.613,1.465],[3.61,1.49],[3.653,1.49]],Gold,64)
  ball(0,3.621,0,.155,.045,.155,Lemon,16)
 }
 // A face of the flared roof. Its corner lift increases towards the eave.
 function roof(R,r,y,h,lift,N,small=false,black=false){
  const tile=black?Soot:Green,light=black?0x645450:Jade
  const profile=(s,t,bias=0)=>{
   const d=R-(R-r)*t
   return [s*K*d,y+h*(.24*t+.76*t*t)+lift*pow(abs(s),2.7)*pow(1-t,1.7)+bias,d]
  }
  const m=fine?16:8,steps=fine?10:5
  grid(m,steps,(u,v)=>profile(2*u-1,v),black?0x877061:0xd98939)
  grid(m,steps,(u,v)=>profile(2*u-1,v,-.132),small?(black?Soot:Ivory):Cloud,null,true)
  grid(m,1,(u,v)=>profile(2*u-1,0,(v-1)*.132),black?0x56413c:Red)
  const rr=small?.037:.051
  for(let i=0;i<=N;i++){
   const s=2*i/N-1
   if(i!==N)tube(series(steps,t=>profile(s,t,.019)),rr,tile)
   let [x,b,z]=profile(s,0,.019)
   ball(x,b,z,rr*1.33,rr*1.27,.036,light)
   if(fine)ball(x,b,z+.026,rr*.84,rr*.87,.02,tile,7)
   if(i<N){
    grid(6,1,(u,v)=>profile(s+2*u/N,0,-(.035+.045*sin(PI*u))*v).map((q,j)=>j===2?q+.012:q),tile)
   }
  }
  if(!small&&fine)for(let i=1;i<12;i++)tube(series(12,u=>profile(2*u-1,i/12,.001)),.007,0xa0542e,4)
  if(!small){
   for(const [dy,d,color] of [[.073,.084,Ivory],[.127,.018,Red],[.147,.012,Blue]])
    tube(series(steps,t=>profile(1,t,dy)),d,color)
  }
 }
 function cloudScroll(x,y,z,d,col){
  tube(series(fine?13:8,t=>[x+d*(1-.88*t)*cos(t*8),y+d*(1-.88*t)*sin(t*8),z]),d*.154,col)
 }
 function flourish(){
  const stem=[[0,0,0],[0,.09,.19],[0,.29,.31],[0,.44,.32],[0,.59,.26]]
  curve(stem,t=>.069-.038*t,Green)
  for(const s of [-1,1]){
   curve([[0,.051,.08],[s*.12,.2,.16],[s*.194,.318,.175],[s*.087,.424,.223]],.025,Jade,8)
   cloudScroll(s*.14,.222,.196,.064,Blue)
   for(let n=0;n<5;n++)ball(.13*s+.065*cos(n*tau/5),.41+.064*sin(n*tau/5),.211,.051,.051,.039,n%2?Red:0xec6275,6)
   ball(.13*s,.412,.253,.034,.035,.019,Lemon)
  }
  for(let i=0;i<6;i++)ball(.07*sin(i*PI/3),.587+.067*cos(i*PI/3),.28,.059,.061,.041,i%2?0xff8730:Red,6)
  ball(0,.59,.312,.05,.048,.043,Gold)
 }
 function bird(i){
  const plume=[0x03a668,0x1376c3,0xc03983,0x6f57ba][i%4]
  ball(0,.122,.09,.093,.095,.197,plume)
  curve([[0,.139,.14],[0,.213,.26],[0,.344,.282],[0,.385,.357]],t=>.056-.023*t,plume)
  ball(0,.384,.367,.056,.056,.071,plume)
  tube([[0,.373,.404],[0,.354,.501]],t=>.027*(1-t),Gold)
  for(const s of [-1,1]){
   ball(s*.049,.395,.397,.011,.012,.013,0x291e24)
   for(let n=0;n<5;n++)curve([[0,.14,.11],[.105*s,.207,.095-.033*n],[.145*s,.264+.015*n,.06-.045*n],[.178*s,.371-.025*n,-.045-.039*n]],t=>.022*(1.35-.9*t),n%2?plume:0x7cc9de,6)
  }
  for(let j=-1;j<=1;j++){
   curve([[0,.137,-.015],[.04*j,.153,-.183],[.064*j,.289+j*.077,-.266],[.07*j,.322+j*.077,-.406]],.019,j===0?0xef6c27:Gold,9)
   ball(.07*j,.32+j*.077,-.406,.029,.034,.057,Lemon)
  }
  for(let j=-1;j<=1;j++)tube([[0,.414,.357],[j*.043,.505,.314]],.012,Red)
 }
 function dragon(){
  curve([[0,.072,-.295],[0,.112,-.1],[0,.078,.032],[0,.158,.214],[0,.39,.243],[0,.438,.31]],t=>.028+.055*sin(t*2.42),Green,18)
  for(let s of [-1,1]){
   for(let j=0;j<5;j++)ball(s*.072,.194+j*.048,.267,.027,.04,.022,j%2?Gold:0xf77234)
   curve([[0,.426,.282],[s*.064,.52,.22],[s*.096,.586,.153]],t=>.022*(1-t)+.005,Lemon,7)
   curve([[s*.041,.36,.34],[s*.128,.46,.261],[s*.083,.503,.146]],.025,Red,6)
   ball(s*.091,.465,.368,.039,.036,.035,Ivory)
   ball(s*.107,.465,.391,.021,.022,.025,0x231e1d)
   curve([[s*.038,.411,.462],[s*.115,.388,.502],[s*.178,.342,.383]],.011,Gold,6)
  }
  ball(0,.429,.326,.107,.103,.12,Jade)
  ball(0,.405,.433,.078,.049,.099,Green)
  ball(0,.344,.416,.065,.025,.087,Red)
  for(const s of [-1,1]){
   ball(s*.034,.438,.487,.02,.022,.019,Gold)
   tube([[s*.041,.38,.489],[s*.036,.339,.471]],t=>.014*(1-t),Ivory)
  }
  cloudScroll(0,.069,.34,.093,Blue)
 }
 // Translate a single ornament along the hip in local coordinates.
 function ornament(y,z,fn){
  const start=batch.p.length
  fn()
  for(let i=start;i<batch.p.length;i+=3){batch.p[i]+=S*z;batch.p[i+1]+=y;batch.p[i+2]+=C*z}
 }
 function cap(){
  layer('roof')
  for(let i=0;i<8;i++){
   face(i*turn)
   roof(2.883,1.15,4.036,1.316,.362,8)
   band(4.032,4.262,1.153,Dark)
   band(5.1,5.56,1.174,Red)
   band(5.342,5.525,1.19,'border')
   roof(1.745,.293,5.378,.791,.265,6)
   face(i*turn+half)
   ornament(4.413,3.078,flourish)
   ornament(5.687,1.851,()=>id==='west'?bird(i):dragon())
  }
  face(0)
  lathe(0,0,[[6.06,.288],[6.128,.337],[6.213,.419],[6.328,.474],[6.366,.457],[6.412,.342]],Red,32)
  lathe(0,0,[[6.336,.473],[6.376,.483],[6.437,.397],[6.444,.266]],Blue,32)
  ball(0,6.445,0,.328,.302,.328,Gold,22)
  for(let i=0;i<14;i++)ball(...P(i*tau/14,.387,6.234),.068,.103,.068,0xff6859,7)
 }
 function kiln(){
  const heights=[.21,1.03,2.09,3.02,3.88,4.67,5.39,6.04]
  const radii=[1.49,1.385,1.285,1.192,1.093,.996,.893]
  const layers=[
   ['rabbit','horseHill','deer','pines','rabbit','horseHill','deer','pines'],
   ['','bloom','birds','willow','forest','pines','horseHill','birds'],
   ['bamboo','peonies','orchid','bamboo','plum','peonies','forest','orchid'],
   ['peonies','lotus','vase','plum','ribbons','blossom','ribbons','vase'],
   ['fish','ribbons','basket','lotus','plum','fish','orchid','basket'],
   ['basket','blossom','bamboo','fish','lotus','ribbons','vase','fish'],
   ['lotus','basket','peonies','ribbons','blossom','vase','bamboo','plum']
  ]
  const angle=kilnYaw
  layer('base');face(angle);oct(0,.12,1.717,Pink);oct(.12,.062,1.61,0xe2ad97);oct(.182,.06,1.55,Rock)
  for(let f=0;f<8;f++){
   face(angle+turn*f)
   for(let i=0;i<7;i++){
    const a=heights[i],b=heights[i+1],r=radii[i],w=K*r,h=b-a,mid=(a+b)/2,black=f===0&&(i===1||i===2)
    const stone=black?0x54403a:0xb8a37f
    layer('tower')
    if(f===0&&i===1){
     // Recessed mouth, firebrick cheeks and lintel. No invented internal flues.
     const mouth=.433
     for(const s of [-1,1]){
      box(s*(w+mouth)*.5,mid,r-.069,w-mouth,h,.131,0xaa7053)
      box(s*(mouth+.042),mid,r-.361,.085,h-.067,.687,Soot)
      for(let j=0;j<6;j++)front(s*(mouth+.07),a+.108+j*.155,r+.002,.106,.144,0xb67e56)
     }
     box(0,b-.137,r-.097,mouth*2,.27,.211,Soot)
     box(0,a+.066,r-.32,w*1.9,.128,.826,0x6d574a)
     front(0,mid,r-.645,w*2,h,0x1c1518)
     box(0,b-.239,r-.32,.95,.081,.64,0x261b1a)
    }else{
     band(a,b,r,stone)
     const halfW=w*.88,hh=h*.68
     front(0,mid-.023,r+.002,2*halfW+.067,hh+.059,black?Soot:Dark)
     front(0,mid-.023,r+.004,2*halfW+.034,hh+.028,black?Soot:Ivory)
     front(0,mid-.023,r+.006,2*halfW,hh,layers[i][f])
     if(black)for(let k=batch.c.length-12;k<batch.c.length;k++)batch.c[k]*=.24
    }
    layer('roof')
    roof(r+.276,r-.12,b-.119,.187,.117,i<3?6:5,true,black)
    face(angle+turn*f+half)
    const z=(r+.276)/cos(half),smoke=(f===0||f===7)&&(i===1||i===2)
    curve([[0,b-.03,z-.28],[0,b+.044,z],[0,b+.23,z+.138],[0,b+.304,z+.164]],t=>.096*(1-.93*t),smoke?Soot:Green,8)
    for(let j=0;j<4;j++)for(let q=0;q<4-j;q++){
     ball((q-(3-j)/2)*.076,b+.071+j*.069,z-.083+j*.033,.059,.057,.051,smoke?0x635035:(q+j)%2?Gold:Lemon,6)
    }
    face(angle+turn*f)
   }
  }
  face(0)
  lathe(0,0,[[6.04,.887],[6.139,.785],[6.199,.621],[6.254,.598],[6.358,.55],[6.46,.41],[6.571,.354],[6.633,.346],[6.727,.248],[6.848,.195],[6.938,.207],[6.954,.155],[6.805,.139],[6.798,0]],0xb56f67,36)
 }
 function forecourt(){
  layer('ground')
  // Match the paved edge, then follow the skew boundary by the street.
  const pts=[[require('../west/roof.cjs').fence(54.096),54.096],[29,54.096],frontage.join,frontage.east,frontage.west,frontage.left]
  const shape=new T.Shape(pts.map(p=>new T.Vector2(...p)))
  const floor=new T.ShapeGeometry(shape)
  const a=floor.attributes.position
  for(let j=0;j<floor.index.count;j+=3){
   const p=[0,1,2].map(i=>floor.index.getX(j+i))
   grid(1,1,(u,v)=>{const k=p[v?2:u?1:0];return [a.getX(k),0,a.getY(k)]},0xe1d5bd,null,true)
  }
  frontage.pave(grid,layer)
  layer('ground')
  box(.9,.004,59.47,4.21,.014,4.305,0xd3917d)
  for(const x of [-3.65,-2.86])for(const z of [52.76,57.55])box(x,.009,z,.762,.02,.79,0xccbaa2)
 }
 if(id==='kiln')kiln()
 else if(id==='apron')forecourt()
 else{hall();cap()}
 for(const [part,b] of batches){
  const g=new T.BufferGeometry()
  for(const [key,arr,n] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n))
  g.setIndex(b.idx);g.computeVertexNormals();g.computeBoundingBox()
  const obj=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76}))
  obj.name=id+'-'+part;obj.userData.part=part;obj.receiveShadow=true;obj.castShadow=part!=='ground'&&part!=='east-walk'
  group.add(obj)
 }
 group.updateMatrixWorld(true)
 return group
}
module.exports={centres,kilnYaw,texture,build,parts,focus,shared,visible}
