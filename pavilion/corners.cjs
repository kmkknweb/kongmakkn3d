// Folded ceramic relief, with the two visible faces on opposite sides of
// the hip. Stations follow IMG20261230072748, crop (3306,1130), cross-checked
// against IMG20261230072610 and the oblique underside view at station 11.
const {layer,surface,path}=require('./studio.cjs')
const T=require('three'),{PI,sin,cos,abs,pow,sign}=Math
const tau=PI*2, side=[-1,1]
const jade='03865e',green='52ad34',gold='ffc419',blue='008dc7',red='d52539',peach='f4884c',milk='fff1cf'
const P=(x,y,d=0)=>[2.032+.00110*x-.00104*d,3.738+(695-y)*.00148,2.00+.00110*x+.00104*d]
const power=(x,p)=>sign(x)*pow(abs(x),p)
function tube(points,r,color){
 path(points.map(a=>P(...a)),r*.00148,color,6,2)
}
// A rounded rectangular section, pinched along the joints separating the tiles.
function scroll(color,pts,r=17,d=0,segmented=true){
 const line=new T.CatmullRomCurve3(pts.map(([x,y,z])=>new T.Vector3(x,y,z??d)))
 const n=Math.max(3,Math.round(line.getLength()/35)),rows=segmented?n*4:n*3
 const stations=Array.from({length:rows+1},(_,j)=>{
  const a=j/rows,k=segmented?(Math.floor(j/4)+[0,.115,.50,.885][j%4])/n:a
  let {x,y,z}=line.getPointAt(k),t=line.getTangentAt(k)
  let joint=segmented&&j%4===0?.82:j%4===2?1.05:1
  let radius=r*joint*Math.min(1,k*50+.07,Math.sqrt((1-k)*8)+.03)
  return {x,y,z,t,radius}
 })
 surface((u,v)=>{
  const {x,y,z,t,radius}=stations[Math.round(u*rows)]
  const w=radius*power(cos(v*tau),.72)
  return P(x-w*t.y,y+w*t.x,z+radius*.95*power(sin(v*tau),.72))
 },color,rows,10,undefined,false,(u,v)=>{
  const k=Math.round(u*rows)%4
  return (.78+.22*abs(sin(tau*v)))*(segmented&&k===0?.56:k===2?1:.95)
 })
}
function rosette(x,y,size,core=red){
 // Staggered, cupped petals. Each layer sits proud of the layer beneath it.
 for(let face of side){
  function ring(n,length,width,base,rise,depth,offset,c){
   for(let i=0;i<n;i++){
    let a=tau*i/n+offset
    surface((u,v)=>{
     const q=PI*u,s=sin(q),rad=length*(.53-.47*cos(q))
     const w=width*s*(.74+rad/length*.38)*cos(tau*v)
     const z=base+rise*u*u+depth*s*sin(tau*v)+.13*w*w/width
     return P(x+size*(rad*cos(a)-w*sin(a)),y+size*(rad*sin(a)+w*cos(a)),face*size*z*.78)
    },c,7,10,undefined,face<0,(u,v)=>(.5+.5*u)*(.64+.36*sin(PI*v)))
   }
  }
  ring(10,54,15,14,15,10,.17,milk)
  ring(8,44,15,27,15,10,.42,gold)
  ring(6,34,14,40,14,11,.04,core)
  // Button of gold enamel in the centre.
  surface((u,v)=>{
   let a=v*tau,r=size*16*power(sin(PI*u),.5)
   return P(x+r*cos(a),y+r*sin(a),face*size*.78*(61-11*power(cos(PI*u),.6)))
  },'ffcd24',7,14,undefined,face<0)
 }
}
function leaf(){
 // The ridged green terminal sweeps past the outside of the last roof tile.
 const profile=[[412,746,61],[436,653,59],[469,573,44],[518,502,26],[557,477,13],[592,473,.6]]
 const curve=new T.CatmullRomCurve3(profile.map(p=>new T.Vector3(...p)))
 function point(u,v){
  let {x,y,z}=curve.getPoint(u),t=curve.getTangent(u)
  return [x-t.y*v*z,y+t.x*v*z]
 }
 surface((u,v)=>{
  const [x,y]=point(u,cos(tau*v))
  return P(x,y,20*(1-u**4)*sin(tau*v))
 },'09753f',36,14,undefined,false,(u,v)=>.54+.46*abs(sin(tau*v)))
 for(const s of side){
  tube(Array.from({length:16},(_,i)=>[...point(i/15,s),0]),3.2,'054e31')
  for(let i=0;i<13;i++){
   const u=.09+i*.066
   tube([[-.92,0],[-.51,.012],[0,.026],[.68,.054]].map(([v,q])=>[...point(u+q,v),s*20.7*(1-(u+q)**4)*Math.sqrt(1-v*v)]),2.3,'d4e7bd')
  }
 }
}
module.exports=function corners(){
 layer('roof_corner')
 // Mortar seat follows the upturned corner and drops into the tile bed.
 const seat=x=>706-.00030*x*x-.00000094*x**3
 const W=405
 for(let f of side){
  surface((u,v)=>{const x=12+u*W;return P(x,seat(x)+v*140,f*14)},'fff0d4',24,1,undefined,f===1)
  for(let off of [11,83])surface((u,v)=>{const x=12+u*W;return P(x,seat(x)+off+v*10,f*15)},'b43833',24,1,undefined,f===1)
  for(let x of [65,173,281,389]){
   tube([[-53,76],[-45,56],[-28,35],[-4,37],[3,55],[-11,67],[-23,54]].map(([dx,dy])=>[x+dx,seat(x+dx)+dy,15*f]),5,'be4a42')
   tube([[0,76],[6,58],[22,43],[40,54],[38,69],[26,66]].map(([dx,dy])=>[x+dx,seat(x+dx)+dy,15*f]),5,'be4a42')
  }
 }
 surface((u,v)=>{const x=12+u*W;return P(x,seat(x),28*v-14)},'b54738',24)
 for(const x of [12,12+W])surface((u,v)=>P(x,seat(x)+u*140,28*v-14),'b54738')
 leaf()
 // Outer arc, nested curls at the top, and the long outer green tendril.
 scroll(red,[[264,627],[314,645],[375,607],[441,507],[470,429],[451,384],[419,382],[395,411]],21)
 scroll(gold,[[462,442],[485,399],[473,336],[428,288],[433,263],[454,260]],16,-4)
 scroll(blue,[[466,396,-6],[460,366],[428,317],[388,293],[318,279]],17,4)
 scroll(green,[[448,382],[412,339],[379,334],[389,376]],18,-8)
 scroll(jade,[[400,289],[363,261],[363,225],[391,217],[415,236]],17)
 scroll(blue,[[301,274],[269,234],[292,207],[337,219]],17)
 scroll(red,[[267,239],[236,217],[214,236]],15,-6)
 scroll(green,[[301,283],[254,263],[209,235],[179,248],[168,289]],17)
 scroll(peach,[[298,286],[248,308],[215,313],[201,279]],20,-4)
 scroll(peach,[[323,289],[314,334],[346,356]],19,-7)
 scroll(jade,[[303,302],[279,359],[294,395],[334,399],[357,371]],17,-4)
 scroll(blue,[[299,305],[236,343],[187,360],[159,339],[167,302]],17)
 scroll(gold,[[259,339],[191,402],[143,404],[102,375],[115,340]],17,-6)
 scroll(red,[[148,425],[105,417],[78,432]],17,-9)
 scroll(green,[[309,301],[260,335],[208,403],[162,431],[105,449],[98,479],[132,501]],18,8)
 // Middle blossom, small hanging bud and lower return.
 scroll(gold,[[293,298],[259,365],[251,417],[291,449],[332,450],[338,423]],16,4)
 scroll(green,[[259,459],[313,497],[355,503],[384,482],[368,441]],18,-7)
 scroll(blue,[[255,457],[286,486],[334,529]],16,7)
 scroll(blue,[[246,431],[201,474],[156,463]],18,-6)
 scroll(red,[[243,449],[231,512],[188,530],[166,497]],18,4)
 scroll(jade,[[247,489],[261,546],[230,587],[200,575],[207,557]],17,-4)
 scroll(peach,[[230,455],[290,517],[304,576],[279,634],[221,673],[125,677],[71,714]],19,-4)
 scroll(blue,[[231,450],[274,520],[280,591],[246,633],[191,654],[139,653]],16,9)
 scroll(peach,[[240,623],[189,628],[164,606],[181,571]],17)
 scroll(gold,[[143,655],[130,610],[114,595]],17)
 scroll(jade,[[110,651],[81,608],[97,565],[161,554]],18)
 scroll(green,[[121,667],[56,642],[8,650],[-8,687],[12,713]],17)
 scroll(blue,[[126,667],[75,638],[36,605]],15,8)
 for(const [x,y] of [[338,537],[30,602]]){
  for(let i=-1;i<=1;i++){
   scroll(gold,[[x,y],[x+24+i*16,y+19-i*15],[x+34+i*12,y+31-i*14]],12,0,false)
   scroll(red,[[x-8,y-6],[x+9+i*10,y+9-i*9],[x+18+i*10,y+17-i*10]],10,8,false)
  }
 }
 rosette(318,282,1.04)
 rosette(245,443,1)
 rosette(142,652,.93,'e57522')
}
