// West return from the street corner to the street-facing edge of the
// Tiju plinth. The reference shows one bay, not the pitch of the whole run.
const {placement}=require('../tiju/scene.cjs')
const {fence}=require('../west/roof.cjs')
const {left}=require('./frontage.cjs')
const end=placement[2]+1.38
const path=[end,30.096,32.096,left[1]].map(z=>[fence(z),z])
const green=0x00644c,iron=0x084634,red=0xbc2538,gold=0xe6b643
const {sin,cos,PI,hypot}=Math
const signs=[-1,1]
const pier=.218,mid=1.301,half=.685

// Fretted longevity casting, including the inner arcs and crossed stems.
// Model the rim edges so the roundel has depth when seen along the fence.
function roundel(B,x,r){
 const at=(a,t,z)=>[x+t*cos(a),mid+t*sin(a),z]
 const w=.052
 const bar=(u,v,width,h)=>B.box(x+u,mid+v,0,width,h,.032,gold)
 for(const s of signs){
  B.ring(x,mid,s*.019,r,w,gold,48)
  for(const t of [r,r-w])for(let i=0;i<48;i++){
   const a=i*PI/24,b=a+PI/24
   B.poly(0xc7942c,[at(a,t,-.019),at(b,t,-.019),at(b,t,.019),at(a,t,.019)])
  }
 }
 bar(0,0,2*r-w,w)
 bar(0,0,w,2*r-w)
 const q=r*.705
 for(const s of signs){
  bar(s*.32*r,0,w,.53*r)
  bar(0,s*.239*r,1.35*r,w)
  bar(0,s*.571*r,.5*r,w)
  for(const t of signs){
   bar(s*.241*r,t*.574*r,w,.268*r)
   const point=(i,d)=>at((s<0?PI:0)+s*t*(.295+.966*i/12),q+d,0)
   for(let i=0;i<12;i++)
    B.poly(gold,[point(i,-.028),point(i,.028),point(i+1,.028),point(i+1,-.028)])
   B.band(x+s*.466*r,mid+t*.466*r,x+s*.681*r,mid+t*.681*r,0,.044,gold)
  }
 }
}

// Flat wrought strips follow the curls visible from both sides of a bay.
function grille(B,x,w){
 const W=w/2,F=Math.min(.496,W*.49),r=F*.943
 const box=(u,v,a,b,d=.036)=>B.box(x+u,mid+v,0,a,b,d,green)
 function line(a,b,c,d,t=.011,color=iron){
  B.band(x+a,mid+b,x+c,mid+d,0,t,color)
 }
 function curve(fn,n){
  let [a,b]=fn(0)
  for(let j=1;j<=n;j++){
   const [c,d]=fn(j/n)
   line(a,b,c,d)
   a=c;b=d
  }
 }
 for(const s of signs){
  box(0,s*(half-.025),w,.05,.063)
  for(const u of [W-.025,F])box(s*u,0,.05,1.28,.058)
  box(0,s*(half+r-.035)/2,.047,half-r-.015)
  box(s*(r+F)/2,0,F-r+.018,.048)
  const start=F+.025,span=W-.05-start
  // Three slender uprights between the paired rosettes.
  for(let j=1;j<4;j++)box(s*(start+span*j/4),0,.018,.807,.022)
  for(const t of signs){
   const L=(a,b,c,d)=>line(s*a,t*b,s*c,t*d)
   line(s*.625*r,t*.625*r,s*(F-.01),t*(F-.01),.044,green)
   const h=F-.04
   curve(u=>{
    const a=.48+.61*u
    return [s*(F+.058)*sin(a),t*(F+.058)*cos(a)]
   },9)
   const a=(F+.058)*sin(.48),b=(F+.058)*cos(.48)
   L(a,b,a,.64);L(b,a,F,a)
   L(h,.346,h,.599);L(h,.599,.63*h,.599)
   L(.63*h,.599,.72*h,.56);L(.72*h,.56,.69*h,.541)
   L(h,.346,.91*h,.405);L(.91*h,.405,.88*h,.389)
   L(h,.599,.802*h,.498)
   box(s*(start+span/2),t*.4,span,.021,.027)
   box(s*(start+span/2),t*.518,.021,.235,.027)
   for(const j of [1,3]){
    const u=start+span*j/4,R=Math.min(.11,span*.231)
    B.ring(x+s*u,mid+t*.518,0,R,.012,iron,24)
    for(let k=0;k<4;k++){
     curve(f=>{
      const a=(k+f)*PI/2,b=R*(.94-.48*sin(f*PI)**2-.12*sin(2*PI*f)**2)
      return [s*(u+b*cos(a)),t*(.518+b*sin(a))]
     },7)
    }
   }
   // Paired C-scrolls, curled in towards the centre upright.
   for(const j of [-1,1]){
    curve(u=>{
     const a=PI/2+u*PI*1.74
     const l=1-.65*u*u
     return [s*(start+span*(.5+j*(.246+.248*cos(a)*l))),t*(.298+.102*sin(a)*l)]
    },13)
    curve(u=>{
     const a=PI*.04-u*PI*1.72
     const l=1-.75*u*u
     return [s*(start+span*(.5+j*(.093+.099*cos(a)*l))),t*(.11+.072*sin(a)*l)]
    },11)
    line(s*(start+span*.5),t*.298,s*(start+span*(.5+j*.191)),t*.119)
   }
  }
 }
 roundel(B,x,r)
}

function westGrille(B){
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i]
  const length=hypot(X-x,Z-z)
  B.frame(x,z,(X-x)/length,(Z-z)/length)
  const n=Math.max(1,Math.round(length/2.54)),step=length/n
  B.box(length/2,.216,0,length,.432,.159,0xe8dac5)
  B.box(length/2,.523,0,length,.187,.198,red)
  for(let j=0;j<n;j++){
   B.box(j*step,1.014,0,pier,2.028,.241,red)
   grille(B,(j+.5)*step,step-pier)
  }
  if(i===path.length-1)B.box(length,1.014,0,pier,2.028,.241,red)
 }
}
module.exports={westGrille,path}
