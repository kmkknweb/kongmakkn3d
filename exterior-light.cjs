// Exterior concept, sheets 10–32. Units are metres in A-05 site space.
// Irradiance volumes approximate the 2700 K washes and red lantern spill.
// Voxelise only once, never run a light loop in the fragment shader.
const {boundary}=require('./grounds/frontage.cjs')
const {placement:annex}=require('./ceremony/scene.cjs')
const {placement:earth}=require('./tiju/scene.cjs')
const {centres}=require('./entrance/model.cjs')
const dims=[216,42,246],origin=[-12,-1,-8],density=3,range=4
const outside=new Set(('sanctuary altar outlook interior shrines head dragon caishen pueng thapthim swing tables lefttable table righttable bowl tiger dragonwall leftposts rightposts lotus inside backwall outerleaf innerleaf leftmural rightmural leftcoil rightcoil scrollleft scrollcentre scrollright fish prawn aisle phoenix dragonfloor baseleft basecentre baseright ducks cranes supports ceiling beams sidebeams leftdisc rightdisc leftgate rightgate longbeam frontleft frontright animal exterior lights plaza front ridge pearl lions lion doors sign eaves eaveside roofleft roofright roofwest roofeast roofrear roofdetail site street building court pavilion shrine-side crest gable paint altar-table incense-table gable-left gable-right lanterns lantern-left lantern-right entrance east-plan east-store khru-yen rear-yard west-cover west-eave').split(' '))
function available(key,spot){
 if(spot)return !['passage','dining','sink','small','stores','s1','s2','wc'].includes(spot)
 return outside.has(key)||/^(canopy|intrados|niche-|fence-|oct-|kiln|censers|lion-|floor-|corner-|ceremony($|-(front|roof|posts|crest|qilin|carp|west|east|store|beam))|tiju($|-(front|side|crown|lanterns)))/.test(key)
}
function localFrame(key){
 return key.startsWith('ceremony')?[...annex,Math.PI/2]:key.startsWith('tiju')?[...earth,0]:[0,0,0,0]
}
const warm=[1,.52,.205],ivory=[1,.735,.425],amber=[1,.295,.074],red=[1,.038,.008]
let baked
function field(){
 if(baked)return baked
 const [W,H,D]=dims,data=new Uint8Array(W*H*D*4)
 function wash(x,y,z,rx,ry,rz,level,tint=warm,glow=0){
  const X=(x-origin[0])*density-.5,Y=(y-origin[1])*density-.5,Z=(z-origin[2])*density-.5
  const a=rx*density,b=ry*density,c=rz*density
  const x0=Math.max(0,Math.ceil(X-a)),x1=Math.min(W-1,X+a)
  for(let k=Math.max(0,Math.ceil(Z-c));k<Math.min(D,Z+c);k++)
   for(let j=Math.max(0,Math.ceil(Y-b));j<Math.min(H,Y+b);j++){
    const v=1-((k-Z)/c)**2-((j-Y)/b)**2
    if(v<=0)continue
    for(let i=x0;i<=x1;i++){
     const d=v-((i-X)/a)**2
     if(d<=0)continue
     const n=4*(i+W*(j+H*k)),power=d*d*level*255/range
     for(let q=0;q<3;q++)data[n+q]=Math.min(255,Math.round(data[n+q]+power*tint[q]))
     data[n+3]=Math.min(255,Math.round(data[n+3]+255*d*d*glow))
    }
   }
 }
 // Courtyard and the central dragon medallion. Limit the hot pool to the paving.
 wash(14,0,42,27,2,28,.115,ivory)
 wash(14.5,0,39.026,6.2,.88,6.2,.65,red)
 wash(14.5,0,39.026,3.25,.74,3.25,1.72,amber,.085)
 wash(14.5,0,39.026,1.68,.65,1.68,1.4,ivory,.135)
 // Hall photographs: recessed altars, uplights beside the inscriptions,
 // indirect light on the striped ceiling and warm reflections on the aisle.
 for(const x of [9.95,14.5,19.05]){
  const main=x===14.5
  wash(x,2.27,11.73,2.08,1.52,1.63,main?2.03:1.43,[1,.77,.54],.032)
  wash(x,3.36,12.11,2.44,.72,.94,main?1.82:1.15,warm,.07)
  wash(x,3.99,12.18,1.97,.95,1.13,main?.88:.45,ivory)
  wash(x,1.18,13.4,2.41,1.29,2.38,.61,warm)
  wash(x,1.11,15.9,2.56,1.44,1.53,.82,ivory)
  wash(x,.6,17.15,2.65,1.33,2.31,.78,warm)
  for(const sign of [-1,1]){
   wash(x+sign*1.44,1.67,12.04,.56,1.33,.7,1.32,ivory,.064)
   wash(x+sign*.97,2.59,12.27,.58,.97,.64,.61,amber)
  }
 }
 wash(14.5,2.6,19.9,10.35,4.8,10.15,.38,amber)
 wash(14.5,.56,21.5,6.82,1.51,7.17,.37,ivory)
 for(const z of [14.4,18,21,24.4]){
  wash(14.5,5.07,z,4.1,2.08,3,1.23,ivory)
  for(const x of [12,17]){
   wash(x,2.9,z,1.56,2.72,2.54,.71,warm)
   wash(x,4.02,z,1.35,1.07,1.92,.57,amber)
   wash(x,.58,z+.75,.45,.51,2.05,1.07,warm,.085)
  }
  for(const x of [8.99,20.01])wash(x,2.96,z,2.85,3.6,2.85,.48,warm)
 }
 // Main shrine. Concentrate light at the front, stopping short of the sanctuary.
 wash(14.5,3.1,28.5,17,5,3,.32,ivory)
 wash(14.5,6.6,27.5,6,2.9,3.8,1.85,ivory)
 wash(14.5,5.4,29,4.5,1.42,2.25,1.22,warm)
 wash(14.5,3.7,27.85,3.9,1.7,1.6,1.9,red,.085)
 wash(14.5,1.95,27.78,1.88,2.55,1.18,1.62,warm)
 wash(14.5,.47,28.92,1.5,1,2.05,1.76,ivory)
 for(const s of [-1,1]){
  const X=d=>14.5+s*d
  wash(X(2),3.58,28.25,1.13,1,.99,3.2,red,.34)
  wash(X(2.54),2.86,28.63,.95,2.8,1.1,1.15,warm)
  wash(X(2.5),.95,31.27,1.45,2,1.62,.38,ivory)
  wash(X(5.28),1.08,28.64,2.42,1.38,1.3,1.23,ivory)
  wash(X(5.28),4.2,28.77,3.32,1.47,2.1,1.16,warm)
  wash(X(6.1),6.1,27.15,3.8,2.1,3.72,.72,ivory)
  wash(X(8.25),2.1,28.42,1.77,3,1.46,.95,amber)
  wash(X(8.25),3.08,28.91,2,.98,1.1,1.84,red,.21)
  wash(X(12),3.57,29.47,3.84,4.4,2.06,1.05,ivory)
  wash(X(12),6,29.36,1.28,1.25,1.65,1.63,ivory)
  wash(X(12),.05,29.98,4.8,1.27,2,.41,warm)
  for(const z of [15,25])wash(X(12),5.26,z,4.3,2.8,6.9,.29,amber)
  wash(X(7.7),5,7.5,7.75,3,5.5,.31,amber)
 }
 // Heaven and Earth pavilion, lanterns, mast, three bronze censers.
 wash(14.5,4.85,46.1,3.62,1.92,3.35,1.48,warm)
 wash(14.5,4.76,47.4,1.97,1.36,2.1,1.35,ivory)
 wash(14.5,2.95,46.1,4.3,1.52,4.5,.69,amber)
 wash(14.5,.72,46.1,3.75,2.5,4.16,.71,warm)
 for(const x of [13,16]){
  wash(x,2.62,48.36,.89,1.14,.88,2.85,red,.36)
  wash(x,2.62,43.81,.98,1.14,.88,3.22,ivory,.42)
 }
 wash(14.5,3.04,43.89,3.51,1.33,1.27,1.3,amber)
 wash(14.5,4.99,45.65,2.15,1.38,1.79,1.13,ivory)
 for(const x of [12.93,14.5,16.07])wash(x,.5,50.78,1.53,1.62,1.69,x===14.5?1.94:.76,ivory)
 wash(10.5365,7.48,46.0496,1.47,5.23,1.5,1.23,warm)
 wash(10.5365,10.34,46.0496,.64,.83,.62,2.46,ivory,.71)
 // Approach, illuminated boards, lantern returns, dragon crest, mural niches.
 for(const x of [14.5,34.9]){
  const main=x===14.5,z=boundary(x)
  wash(x,main?6.27:5.81,z,4.12,.96,1.16,1.94,warm,.075)
  wash(x,main?8.64:8.24,z,4.9,2.33,2.12,1.39,ivory)
  for(const s of [-1,1]){
   const a=x+s*(main?3.25:2.79),b=x+s*(main?4.73:4.18)
   wash(a,3.31,boundary(a),1.02,4.65,1.18,.91,warm)
   wash(a,.1,boundary(a)+.5,1.64,1.76,2.51,1.11,warm)
   wash(b,main?4.5:3.5,boundary(b),2.26,1.39,1.31,1.41,amber,.04)
   wash(b,main?5.93:4.32,boundary(b),2.45,1.24,1.84,.92,ivory)
   if(main){
    const c=x+s*7.28
    wash(c,1.46,boundary(c),2.57,2.43,1.52,1.38,ivory)
    wash(c,3.3,boundary(c),2.53,1.27,1.25,.74,warm)
   }
  }
 }
 for(let x=-8;x<=42;x+=2.72)wash(x,0,boundary(x)+.56,2.7,2.05,3.22,.39,ivory)
 // Paired octagons, kiln and smaller altars.
 for(const [x,z] of [centres.west,centres.east]){
  wash(x,0,z,5.91,3.54,5.9,1.04,warm)
  wash(x,3.54,z,4.83,1.37,4.83,.96,amber)
  wash(x,6.22,z,2.39,1.95,2.39,1.41,ivory)
  for(let i=0;i<8;i++)wash(x+2.54*Math.sin(i*Math.PI/4),3.51,z+2.54*Math.cos(i*Math.PI/4),.9,1.15,.9,1.4,warm,.12)
 }
 wash(.87,2.8,59.49,2.5,5.63,2.5,.47,amber)
 wash(.87,6.26,59.49,1.83,1.89,1.83,1.29,ivory)
 wash(-4.52,2.99,26.29,2.57,1.86,2.44,1.6,ivory)
 wash(-4.52,1,26.17,2.42,2,2.7,.91,warm)
 for(const x of [-5.5,-3.54])wash(x,2.15,27.31,.79,.8,.79,2.33,red,.34)
 // Multipurpose pavilion: three separate pools over the fascia, lit mural wall.
 for(const z of [34.52,39.72,44.92]){
  wash(-.3,3.49,z,1.22,.84,3.17,1.33,warm,.048)
  wash(-6.76,2.09,z,3.48,3.93,4.5,1.18,warm)
  wash(-3.65,.8,z,5,3.7,4.6,.59,amber)
  wash(-3.69,5.97,z,1.62,1.29,3.42,.94,ivory)
 }
 for(let i=0;i<4;i++){
  const X=Math.cos(Math.PI*i/2),Z=Math.sin(Math.PI*i/2)
  for(const s of [-1,1]){
   wash(44.25+4.8*X+s*2*Z,1.25,23.8+4.8*Z+s*2*X,1.85,3.62,1.85,.91,ivory)
   wash(44.25+4*X+s*1.7*Z,6.24,23.8+4*Z+s*1.7*X,1.58,2.7,1.58,1.21,ivory)
  }
  wash(44.25+4*X,4.77,23.8+4*Z,2.43,1.54,2.43,.68,warm)
 }
 wash(44.25,9.35,23.8,1.52,3.44,1.52,.76,warm)
 return baked=data
}
module.exports={field,dims,origin,density,range,localFrame,available}
