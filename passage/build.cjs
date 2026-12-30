const {layer,box,drum,rim,surface,path,art,save}=require('../pavilion/studio.cjs')
const {paint}=require('./paint.cjs')
const {sin,cos,PI}=Math
const red='bf221c',jade='11634b',cream='efe2c8',blue='175483',gold='f1ba36'
const span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function face(x,y,z,w,h,key){
 surface((u,v)=>[x+(u-.5)*w,y+(.5-v)*h,z],key,1,1,undefined,true)
}
// Fill the returns within the existing masonry cut-out. No leaf or grille.
function door(id){
 layer(id+'door')
 for(let s of [-1,1]){
  box([s*.784,1.6,-.08],[.432,2.1,.16],'efd6a2')
  box([s*.696,1.598,.012],[.256,2.096,.112],'c18d53')
  face(s*.696,1.599,.069,.256,2.098,'stone')
  box([s*.696,1.696,.071],[.202,1.992,.006],'8a3820')
  if(id==='L'&&s===1){
   face(.696,1.786,.075,.18,1.785,'L2')
   face(.696,.8035,.075,.18,.18,'end')
  }else face(s*.696,1.696,.075,.18,1.965,id+(s<0?'1':'2'))
  // The stool hides a corner of the green backing below the last glyph.
  if(id==='R'&&s===-1)surface((u,v)=>[-.786+.052*u,.7135+.071*(1-u)*v,.0756],'596342')
  surface((u,v)=>[s*.567,.55+2.099*v,-.16+.228*u],'stone',1,1,undefined,s<0)
 }
 box([0,2.755,.013],[1.648,.21,.11],'c18d53')
 face(0,2.755,.069,1.648,.21,'stone')
 box([0,3.103,.005],[1.132,.486,.009],'596343')
 face(0,3.103,.011,1.117,.483,id+'0')
 for(let s of [-1,1])box([s*.669,3.182,.022],[.205,.644,.045],'eddec4')
 box([0,3.377,.018],[1.13,.066,.036],'eddcc1')
 box([0,3.413,.047],[1.322,.044,.048],'beb49e')
 drum([0,3.408,.079],.015,.015,1.268,'fff9e3',[0,0,PI/2],12)
 for(let s of [-1,1])box([s*.641,3.409,.079],[.026,.049,.042],'bfb49c')
 // Two shallow pink steps, with a return down to the existing hall floor.
 box([0,.579,.245],[1.642,.058,.347],'b37162')
 box([0,.648,.072],[1.136,.094,.328],'ab655a')
 box([0,.58,-.135],[1.129,.06,.134],'af6e60')
 face(0,.648,.237,1.136,.094,'sill')
 face(0,.648,.238,.429,.085,'shoes')
 for(let [y,z,w,d] of [[.696,.072,1.136,.328],[.609,.327,1.642,.181]])
  surface((u,v)=>[(u-.5)*w,y,z+(v-.5)*d],'sill',1,1,undefined,true)
}
// Projection from the outer wall to the fascia, estimated against the doorway.
// Keep caps and end ornaments their original size as the tile run changes.
const depth=.60
function cap(x,y,z){
 drum([x,y,z],.066,.066,.045,jade,[PI/2,0,0],24)
 surface((u,v)=>[x+.064*v*cos(2*PI*u),y+.064*v*sin(2*PI*u),z+.023+.01*(1-v*v)],'seal',32,4,(u,v)=>[.5+.49*v*cos(2*PI*u),.5-.49*v*sin(2*PI*u)],true)
 rim([x,y,z+.023],.063,.004,'1d6848',[0,0,0],24)

}
function pendant(x){
 const point=(u,v)=>[x+.334*(u-.5),3.686-(.045+.025*v)*(1-(u*2-1)**2)-.078*v*(1-Math.abs(u*2-1)),depth+.016+.011*sin(PI*u)-.008*v]
 surface(point,'drop',24,6,(u,v)=>[.06+.88*u,.045+.25*(1-(u*2-1)**2)+v*(.045+.50*(1-Math.abs(u*2-1)))],true)
 for(let edge of [0,1]){
  const line=span(20,u=>point(u,edge))
  path(line,.006,'256648',6,1)
 }
 surface((u,v)=>{let [a,b,c]=point(u,1);return [a,b,c-.037*v]},'0c463a',20,1)
}
function fin(s){
 // Local coordinates on the ends. The curved cheek rises into a high
 // blue return at the wall and a small white tip at the front.
 const X=s*.665
 function top(u){return 3.878-.112*Math.sin(PI*u)**.65+.035*cos(PI*u)}
 for(let side of [-1,1]){
  surface((u,v)=>[X+side*.057,3.524+(top(u)-3.524)*(1-v),u*(depth-.01)],'fin',24,5,(u,v)=>[u,v],side>0)
 }
 surface((u,v)=>[X+(v-.5)*.114,top(u),u*(depth-.01)],cream,24,1)
 for(let edge of [-1,1]){
  for(let j=0;j<3;j++)path(span(21,u=>[X+edge*.057,top(u)-.012-.017*j,u*(depth-.01)]),.009,[red,cream,blue][j],6,1)
 }
 box([X,3.807,.022],[.116,.19,.05],blue)
 for(let [j,c] of [cream,jade,cream,red,cream,jade].entries()){
  const w=[.242,.193,.17,.156,.157,.153][j]
  box([X,3.693+.022*j,depth-.057],[w,.023,.074],c)
 }
 box([X,3.845,depth-.057],[.087,.086,.069],cream)
 for(let j of [0,1])drum([X,3.83+.038*j,depth-.02],.015,.015,.006,blue,[PI/2,0,0],12)
 for(let t of [-1,1])path(span(18,u=>[X+t*(.075+.025*u*cos(PI*2*u)),3.696+.024*u*sin(PI*2*u),depth-.016]),.005,red,5,1)
}
function canopy(){
 layer('canopy')
 box([0,3.591,depth/2],[1.792,.133,depth],red)
 box([0,3.522,depth/2],[1.794,.01,depth+.001],cream)
 box([0,3.692,.072],[1.46,.107,.144],jade)
 for(let j=0;j<4;j++)box([0,3.743+.015*j,.091],[1.485,.015,.131],[blue,cream,gold,'662420'][j])
 for(let j=0;j<6;j++){
  const x=(j-2.5)*.334
  if(j<5){
   surface((u,v)=>[x+.334*u,3.687+.053*(1-v)-.036*sin(u*PI),.1+(depth-.102)*v],'286549',8,3,undefined,true)
   pendant(x+.167)
  }
  path([[x,3.737,.106],[x,3.701,depth*.55],[x,3.684,depth+.001]],.044,jade,10,3)
  cap(x,3.686,depth+.015)
 }
 for(let s of [-1,1]){
  fin(s)
  // Painted cheek under the pitched return, with a high back at the wall.
  const edge=u=>3.67+.21*(1-u)**3
  for(let a of [.885,.898])
   surface((u,v)=>[s*a,3.52+(edge(u)-3.52)*(1-v),(depth+.002)*u],'fin',22,4,undefined,s<0)
  for(let j=0;j<3;j++)
   path(span(24,u=>[s*.899,edge(u)-.012*j,(depth+.002)*u]),.006,[blue,cream,red][j],5,1)
 }
}
async function build(){
 await paint(art)
 door('L');door('R');canopy()
 save('dist/passage.glb','M5.7.4',{canopy:['L','R'].map(id=>({part:id+'canopy',scale:[1,1,1]}))})
}
build()
