// Local coordinates in metres. All plumbing faces +Z, Y=0 is finished floor.
const T=require('three')
const {RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js')
const {add,box,orb,drum,path,surface,layer,art,save}=require('../pavilion/studio.cjs')
const finishes=require('./materials.cjs')
const pi=Math.PI,q=pi/2,tau=pi*2,F=.557
const white='fffdf4',china='f8f7ee',silver='b2bec1',edge='646e70',black='333937',sand='d2c1ae'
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
function basin(inset=false){
 if(inset){
  shell([[.68,.196,.12,.352],[.72,.261,.17,.352],[.83,.266,.175,.352],[.83,.232,.147,.352],[.715,.186,.102,.352],[.704,.002,.002,.352]],[china,white,white,china,"cbd0ce"],.21)
  hole(0,.712,.349)
  pipe([[0,.83,.144],[0,.978,.144],[0,1.012,.18],[0,1.014,.253],[0,.997,.278]],.015)
  drum([0,.999,.273],.024,.022,.07,silver,[-.32,0,0],16)
  return
 }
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
 nut(0,1.68,.026)
 nut(0,.89,.026)
 pipe([[0,.89,.023],[0,.89,.104]],.021)
 pipe([[0,.89,.10],[.042,.64,.11],[.02,.55,.15],[-.028,.67,.165],[0,1.63,.077]],.009)
 pipe([[0,1.6,.076],[0,1.77,.108],[0,1.83,.144]],.017)
 drum([0,1.827,.154],.058,.068,.026,silver,[-.84,0,0],24)
 drum([0,1.815,.167],.056,.056,.004,white,[-.84,0,0],24)
 drain(-.309,.207)
}
function drain(x,z){
 rect(x,.003,z,.108,.006,.108,silver)
 for(let i=-3;i<=3;i++)rect(x+i*.013,.007,z,.007,.003,.089,black)
}
function squat(){
 shell([[.002,.17,.27,.49],[.055,.17,.27,.49],[.065,.124,.233,.49],[.02,.097,.184,.48],[.009,.068,.075,.396]],['d0cec6',white,'deded9','99a7a6'],.78)
 orb([0,.01,.396],[.069,.004,.077],'71888d')
 for(const s of [-1,1]){
  round([s*.187,.031,.49],[.122,.058,.505],.021)
  for(let j=-5;j<=5;j++)rect(s*.19,.063,.49+j*.037,.085,.008,.016,'dddcd3')
 }
 round([0,.097,.236],[.31,.19,.087],.043)
 pipe([[0,.164,.22],[0,.247,.206],[0,.25,.05],[0,.753,.05],[0,.76,.02]],.017)
 nut(0,.752,.03)
}
function grab(){
 round([0,.655,.029],[.109,.257,.052],.015,silver)
 const a=[[0,.745,.051]]
 for(let i=0;i<=12;i++)a.push([0,.655+.09*Math.cos(i*pi/12),.672+.09*Math.sin(i*pi/12)])
 pipe([...a,[0,.565,.051]],.019)
}
const granite='242426'
function backsplash(w,h){
 rect(0,(h-.16)/2,.042,w,h-.16,.084,'bdb4a4')
 rect(0,h-.08,.04,w,.16,.08,'998d7a')
 const n=Math.round(w/.05)
 for(let k=0;k<n;k++)for(let j=0;j<3;j++)rect((k+.5)*w/n-w/2,h-.14+.05*j,.082,w/n-.002,.048,.009,'d8d0c1')
 rect(0,h,.052,w+.004,.024,.104,granite)
}
function vanity(n){
 const w=1.002
 rect(0,.744,.608,n*w,.188,.039,granite)
 rect(0,.803,.1,n*w,.07,.2,granite)
 rect(0,.803,.547,n*w,.07,.086,granite)
 backsplash(n*w,1.008)
 for(let i=0;i<n;i++){
  const x=(i-(n-1)*.5)*w
  for(const s of [-1,1])rect(x+s*(w/4+.12),.803,.352,w/2-.24,.07,.304,granite)
  pipe([[x,.708,.34],[x,.523,.34],[x,.516,.27],[x,.56,.25],[x,.56,.08]],.021)
  if(i<n-1){
   rect(x+.5,.899,.229,.085,.121,.074,'ed6eac')
   pipe([[x+.5,.945,.229],[x+.5,1.006,.229],[x+.55,1.006,.229]],.01,white)
  }
 }
}
function dispenser(){
 round([0,1.17,.071],[.27,.292,.14],.045,white)
 orb([0,1.188,.14],[.066,.041,.005],edge)
 rect(0,1.116,.142,.052,.028,.004,'e1b140')
 rect(0,1.002,.074,.17,.087,.004,white)
}
function waste(){
 rect(0,.194,.143,.224,.386,.218,'aea897')
 rect(0,.38,.143,.237,.046,.23,'34302c')
}
function showerBadge(){
 const gold='a56b24'
 const line=pts=>pipe(pts.map(([x,y])=>[x,1.54+y,.022]),.003,gold)
 const a=.052,b=.042
 line([[-b,a],[b,a],[a,b],[a,-b],[b,-a],[-b,-a],[-a,-b],[-a,b],[-b,a]])
 line([[-.022,-.032],[-.022,.018],[-.017,.028],[-.006,.032],[.006,.023]])
 surface((u,v)=>[.006+.022*Math.cos(u*pi)*v,.004+.021*Math.sin(u*pi)*v+1.54,.022],gold,14,1)
 for(let i=-1;i<=1;i++)line([[.006+i*.012,.004],[.006+i*.012,-.015]])
}
function transom(){
 rect(0,2.218,.013,.444,.365,.025,'292826')
 rect(0,2.218,.027,.389,.31,.006,'eff8ff')
 rect(0,2.066,.036,.095,.016,.026,edge)
}
function fan(){
 nut(0,2.05,.03,.071)
 pipe([[0,2.05,.034],[0,2.05,.144]],.036)
 for(let i=0;i<4;i++){
  const a=q*i
  orb([.115*Math.cos(a),2.05+.115*Math.sin(a),.133],[.102,.058,.012],'dfd7c6',[0,0,a+.2])
 }
 for(let j=1;j<=7;j++)add(new T.TorusGeometry(j*.033,.0035,4,32),silver,[0,2.05,.174])
 for(let j=0;j<16;j++)pipe([[0,2.05,.18],[.23*Math.sin(j*pi/8),2.05+.23*Math.cos(j*pi/8),.17]],.003)
 nut(0,2.05,.186,.042)
}
const instances={}
function put(detail,part,x,z,angle=0,y=0){
 ;(instances[detail]??=[]).push({part,translation:[x,F+y,z],rotation:[0,Math.sin(angle/2),0,Math.cos(angle/2)]})
}
// The cutaway and full-height views share one continuous vertical grain.
function wood(w,d,upper,top=1.97){
 const lo=upper ? .915 : .15,hi=upper?top:.915
 const g=new T.BoxGeometry(w,hi-lo,d)
 const uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setY(i,((uv.getY(i)?lo:hi)-.15)/(top-.15))
 add(g,'oak',[0,(hi+lo)/2,0])
}
function panel(w,d,upper){
 wood(w,d,upper)
 if(upper)rect(0,1.981,0,w+.003,.023,d+.003,silver)
 else for(const s of [-1,1])drum([0,.077,s*(d/2-.065)],.017,.017,.154,silver,[],10)
}
function door(upper){
 const end=upper?'-upper':''
 layer('leaf'+end)
 wood(.676,.034,upper,1.943)
 layer('leaf-trim'+end)
 rect(-.319,upper?1.79:.31,0,.04,.048,.044,silver)
 if(upper){
  nut(.277,1.035,.023,.026)
  nut(.277,1.035,-.023,.024)
  rect(.277,1.047,.031,.018,.006,.002,'318261')
 }
}
const M='wc-men',W='wc-women',A='wc-accessible'
function stalls(part,cells,x,z,yaw,w,d){
 const place=(id,u,v,a=0)=>put(id,part,x+u*Math.cos(yaw)+v*Math.sin(yaw),z+u*Math.sin(yaw)+v*Math.cos(yaw),yaw+a)
 const side=part===M?'m':'w'
 for(let j=0;j<cells;j++){
  const u=(j+.5)*w
  place('window',u,0)
  if(j===0)place('shower',u,0)
  else{
   place(part===W&&j<=2?'squat':'wc',u,.096)
   place('ledge',u,0)
   place('spray',u-.312,.09)
   place('paper',u+w/2-.026,.55,part===W?q:-q)
  }
  for(const end of ['', '-upper']){
   place(side+'-side'+end,(j+1)*w,d/2)
   for(const s of [-1,1])place(side+'-jamb'+end,u+s*(w+.71)/4,d)
   for(const id of ['leaf'+end,'leaf-trim'+end,...(j===0&&end?['leaf-sign-upper']:[])]){
    place(id,j===0?u+(part===M?-.009:.009):u,d)
   }
  }
 }
 layer(side+'-rail-upper')
 pipe([[x,2.004,z+d],[x+cells*w,2.004,z+d]].map(([a,y,b])=>part===M?[a,y,b]:[x+d,y,z+a-x]),.021)
 put(side+'-rail-upper',part,0,0)
}
function basins(part,x,z,angle,n){
 const mirror=part+'-mirror-upper'
 layer(mirror)
 rect(0,1.548,.024,n*1.002,.951,.035,'9ea9a8')
 put(mirror,part,x,z,angle)
 put(n===3?'vanity3':'vanity4',part,x,z,angle)
 for(let j=0;j<n;j++){
  const t=(j-(n-1)*.5)*1.002
  put('inset',part,x+t*Math.cos(angle),z-t*Math.sin(angle),angle)
 }
}
function room(part,x0,z0,x1,z1){
 // Edges match the inside plaster lines of the existing GLB.
 const w=x1-x0,d=z1-z0
 const begin=name=>{const id=part+name;layer(id);put(id,part,x0,z0)}
 begin('-floor')
 rect(w/2,-.004,d/2,w,.005,d,'968e81')
 const m=Math.round(w/.60),n=Math.round(d/.60)
 // Bake local contact shading so it also survives the no-WebGL fallback.
 const shadows=[]
 for(const [type,rx,rz,off] of [['wc',.24,.36,.32],['urinal',.25,.27,.22],['vanity3',1.58,.36,.27],['vanity4',2.1,.36,.27],['squat',.28,.39,.47],['inset',.36,.35,.29],['basin',.36,.35,.29]]){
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
  const height=low?.856:2.58-offset
  const along=x!==X,len=along?X-x:Z-z,count=Math.ceil(len/.606),sy=Math.round(height/.301)
  const c=(u,v,l,h,t,paint)=>rect(along?x+u:x,v+offset,along?z:z+u,along?l:t,h,along?t:l,paint)
  c(len/2,height/2,len,height,.014,'c5beb6')
  for(let i=0;i<count;i++)for(let j=0;j<sy;j++)
   c((i+.5)*len/count,(j+.5)*height/sy,len/count-.0015,height/sy-.0015,.021,'vein'+((i*7+j*j+i*j)%3))
  if(!offset)c(len/2,.032,len,.064,.029,'a49a8d')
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
 begin('-ceiling')
 // Subdivide so the still renderer can clip near the eye.
 surface((u,v)=>[u*w,2.58,v*d],'ede9e0',m,n)
 const count=part===A?2:5
 for(let i=0;i<count;i++)for(const side of [.30,.72]){
  const t=(i+.5)/count
  const x=part===M?w*t:w*side,z=part===M?d*side:d*t
  drum([x,2.576,z],.081,.081,.01,silver,[],20)
  drum([x,2.569,z],.069,.069,.006,'fffef3',[],20)
 }
}
async function build(){
 await finishes(art)
 for(const [name,draw] of Object.entries({wc:toilet,squat,urinal,basin:()=>basin(),inset:()=>basin(true),shower,mirror,spray,paper,
  'leaf-sign-upper':showerBadge,window:transom,fan,dispenser,waste,ledge:()=>backsplash(.87,1.02),
  vanity3:()=>vanity(3),vanity4:()=>vanity(4),lowered:grab})){
  layer(name);draw()
 }
 for(const upper of [true,false]){
  const suffix=upper?'-upper':''
  door(upper)
  for(const [side,w,d] of [['m',1.02,1.418],['w',.91,1.529]]){
   layer(side+'-side'+suffix);panel(.033,d,upper)
   layer(side+'-jamb'+suffix)
   wood((w-.71)/2,.041,upper)
  }
 }
 stalls(M,6,16.817,.107,0,1.02,1.418)
 stalls(W,7,24.715,.116,q,.91,1.529)
 basins(M,21.397,3.048,pi,3)
 basins(W,28.894,2.158,-q,4)

 layer('separators')
 for(let i=0;i<4;i++){
  const x=17.542+i*.744
  // Vertical laminate screens have a radiused outer top corner.
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(.54,0);shape.lineTo(.54,.962)
  shape.quadraticCurveTo(.54,1.072,.43,1.072);shape.lineTo(0,1.072);shape.closePath()
  add(new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false,curveSegments:6}),'oak',[x,.267,2.993],[0,q,0])
  for(let y of [.395,1.21])rect(x,y,2.95,.065,.038,.048,silver)
 }
 put('separators',M,0,0)
 layer('urinal-wall')
 backsplash(3.05,1.389)
 put('urinal-wall',M,18.345,3.048,pi)
 for(let i=0;i<4;i++)put('urinal',M,17.17+i*.744,2.958,pi)
 put('dispenser',M,23.102,3.048,pi)
 put('fan',M,24.49,1.29,-q)
 put('waste',M,24.49,1.29,-q)
 put('dispenser',W,28.894,4.371,-q)
 put('waste',W,28.894,4.371,-q)
 for(const z of [1.17,2.22])put('window',W,28.894,z,-q)
 put('urinal',A,20.54,5.24)
 put('wc',A,21.45,5.24)
 for(const x of [21.11,21.79])put('lowered',A,x,5.24)
 put('waste',A,21.947,5.28)
 put('spray',A,21.2,5.24)
 put('basin',A,22.51,5.24,0,-.04)
 put('mirror',A,22.51,5.15,0,-.056)
 layer('special-ledge')
 backsplash(.805,1.394)
 put('special-ledge',A,20.552,5.15)
 layer('special-shelf')
 backsplash(1.96,1.001)
 put('special-shelf',A,21.935,5.15)
 room(M,16.777,.08,24.526,3.074)
 room(W,24.686,.08,28.92,7.92)
 room(A,20.116,5.12,22.988,7.92)
 layer('accessories')
 for(const z of [5.859,7.036])drum([20.15,.823,z],.042,.042,.014,silver,[0,0,q],18)
 pipe([[20.15,.823,5.859],[20.224,.823,5.859],[20.243,.823,5.9],[20.243,.823,6.99],[20.224,.823,7.036],[20.15,.823,7.036]],.019)
 drain(20.533,5.719)
 rect(22.51,.772,5.333,.51,.081,.146,white)
 pipe([[22.51,.676,5.556],[22.51,.526,5.55],[22.51,.505,5.495],[22.51,.522,5.244]],.025)
 rect(22.84,.995,5.216,.086,.247,.107,silver)
 rect(20.413,.004,7.51,.128,.008,.128,silver)
 for(let i=-3;i<=3;i++)rect(20.413+i*.016,.009,7.51,.007,.003,.091,edge)
 // Clear opening 1.2 m. Sliding panel stows against the interior return.
 rect(22.921,1.043,7.063,.046,2.083,1.242,"bfa282")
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
 save('dist/washrooms.glb','M6.0.35',instances)
}
build()
