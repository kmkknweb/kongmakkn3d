// Metres in site coordinates. +Z faces the street. The five freestanding
// vessels stay independent of the existing incense bowl on the altar.
const T=require('three')
const {sin,cos,PI,sqrt}=Math, tau=2*PI, signs=[-1,1]
const location={middle:[14.5,.016,50.92],left:[12.86,.016,50.75],right:[16.14,.016,50.75],
 lionL:[11.97,.016,32.27],lionR:[17.03,.016,32.27]}
const gold=0xd39a3c,shine=0xffda76,amber=0xac6b21,shadow=0x885123,black=0x382014
const steel=0xada9a4,granite=0xb3b1af
const polar=(r,y,a)=>[r*sin(a),y,r*cos(a)]
const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i))
// Batch each casting into one indexed geometry. Store relief and burnishing
// on vertices so neither the overview nor a close view needs a texture fetch.
function sculpt(fine){
 const p=[],c=[],index=[],seams=[],palette=new Map()
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),east=new T.Vector3(1,0,0)
 let seed=6741
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 function grid(nx,ny,point,tint,reverse=false,grain=0){
  const start=p.length/3
  if(!palette.has(tint))palette.set(tint,new T.Color(tint))
  const col=palette.get(tint)
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const a=start+j*(nx+1)+i,b=a+nx+1
   const [x,y,z]=point(i/nx,j/ny,i,j)
   p.push(x,y,z)
   const k=grain?1+grain*(rnd()-.5):1
   c.push(col.r*k,col.g*k,col.b*k)
   if(i<nx&&j<ny)reverse?index.push(a,b,a+1,a+1,b,b+1):index.push(a,a+1,b,a+1,b+1,b)
  }
 }
 function roll(rows,col,n=fine?80:40,grain=0){
  // Average the seam normals on turned surfaces to keep the highlights continuous.
  for(let j=0;j<rows.length;j++)seams.push([p.length/3+j*(n+1),p.length/3+j*(n+1)+n])
  grid(n,rows.length-1,(u,t,i,j)=>polar(rows[j][1],rows[j][0],tau*u),col,false,grain)
 }
 function bead([x,y,z],w,h,d,col=gold,angle=0,N=fine?9:6,M=fine?6:4){
  const sa=sin(angle),ca=cos(angle)
  grid(N,M,(u,t)=>{
   const a=tau*u,b=PI*(t-.5),X=w*sin(a)*cos(b),Z=d*cos(a)*cos(b)
   return [x+X*ca+Z*sa,y+h*sin(b),z+Z*ca-X*sa]
  },col)
 }
 function line(curve,r,col,n=fine?6:4){
  const data=[],normal=new T.Vector3(),side=new T.Vector3(),tangent=new T.Vector3(),other=new T.Vector3()
  for(let j=0;j<curve.length;j++){
   tangent.fromArray(curve[Math.min(j+1,curve.length-1)]).sub(other.fromArray(curve[Math.max(0,j-1)])).normalize()
   if(!j)normal.copy(Math.abs(tangent.y)>.88?east:up)
   side.crossVectors(tangent,normal).normalize()
   normal.crossVectors(side,tangent).normalize()
   const s=typeof r==='function'?r(j/(curve.length-1)):r
   data.push([normal.clone().multiplyScalar(s),side.clone().multiplyScalar(s)])
  }
  grid(n,curve.length-1,(u,t,i,j)=>v.fromArray(curve[j]).addScaledVector(data[j][0],cos(tau*u)).addScaledVector(data[j][1],sin(tau*u)).toArray(),col)
 }
 function curve(points,r,col,n=fine?15:9,sides){
  line(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))).getPoints(n).map(a=>a.toArray()),r,col,sides)
 }
 function finish(name){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox()
  const normal=g.attributes.normal,color=g.attributes.color,tmp=new T.Vector3()
  for(const [a,b] of seams){
   v.fromBufferAttribute(normal,a).add(tmp.fromBufferAttribute(normal,b)).normalize()
   for(const i of [a,b])normal.setXYZ(i,v.x,v.y,v.z)
   color.copyAt(b,color,a)
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:name==='stone'?.53:.33,metalness:name==='stone'?.06:.22,side:T.DoubleSide})
  const m=new T.Mesh(g,mat)
  m.name=name;m.castShadow=m.receiveShadow=true
  return m
 }
 return {grid,roll,bead,line,curve,finish,rnd}
}
function vessel(large,fine){
 const {roll,bead,line,curve,finish}=sculpt(fine)
 const rim=large?.497:.368,top=large?1.166:.939
 const R=large?.51:.416
 const h=large?.68:.642,H=large?.327:.207
 const belly=y=>R*sqrt(Math.max(.01,1-((y-h)/H)**2*.71))
 // Flared cast body and fluted collar.
 const low=large?.386:.45,high=large?.975:.832
 roll([[low,.04],...arc(28,t=>{const y=low+(high-low)*t;return [y,belly(y)]}),[high+.008,.04]],gold,fine?112:56,.094)
 const collar=large?.954:.345
 const r=large?.367:.349
 roll([[collar,r*.85],[collar+.012,r+.028],[collar+.039,r+.02],[collar+.092,r-.019],[collar+.119,r-.047]],amber)
 for(let j=0;j<(fine?44:28);j++){
  const a=tau*j/(fine?44:28)
  line([polar(r+.013,collar+.016,a),polar(r+.001,collar+.056,a),polar(r-.033,collar+.093,a)],t=>.019+.006*sin(t*PI),j%3?gold:shine,6)
 }
 const neck=top-.099
 roll([[large?1.018:.798,r-.07],[neck-.029,rim*.865],[neck-.012,rim-.028],[neck,rim-.018],[neck+.006,rim],[top-.016,rim],[top-.006,rim-.01],[top-.007,rim-.045],[top-.06,rim-.047]],amber)
 for(const y of [neck+.006,top-.018])roll([[y-.007,rim],[y,rim+.006],[y+.007,rim]],shine)
 const count=large?32:26
 for(let i=0;i<count;i++){
  const trace=[[0,0],[0,1],[.95,1],[.95,.19],[.25,.19],[.25,.67],[.7,.67],[.7,.45],[.46,.45]]
  line(trace.map(([u,y])=>polar(rim+.002,neck+.019+.049*y,tau*(i+u)/count)),.0057,gold,4)
 }
 // A grey annular cover with an open, dark centre and worn red edge.
 const lid=rim-(large?.043:.013),hole=large?.046:.041
 roll([[top-.024,lid],[top-.003,lid+.003],[top+.017,lid]],0x96534a)
 roll([[top+.014,lid],[top+.022,lid-.005],...arc(fine?25:5,t=>[top+.022,(lid-.006)*(1-t)+hole*t])],steel,fine?104:44,.33)
 roll([[top+.021,hole],[top-.065,hole],[top-.065,0]],0x2e2621)
 // Three splayed animal legs. Each paw grips a separate ball.
 for(let j=0;j<3;j++){
  const a=j*tau/3+(large?0:PI/3),d=large?.332:.284
  const at=(u,y,z)=>[sin(a)*(d+z)+u*cos(a),y,cos(a)*(d+z)-u*sin(a)]
  curve([at(0,.45,-.052),at(0,.358,-.013),at(0,.198,.006),at(0,.131,.043)],t=>.073+.06*(1-t)**2,gold,9,12)
  bead(at(0,.075,.072),.102,.075,.098,amber,a,14,8)
  bead(at(0,.146,.053),.104,.062,.105,gold,a)
  for(let n=-2;n<=2;n++){
   const u=.039*n
   bead(at(u,.142,.128-.012*Math.abs(n)),.028,.039,.052,gold,a)
   line([at(u,.149,.151-.013*Math.abs(n)),at(u,.131,.182-.012*Math.abs(n)),at(u,.102,.18-.012*Math.abs(n))],t=>.017*(1-t)+.002,shine)
  }
  bead(at(0,.363,.066),.101,.069,.029,amber,a)
  for(const t of signs){
   bead(at(t*.039,.369,.091),.022,.013,.013,shadow,a)
   curve([at(t*.01,.37,.097),at(t*.037,.392,.095),at(t*.079,.379,.086)],.012,shine,6)
   bead(at(t*.032,.332,.091),.033,.018,.02,gold,a)
  }
  bead(at(0,.35,.11),.026,.016,.018,shine,a)
 }
 roll([[0,0],[0,.049],[.45,.049]],amber,14)
 // Spiral relief follows the belly radius. Leave clear fields for the
 // figure panels on the large pot and round inscriptions on the smaller pair.
 function scroll(a,y,r,turn){
  line(arc(fine?19:10,t=>{
   const l=r*(1-.89*t),q=t*PI*2.62,yy=y+l*sin(q)
   return polar(belly(yy)+.004,yy,a+turn*l*cos(q)/R)
  }),t=>.011-.006*t,shine,4)
 }
 if(large){
  for(const [y,n] of (fine?[[.484,29],[.551,34],[.834,35],[.913,29]]:[[.517,24],[.862,25]]))for(let i=0;i<n;i++)scroll((i+.3*sin(i*4))*tau/n,y+.011*sin(i*2),.045,i%2?1:-1)
  for(let i=0;i<8;i++){
   const a=tau*i/8
   for(let j=0;j<3;j++)scroll(a+PI/8,.626+j*.064,.044,1)
   if(!fine)continue
   const pos=(u,y)=>polar(belly(y)+.009,y,a+u)
   // Shallow cast robes, heads and landscape outlines between cloud motifs.
   for(const t of signs){
    const u=t*.108,y=.741+.016*t*sin(i+1)
    bead(pos(u,y),.027,.035,.012,shine,a+u)
    line([pos(u-.04,y+.016),pos(u,y+.039),pos(u+.046,y+.022)],.009,amber)
    for(let j=-2;j<=2;j++)curve([pos(u+j*.012,y-.03),pos(u+j*.021,.67),pos(u+j*.038+.018,.606)],.009,j%2?gold:shine,6,4)
    curve([pos(u-.043,y-.04),pos(u-.087,.685),pos(u-.107,.71)],.012,amber,7)
   }
   curve([pos(-.28,.617),pos(-.098,.583),pos(.15,.595),pos(.26,.625)],.007,shine,10)
  }
 }else{
  for(let i=0;i<14;i++){
   const a=i*tau/14
   line(arc(12,t=>{const y=.815-.057*sin(PI*t)**1.7;return polar(belly(y)+.004,y,a+(t-.5)*.44)}),.006,shine)
   for(let j=-2;j<=2;j++)line([polar(belly(.81),.81,a),polar(belly(.77)+.006,.77,a+j*.042)],.004,amber)
   bead(polar(belly(.745),.745,a+.213),.017,.018,.014,shine,a)
  }
  if(fine)for(let j=0;j<3;j++)for(let i=0;i<15;i++)scroll(1.8+i*.19+.037*j,.562+.07*j+.018*sin(i),.041,j%2?1:-1)
  if(fine)inscriptions({line,bead},R)
  else for(const i of [-1.5,-.5,.5,1.5])bead(polar(R,.627,i*.68),.075,.075,.014,shine,i*.68)
 }
 for(const s of signs){
  if(large)dragon({line,curve,bead},s,fine)
  else lion({line,curve,bead},s,fine)
 }
 return finish(large?'dragon':'guardian')
}
// Raised round tablets facing the street. Strokes traced in a unit square.
function inscriptions({line,bead},radius){
 const glyphs=[
  ['52 11 58 19','16 39 20 26 84 26 80 37','9 48 91 48','49 31 32 62 82 85','70 50 61 67 47 78 20 87'],
  ['15 19 85 19','50 19 50 90','21 31 34 48','78 31 65 48','9 56 91 56'],
  ['22 22 22 72','11 40 34 40','10 78 33 67','56 10 60 18','40 22 82 22','48 24 52 36','75 24 70 36','34 37 88 37','44 45 44 66 79 66 79 45 44 45','45 56 79 56','54 67 50 79 33 87','69 67 69 84 84 84 88 76'],
  ['7 44 29 31 50 10 72 30 92 43','29 40 71 40','23 86 23 56 77 56 77 86','23 81 77 81']
 ]
 glyphs.forEach((strokes,i)=>{
  const a=(i-1.5)*.68
  bead(polar(radius,.627,a),.075,.075,.014,amber,a,26,7)
  const p=(x,y,r)=>[(radius+r)*sin(a)+cos(a)*x,.627+y,(radius+r)*cos(a)-sin(a)*x]
  line(arc(36,t=>p(.071*cos(tau*t),.071*sin(tau*t),.009)),.0059,shine)
  for(const stroke of strokes){
   const ab=stroke.split(' ').map(Number)
   line(ab.flatMap((x,j)=>j%2?[]:[p((x-50)*.00122,(50-ab[j+1])*.00131,.016)]),.0067,shine,5)
  }
 })
}
function dragon({line,curve,bead},s,fine){
 const P=(x,y,z=0)=>[s*x,y,z]
 const spine=[P(.492,1.094),P(.672,1.235),P(.658,1.417),P(.523,1.457),P(.431,1.367),P(.414,1.291)]
 curve(spine,t=>.055+.019*sin(t*PI),gold,32,14)
 curve([P(.51,1.075),P(.64,1.023),P(.692,.91),P(.56,.793),P(.472,.807)],t=>.039+.012*sin(t*PI),gold,21,9)
 curve([P(.654,1.18),P(.564,1.097),P(.579,.934),P(.649,.816),P(.561,.747),P(.492,.784)],t=>.045-.025*t,amber,22,9)
 curve([P(.498,.814),P(.548,.745),P(.603,.755),P(.605,.799),P(.563,.783)],.024,shine,14,8)
 const head=P(.424,1.319)
 bead(head,.067,.082,.071,gold,0,14,9)
 bead(P(.382,1.242),.053,.079,.052,gold)
 bead(P(.369,1.194),.058,.027,.059,amber)
 for(const t of signs){
  const pt=(x,y,z)=>P(x,y,z*t)
  bead(pt(.359,1.222,.029),.019,.014,.014,shadow)
  bead(pt(.395,1.315,.059),.022,.018,.019,shadow)
  bead(pt(.388,1.317,.072),.012,.011,.008,shine)
  curve([pt(.374,1.313,.052),pt(.399,1.354,.076),pt(.478,1.388,.065)],q=>.016*(1-q)+.004,shine)
  for(let j=0;j<3;j++)curve([pt(.419,1.314+.026*j,.062),pt(.474,1.339+.025*j,.078),pt(.479,1.406+.018*j,.069),pt(.53,1.438+.012*j,.05)],q=>.015*(1-q)+.003,j%2?amber:shine,10,5)
  curve([pt(.39,1.247,.053),pt(.433,1.266,.072),pt(.464,1.202,.061),pt(.447,1.17,.046)],q=>.009*(1-q)+.002,shine,10,4)
  for(let j=0;j<3;j++)curve([pt(.526,1.139,.02),pt(.499,1.159,.025*j),pt(.47,1.121,.029*j)],.013,shine,6,5)
  if(!fine)continue
  const axis=new T.CatmullRomCurve3(spine.map(p=>new T.Vector3(...p)))
  for(let j=2;j<26;j++){
   const u=j/34,center=axis.getPointAt(u),d=axis.getTangentAt(u)
   for(const k of [-1,0,1]){
    const a=.044*k
    bead([center.x-a*d.y,center.y+a*d.x,t*(.052+.015*sin(u*PI)-.015*k*k)],.019,.021,.008,(j+k)%3?gold:shine)
   }
  }
 }
}
function lion({bead,curve,line},s,fine){
 const P=(x,y,z=0)=>[s*x,y,z]
 bead(P(.485,.766),.067,.119,.081,gold)
 bead(P(.455,.903),.081,.081,.085,gold)
 bead(P(.39,.905),.046,.038,.055,shine)
 bead(P(.365,.918),.02,.015,.026,amber)
 for(const t of signs){
  const pt=(x,y,z)=>P(x,y,t*z)
  bead(pt(.412,.93,.05),.013,.011,.012,shadow)
  bead(pt(.495,.954,.057),.025,.027,.029,shine)
  bead(pt(.474,.698,.056),.065,.06,.047,gold)
  curve([pt(.478,.855,.052),pt(.452,.818,.083),pt(.398,.856,.088),pt(.372,.906,.084)],.029,gold)
  bead(pt(.362,.917,.083),.027,.032,.03,shine)
  for(const i of [-1,0,1])bead(pt(.35,.94,.086+i*.014),.017,.015,.009,shine)
  curve([pt(.481,.712,.052),pt(.47,.65,.071),pt(.399,.657,.06)],.029,shine)
  if(fine)for(let j=0;j<9;j++){
   const a=j*.44
   bead(pt(.465+.058*sin(a),.9+.068*cos(a),.066),.021,.018,.022,j%3?gold:shine)
  }
 }
 curve([P(.494,.677),P(.567,.695),P(.598,.763),P(.574,.794),P(.555,.772)],.018,gold)
 for(let j=0;j<6;j++)bead(P(.583+.021*sin(j*1.7),.794+.024*cos(j*1.7),.022*cos(j*3)),.021,.024,.024,shine)
 for(let j=0;j<6;j++)bead(P(.536,.746+j*.027),.022,.026,.044,j%2?amber:gold)
}
function stoneBowl(fine){
 const {roll,bead,line,finish,rnd}=sculpt(fine)
 const profile=[[0,0],[0,.17],[.021,.174],[.046,.165],[.088,.118],[.111,.098],[.116,.106],[.134,.107],[.143,.089],[.171,.087],[.19,.113],[.202,.124],[.211,.114],[.235,.149],[.278,.206],[.325,.25],[.39,.284],[.446,.3],[.504,.3]]
 const stone=[]
 for(let i=1;i<profile.length;i++){
  const [y,r]=profile[i-1],[dy,dr]=[profile[i][0]-y,profile[i][1]-r]
  const count=fine?Math.ceil(Math.abs(dy)/.006):1
  for(let j=0;j<count;j++)stone.push([y+dy*j/count,r+dr*j/count])
 }
 roll([...stone,profile.at(-1)],granite,fine?188:40,.66)
 roll([[.473,.299],[.48,.307],[.486,.31],[.496,.304],[.508,.31],[.528,.31],[.532,.315],[.55,.311],[.563,.298],[.565,.255],[.552,.243],[.522,.241]],gold)
 for(let j=0;j<4;j++)roll([[.562,.261+j*.01],[.568,.265+j*.01],[.561,.269+j*.01]],j%2?shine:amber)
 roll([[.529,.244],[.518,.241],[.499,.227]],black)
 roll(arc(fine?30:10,u=>[.522+.003*sin(u*26),.243*(1-u)]),0xd1c7b9,fine?92:32,.56)
 for(let j=0;j<(fine?114:45);j++){
  const a=j*tau/5+.19*rnd(),r=.033+rnd()*.074,x=r*sin(a),z=r*cos(a),h=j<4?.18+.105*rnd():.024+.061*rnd(),dx=(rnd()-.5)*h*.44,dz=(rnd()-.5)*h*.44
  line([[x,.518,z],[x+dx,.522+h,z+dz]],.0025,j<4?0xb79452:0xa52d22,4)
  line([[x+dx,.52+h,z+dz],[x+dx,.53+h,z+dz]],.0026,0x4b4140,4)
 }
 if(fine)for(let j=0;j<160;j++){
  const [x,y,z]=polar(.226*sqrt(rnd()),.524,j*2.4)
  bead([x,y,z],.003,.002,.004,j%3?0x77726a:0xf3ebdf,0,4,3)
 }
 return finish('stone')
}
function post(){
 const {roll,bead,finish}=sculpt(false)
 roll([[0,.068],[.04,.067],[.152,.036],[.167,.04],[.178,.032],[.918,.032],[.927,.043],[.937,.047]],steel,18)
 roll([[.93,.044],[.958,.058],[.963,.04],[1.056,.028],[1.065,.04],[1.109,0]],amber,16)
 bead([0,1.008,0],.066,.06,.066,0xc5a16c,0,14,10)
 return finish('post')
}
function paving(stone=false){
 const {grid,finish}=sculpt(false)
 const tile=0xe2ceb6,red=0xae624b
 function band(x,z,w,d,y,tint){
  grid(1,1,(u,v)=>[x+w*(u-.5),y,z+d*(.5-v)],tint)
 }
 const width=stone?1.512:4.9
 band(0,0,width,1.71,.01,tile)
 const pts=[[0,0],[6,0],[6,5],[2,5],[2,2],[4,2],[4,3],[3,3]]
 for(const sign of signs){
  band(0,.825*sign,width,.043,.012,red)
  band(sign*(width/2-.026),0,.05,1.65,.012,red)
 }
 const tiles=stone?4:12
 for(let j=0;j<tiles;j++){
  const x=(j-(tiles-1)/2)*.378
  for(const side of signs)for(let k=1;k<pts.length;k++){
   const [a,b]=pts[k-1],[u,v]=pts[k]
   band(x+(.5*(a+u)-3)*.054,side*(.749-(b+v)*.027),.034+Math.abs(a-u)*.054,.034+Math.abs(b-v)*.054,.012,red)
  }
  if(!stone&&j%2===0)band(x-.19,0,.038,.922,.012,red)
 }
 // A small contact shadow keeps the feet grounded even at overview shadow resolution.
 const feet=stone?[[0,.2,.22]]:[]
 if(!stone)for(const x of [-1.64,0,1.64]){
  const z=x?-.25:-.08
  feet.push([x,z,.17])
  for(let j=0;j<3;j++){
   const angle=j*tau/3+(x?PI/3:0),d=x?.356:.404
   feet.push([x+d*sin(angle),z+d*cos(angle),.14])
  }
 }
 for(const [x,z,r] of feet)grid(22,6,(u,v)=>[x+r*v*sin(tau*u),.013,z+r*v*cos(tau*u)],tile,true)
 const mesh=finish('apron'),{color}=mesh.geometry.attributes
 let start=color.count-feet.length*23*7
 for(const [x,z,r] of feet)for(let j=0;j<=6;j++)for(let k=0;k<=22;k++){
  const f=.35+.65*(1-(1-j/6)**2)
  color.setXYZ(start++,color.getX(0)*f,color.getY(0)*f,color.getZ(0)*f)
 }
 return mesh
}
function build(kind,fine=false){
 const group=new T.Group()
 function put(mesh,id,pos=location[id]){
  mesh.position.set(...pos)
  mesh.name=id
  group.add(mesh)
 }
 if(kind==='lions'){
  const tile=paving(true);tile.castShadow=false
  put(tile,'tileL',[location.lionL[0],0,32.07])
  put(tile.clone(),'tileR',[location.lionR[0],0,32.07])
  const stone=stoneBowl(fine)
  put(stone,'lionL');put(stone.clone(),'lionR')
 }else{
  const small=vessel(false,fine),rail=post()
  put(vessel(true,fine),'middle')
  put(small,'left');put(small.clone(),'right')
  put(rail,'postL',[12.29,.015,51.63])
  put(rail.clone(),'postR',[16.865,.015,50.73])
  const apron=paving();apron.castShadow=false
  put(apron,'apron',[14.5,0,51])
 }
 group.updateMatrixWorld(true)
 return group
}
const isStone=key=>['lion','lions','lion-left','lion-bowl'].includes(key)
const isGold=key=>key.startsWith('censers')
const detail=key=>key==='lion-bowl'||key.startsWith('censers-')
function show(key,kind){
 if(isGold(key))return kind==='gold'
 if(isStone(key))return kind==='lions'
 if(['site','street','court','exterior'].includes(key))return true
 if(kind==='gold')return ['pavilion','shrine-side','gable'].includes(key)
 return ['top','building','front','doors','leftgate','rightgate','plan'].includes(key)
}
module.exports={build,location,isGold,isStone,detail,show}
