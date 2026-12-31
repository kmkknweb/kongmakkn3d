// Local coordinates in metres. All plumbing faces +Z, Y=0 is finished floor.
const T=require('three')
const {RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js')
const {add,box,orb,drum,path,surface,layer,art,save}=require('../pavilion/studio.cjs')
const {stones}=require('../pavilion/paint.cjs')
const pi=Math.PI,q=pi/2,tau=pi*2,F=.557
const white='fffdf4',china='f8f7ee',silver='b2bec1',edge='646e70',black='333937',sage='95a78c',pine='506952',ivory='ebdfcd',sand='d2c1ae'
const round=(p,d,r,c=china,rot)=>add(new RoundedBoxGeometry(...d,2,r),c,p,rot)
const rect=(x,y,z,w,h,d,c)=>box([x,y,z],[w,h,d],c)
const pipe=(pts,r=.013,c=silver)=>path(pts,r,c,9,4)
const nut=(x,y,z,r=.032)=>drum([x,y,z],r,r,.014,silver,[q,0,0],18)
const hole=(x,y,z,r=.028)=>{drum([x,y,z],r,r,.003,edge,[],20);drum([x,y+.002,z],r*.75,r*.75,.003,silver,[],20)}
// Revolve an elliptical cross section from pedestal through lip to water line.
// Squared profiles give the vanities a softly rounded rectangular opening.
function shell(rows,col,power=1){
 const fn=x=>Math.sign(x)*Math.abs(x)**power
 for(let i=1;i<rows.length;i++){
  surface((u,v)=>{
   const [y,w,d,z]=rows[i-1+v]
   return [w*fn(Math.sin(tau*u)),y,z+d*fn(Math.cos(tau*u))]
  },Array.isArray(col)?col[i-1]:col,32,1)
 }
}
function toilet(){
 shell([[0,.127,.236,.286],[.017,.131,.243,.286],[.19,.111,.212,.29],[.255,.15,.25,.351],[.33,.182,.257,.402],[.39,.182,.255,.404],[.405,.173,.245,.404],[.405,.133,.184,.422],[.36,.126,.17,.42],[.25,.081,.104,.405],[.222,.066,.075,.397]],['bcbcb5',china,'d1d3ce',china,white,white,white,'e0e4dd','c6d0ce','94a8a6'])
 orb([0,.247,.405],[.087,.005,.109],'90b7bd',28,8)
 round([0,.352,.133],[.31,.106,.237],.038)
 round([0,.584,.108],[.366,.385,.173],.042)
 round([0,.79,.108],[.379,.045,.19],.019,white)
 hole(0,.813,.113,.032)
 shell([[.411,.168,.218,.443],[.422,.182,.233,.443],[.448,.174,.225,.443],[.453,.128,.169,.443],[.432,.122,.166,.443],[.411,.125,.168,.443],[.411,.168,.218,.443]],['bec6c0',china,white,china,'d5d6d2',china])
 orb([0,.642,.218],[.18,.221,.023],white,32,18)
 for(const s of [-1,1])rect(.078*s,.419,.226,.038,.026,.07,silver)
}
function spray(){
 nut(0,.38,.02);nut(.056,.66,.02)
 pipe([[0,.38,.025],[0,.37,.09],[.006,.163,.15],[.075,.121,.17],[.089,.54,.09]],.008)
 pipe([[.089,.53,.09],[.049,.69,.073],[.046,.716,.062],[.076,.723,.056]],.016)
}
function paper(){
 rect(0,.716,.032,.152,.134,.034,silver)
 drum([0,.711,.095],.058,.058,.115,white,[0,0,q],24)
 for(const s of [-1,1])drum([s*.058,.711,.095],.021,.021,.003,edge,[0,0,q],16)
 rect(0,.653,.151,.105,.118,.002,white)
 rect(0,.777,.096,.15,.012,.15,silver)
}
function urinal(){
 round([0,.704,.077],[.329,.489,.106],.05)
 // Porcelain wings deepen at the lower collecting bowl.
 surface((u,v)=>{
  const r=u*pi,y=.536+.37*v
  return [-.166*Math.cos(r),y,.175-.078*Math.sin(r)+.11*(1-v)**4]
 },'e4e9e3',22,9)
 for(let s of [-1,1])pipe([[.139*s,.898,.112],[.159*s,.824,.176],[.162*s,.669,.196],[.159*s,.54,.289]],.023,white)
 shell([[.349,.076,.087,.136],[.446,.143,.154,.2],[.552,.181,.198,.216],[.578,.17,.19,.216],[.581,.14,.15,.218],[.49,.102,.104,.211],[.483,.005,.005,.21]],['b8c1bf',china,white,white,'e7e8e0','b5c3bf'])
 hole(0,.501,.224)
 nut(0,1.094,.015)
 pipe([[0,.94,.083],[0,1.082,.083],[0,1.094,.015]],.018)
 drum([0,1.066,.086],.033,.033,.085,silver,[],16)
 pipe([[0,1.085,.085],[.079,1.085,.085]],.012)
}
function basin(){
 // Rectangular rim over a real recessed bowl. The counter below has matching voids.
 shell([[.675,.218,.147,.326],[.725,.271,.181,.326],[.847,.285,.194,.326],[.866,.277,.188,.326],[.867,.236,.151,.326],[.852,.225,.142,.326],[.743,.195,.119,.326],[.723,.14,.085,.326],[.718,.001,.001,.326]],['bdc4bf',china,white,white,china,'e7eae5','d5dcd9','cad3d0'],.35)
 hole(0,.726,.294,.026)
 drum([0,.864,.082],.041,.041,.019,silver,[],20)
 drum([0,.95,.082],.027,.03,.172,silver,[],20)
 pipe([[0,.997,.082],[0,1.01,.113],[0,1.006,.229],[0,.982,.242]],.019)
 round([0,1.043,.125],[.046,.015,.11],.006,silver)
}
function mirror(){
 rect(0,1.535,.022,.785,.94,.034,edge)
 rect(0,1.535,.045,.751,.906,.018,'a7c3c5')
 for(const x of [-.17,.28])box([x,1.535,.055],[.043,.903,.001],'c4d7d7',[0,0,-.12])
 rect(0,2.035,.065,.733,.031,.071,'fff4d3')
}
function shower(){
 nut(0,1.89,.011)
 pipe([[0,1.89,.021],[0,1.9,.24],[0,1.873,.32],[0,1.819,.33]])
 drum([0,1.813,.331],.082,.098,.023,silver,[],24)
 drum([0,1.8,.331],.085,.085,.005,edge,[],24)
 pipe([[0,1.849,.055],[0,1.012,.055]])
 for(let x of [-.089,.089])nut(x,1.01,.017)
 pipe([[-.125,1.01,.079],[.125,1.01,.079]],.023)
 pipe([[.09,1,.08],[.085,.55,.18],[-.077,.495,.20],[-.115,.776,.181],[-.12,1.28,.095]],.008)
 pipe([[-.12,1.27,.095],[-.12,1.49,.088]],.017)
 nut(-.12,1.504,.097,.046)
 rect(0,.003,.8,.15,.006,.15,silver)
 for(let i=-3;i<=3;i++)rect(i*.018,.007,.8,.009,.003,.109,black)
}
function grab(up){
 round([0,.77,.029],[.109,.25,.052],.015,silver)
 const pts=[[0,.838,.051],[0,.838,.634],[0,.82,.705],[0,.775,.726],[0,.726,.702],[0,.711,.635],[0,.711,.051]]
 pipe(up?pts.map(([x,y,z])=>[x,.813+z-.051,.938-y]):pts,.019)
}
function vanity(n){
 const w=1.002
 rect(0,.361,.24,n*w,.596,.438,'725543')
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*w
  for(let j=-9;j<=9;j++)rect(x+j*w/19,.437,.47,.044,.717,.027,['ac8058','c5996c','bb9269'][(j+9)%3])
  for(const s of [-1,1])rect(x+s*(w/4+.134),.82,.281,w/2-.268,.067,.542,'f1e8d9')
  rect(x,.82,.083,.536,.067,.146,'f1e8d9')
  rect(x,.82,.517,.536,.067,.07,'f1e8d9')
 }
}
const instances={}
function put(detail,part,x,z,angle=0,y=0){
 ;(instances[detail]??=[]).push({part,translation:[x,F+y,z],rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)]})
}
function panel(w,d,upper){
 const h=upper?1.055:.765,y=upper?1.443:.5325
 rect(0,y,0,w,h,d,sage)
 if(upper)rect(0,1.981,0,w+.003,.023,d+.003,silver)
 else for(const s of [-1,1])drum([0,.077,s*(d/2-.065)],.017,.017,.154,silver,[],10)
}
function door(upper){
 rect(0,upper?1.429:.5325,0,.676,upper?1.028:.765,.034,'618084')
 if(upper){
  rect(0,1.94,0,.676,.018,.043,pine)
  rect(.262,1.123,.022,.043,.028,.012,'b44737')
 }
 for(const s of [-1,1])rect(s*.33,upper?1.429:.5325,0,.012,upper?1.028:.765,.035,pine)
 rect(-.265,upper?1.75:.31,0,.04,.086,.044,silver)
 if(upper)nut(.262,1.04,.024)
 else {nut(.263,.864,.024);rect(.217,.857,.05,.129,.018,.024,silver)}
}
const M='wc-men',W='wc-women',A='wc-accessible'
function stalls(part,cells,x,z,yaw,w,d){
 const place=(id,u,v,a=0)=>put(id,part,x+u*Math.cos(yaw)+v*Math.sin(yaw),z+u*Math.sin(yaw)+v*Math.cos(yaw),yaw+a)
 const side=part===M?'m':'w'
 for(let j=0;j<cells;j++){
  const u=(j+.5)*w
  if(j===0)place('shower',u,0)
  else{
   place('wc',u,0)
   place('spray',u-.312,0)
   place('paper',u+w/2-.026,.55,part===W?q:-q)
  }
  for(const end of ['', '-upper']){
   place(side+'-side'+end,(j+1)*w,d/2)
   for(const s of [-1,1])place(side+'-jamb'+end,u+s*(w+.71)/4,d)
   const swing=j===0?1.45:0
   if(j===0)place('leaf'+end,u-.347+.338*Math.cos(swing),d-.338*Math.sin(swing),swing)
   else place('leaf'+end,u,d)
  }
 }
}
function basins(part,x,z,angle,n){
 put(n===3?'vanity3':'vanity4',part,x,z,angle)
 for(let j=0;j<n;j++){
  const t=(j-(n-1)*.5)*1.002
  for(let id of ['basin','mirror'])put(id,part,x+t*Math.cos(angle),z-t*Math.sin(angle),angle)
 }
}
function room(part,x0,z0,x1,z1){
 // Edges match the inside plaster lines of the existing GLB.
 const w=x1-x0,d=z1-z0
 const begin=name=>{const id=part+name;layer(id);put(id,part,x0,z0)}
 begin('-floor')
 rect(w/2,-.004,d/2,w,.005,d,'968e81')
 const m=Math.round(w/.45),n=Math.round(d/.45)
 // Bake local contact shading so it also survives the no-WebGL fallback.
 const shadows=[]
 for(const [type,rx,rz,off] of [['wc',.24,.36,.32],['urinal',.25,.27,.22],['vanity3',1.58,.36,.27],['vanity4',2.1,.36,.27],['basin',.36,.35,.29]]){
  for(const item of instances[type].filter(a=>a.part===part)){
   const [x,,z]=item.translation,a=2*Math.atan2(item.rotation[1],item.rotation[3])
   shadows.push([x-x0+off*Math.sin(a),z-z0+off*Math.cos(a),Math.abs(Math.cos(a))>.5?rx:rz,Math.abs(Math.cos(a))>.5?rz:rx,type==='wc'?.48:.29])
  }
 }
 function shade(x,z){
  let value=1-.33*Math.exp(-Math.min(x,z,w-x,d-z)*10)
  for(const [a,b,r,t,s] of shadows)value*=1-s*Math.exp(-(((x-a)/r)**2+((z-b)/t)**2))
  return value
 }
 for(let i=0;i<m;i++)for(let j=0;j<n;j++){
  const coord=(u,v)=>[(i+u)*w/m+.002-u*.004,0,(j+v)*d/n+.002-v*.004]
  surface(coord,'stone',5,5,undefined,true,(u,v)=>shade(coord(u,v)[0],coord(u,v)[2]))
 }
 // Perimeter cutaway plinth in individual room views only.
 begin('-section')
 rect(w/2,-.08,d/2,w,.15,d,sand)
 function wall(x,z,X,Z,low,offset=0){
  const height=low?.856:2.39-offset
  const along=x!==X,len=along?X-x:Z-z,count=Math.ceil(len/.606),sy=Math.round(height/.301)
  const c=(u,v,l,h,t,paint)=>rect(along?x+u:x,v+offset,along?z:z+u,along?l:t,h,along?t:l,paint)
  c(len/2,height/2,len,height,.014,'c0b5a6')
  for(let i=0;i<count;i++)for(let j=0;j<sy;j++)
   c((i+.5)*len/count,(j+.5)*height/sy,len/count-.0035,height/sy-.0035,.021,(i+j)%4===0?'e9ddca':ivory)
  if(!offset)c(len/2,.048,len,.096,.029,'b3a48f')
  if(!low)c(len/2,height+.006,len,.012,.024,sand)
 }
 begin('-liner')
 wall(.012,.012,w-.012,.012,false)
 wall(.012,.012,.012,part===W?6.43:d-.012,false)
 wall(w-.012,.012,w-.012,part===A?1.34:d-.012,part===W)
 if(part===A)wall(w-.012,2.54,w-.012,d-.012,true)
 if(part===W)wall(.012,7.64,.012,d-.012,true)
 wall(.012,d-.012,part===M?6.19:w-.012,d-.012,true)
 begin('-upper')
 // Continuous upper returns behind the basin mirrors, removed only in cutaway.
 if(part===M)wall(.012,d-.012,6.19,d-.012,false,.856)
 if(part===W)wall(w-.012,.012,w-.012,d-.012,false,.856)
 if(part!==M)wall(.012,d-.012,w-.012,d-.012,false,.856)
}
async function build(){
 await art([['stone',null,248,248]],{stone:stones('#c9bcad')},272)
 for(const [name,draw] of Object.entries({wc:toilet,urinal,basin,shower,mirror,spray,paper,vanity3:()=>vanity(3),vanity4:()=>vanity(4),raised:()=>grab(true),lowered:()=>grab(false)})){
  layer(name);draw()
 }
 for(const upper of [true,false]){
  const suffix=upper?'-upper':''
  layer('leaf'+suffix);door(upper)
  for(const [side,w,d] of [['m',1.02,1.418],['w',.91,1.529]]){
   layer(side+'-side'+suffix);panel(.033,d,upper)
   layer(side+'-jamb'+suffix)
   rect(0,upper?1.443:.5325,0,(w-.71)/2,upper?1.055:.765,.041,sage)
  }
 }
 stalls(M,6,16.817,.107,0,1.02,1.418)
 stalls(W,7,24.715,.116,q,.91,1.529)
 basins(M,21.397,3.048,pi,3)
 basins(W,28.894,2.158,-q,4)
 for(let i=0;i<4;i++)put('urinal',M,17.17+i*.744,3.048,pi)
 layer('separators')
 for(let i=0;i<3;i++)round([17.542+i*.744,.877,2.765],[.027,1.076,.486],.01,sage)
 put('separators',M,0,0)
 put('urinal',A,20.54,5.15)
 put('wc',A,21.45,5.15)
 put('lowered',A,21.11,5.15)
 put('raised',A,21.79,5.15)
 put('paper',A,21.953,5.15)
 put('spray',A,21.2,5.15)
 put('basin',A,22.51,5.15,0,-.04)
 put('mirror',A,22.51,5.15,0,-.056)
 room(M,16.777,.08,24.526,3.074)
 room(W,24.686,.08,28.92,7.92)
 room(A,20.116,5.12,22.988,7.92)
 layer('accessories')
 for(let x of [20.29,20.79]){
  for(const y of [.639,1.288])nut(x,y,5.154)
  pipe([[x,.639,5.15],[x,.639,5.237],[x,.68,5.249],[x,1.25,5.249],[x,1.288,5.237],[x,1.288,5.15]],.018)
 }
 rect(22.51,.772,5.243,.51,.081,.146,white)
 pipe([[22.51,.676,5.466],[22.51,.526,5.46],[22.51,.505,5.405],[22.51,.522,5.154]],.025)
 rect(22.84,.995,5.216,.086,.247,.107,silver)
 rect(20.413,.004,7.51,.128,.008,.128,silver)
 for(let i=-3;i<=3;i++)rect(20.413+i*.016,.009,7.51,.007,.003,.091,edge)
 // Clear opening 1.2 m. Sliding panel stows against the interior return.
 rect(22.921,1.043,7.063,.046,2.083,1.242,sage)
 rect(22.889,1.01,7.575,.025,.309,.028,silver)
 rect(22.924,2.118,6.412,.086,.065,2.481,edge)
 put('accessories',A,0,0)
 // Replacement passage walls keep the existing top and sides, separating the two doors.
 layer('building')
 const plaster='efd6a2'
 const side=(x,z,Z,top=false)=>rect(x,top?2.818:1.768,(z+Z)/2,.16,top?1.45:3.55,Z-z,plaster)
 side(23.068,3.154,3.66);side(23.068,4.59,6.46)
 side(23.068,7.66,8)
 side(24.606,0,6.51);side(24.606,7.72,8)
 rect(21.552,1.768,5.04,2.872,3.55,.16,plaster)
 rect(23.055,1.04,4.125,.045,2.09,.927,'c3ab8a')
 nut(23.105,1.03,4.41)
 rect(23.837,-.004,5.587,1.377,.005,4.867,'c4b5a1')
 put('building','corridor',0,0)
 layer('lintels')
 side(23.068,3.66,4.59,true);side(23.068,6.46,7.66,true);side(24.606,6.51,7.72,true)
 put('lintels','corridor',0,0)
 save('dist/washrooms.glb','M5.7.8',instances)
}
build()
