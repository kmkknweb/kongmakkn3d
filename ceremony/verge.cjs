// Survey profiles. Each station describes a pair of points on the actual
// painted edge, not a mirrored copy of the opposite gable. X,Y use 400x300.
const {layer,path,surface}=require('../pavilion/studio.cjs')
const right=[
 [0,198,80,191,230],[.11,228,76,207,212],[.25,255,92,237,202],
 [.36,256,106,254,194],[.46,271,118,264,181],[.53,287,124,263,169],
 [.64,308,131,279,164],[.82,343,141,326,178],[1.07,399,153,399,202]]
const left=[
 [0,198,80,191,230],[.11,167,74,176,212],[.25,139,90,147,202],
 [.36,137,105,130,194],[.46,124,115,123,181],[.53,110,121,124,171],
 [.64,91,126,105,164],[.82,58,135,65,175],[1.07,0,145,0,192]]
const near=[
 [0,188,80,182,220],[.11,199,75,189,201],[.25,214,85,202,190],
 [.36,215,99,211,182],[.46,224,108,217,168],[.53,233,112,217,155],
 [.64,251,115,228,148],[.82,274,119,251,154],[1.07,308,124,286,164]]
const far=[
 [0,188,80,182,220],[.11,174,85,176,203],[.25,161,99,165,198],
 [.36,160,112,156,191],[.46,155,124,151,182],[.53,149,131,150,174],
 [.64,139,142,143,171],[.82,128,151,132,178],[1.07,110,165,116,191]]
// The last metre of each side is photographed from below.
const wings=[
 [[1.07,110,165,116,191],[1.55,89,181,95,207],[2.12,70,194,72,223],[2.75,51,207,52,234],[3.52,39,215,38,241]],
 [[1.07,240,92,239,105],[1.55,264,95,264,110],[2.12,306,98,306,116],[2.75,349,102,349,120],[3.52,397,103,397,122]],
 [[1.07,299,114,308,148],[1.55,255,128,264,163],[2.12,204,145,208,179],[2.75,138,164,138,199],[3.52,74,178,71,210]],
 [[1.07,144,94,143,133],[1.55,185,107,184,147],[2.12,225,119,223,160],[2.75,280,139,280,175],[3.52,344,157,344,188]]
]
const frames={crownA:[0,70,400,165],crownB:[100,70,213,155],
 wing0:[32,158,90,90],wing1:[234,87,166,40],wing2:[63,99,266,121],wing3:[135,75,222,123]}
const levels=[[0,5.58,3.93],[.11,5.59,4.09],[.25,5.63,4.15],[.36,5.53,4.22],
 [.46,5.29,4.32],[.53,5.21,4.48],[.64,5.12,4.55],[.82,5.03,4.52],
 [1.07,4.93,4.43],[1.55,4.73,4.25],[2.12,4.53,4.06],[2.75,4.34,3.89],[3.52,4.25,3.79]]
function verge(s,mid){
 layer('roof')
 const X=s*7.55
 for(const t of [-1,1]){
  const wing=(s>0?2:0)+(t>0?1:0)
  const samples=s>0?(t>0?right:left):(t>0?near:far)
  const point=(q,v)=>{
   const j=Math.min(Math.floor(q),levels.length-2),f=q-j
   const [r,a,b]=levels[j].map((k,i)=>k+(levels[j+1][i]-k)*f)
   return [X,a+(b-a)*v,mid-s*t*r]
  }
  for(const [key,rows,start] of [[s>0?'crownA':'crownB',samples,0],['wing'+wing,wings[wing],8]]){
   const [x,y,w,h]=frames[key]
   surface((u,v)=>point(start+(rows.length-1)*u,v),key,(rows.length-1)*4,16,(u,v)=>{
    const q=u*(rows.length-1),j=Math.min(Math.floor(q),rows.length-2)
    const [,a,b,c,d]=rows[j].map((k,i)=>k+(rows[j+1][i]-k)*(q-j))
    return [(a+v*(c-a)-x)/w,(b+v*(d-b)-y)/h]
   },t>0)
  }
  for(const [v,c] of [[0,'0d6654'],[1,'153c71']]){
   surface((u,k)=>{const [x,y,z]=point(u*12,v);return [x-s*.214*k,y,z]},c,48,1)
   const line=levels.map((_,j)=>point(j,v))
   path(line,.018,c,7,2)
   path(line.map(([x,y,z])=>[x+s*.015,y+(v?1:-1)*.027,z]),.009,'f3ba48',6,2)
  }
  surface((u,v)=>{const [x,y,z]=point(12,v);return [x-s*.214*u,y,z]},'155280')
  // Raised stepped return on top of each painted wing.
  for(let i=0;i<4;i++){
   const [x,y,z]=point(11.46-i*.34,0)
   const w=.36
   surface((u,v)=>[x-s*.053,y+u*.034+v*(.045+i*.037),z+s*t*w*u],'aa3024')
   path([[x-s*.053,y+.045+i*.037,z],[x-s*.053,y+.08+i*.037,z+s*t*w]],.013,'edd59c',6,1)
  }
 }
}
module.exports={verge,frames}
