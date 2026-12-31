// Bake the UV material from measured bands and projective survey samples.
// PICTURES is the private "ลายพื้นหน้าศาล" directory (December 31).
const sharp=require('sharp'),path=require('node:path')
const {rounds,axis,cross,datum,tex,W,H,ppm}=require('./court.cjs')
const {abs,hypot,round,floor,cos,sin,sqrt,min,max}=Math
const front=cross-datum,ochre='#b36c48',brick='#a94f48',cream='#efe0cc',tile='#e3d6c4',field='#d8b88b'
function bands(){
 const shapes=[]
 const add=s=>shapes.push(s)
 function rect(x,y,w,h,c){add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>')}
 function strip(x,y,w,h,style,vertical=false,mirror=false){
  const narrow=style==='rail',red=style==='border',colour=red?brick:ochre
  const n=round(w/(narrow?2.35*h:h)),pitch=w/n
  add(`<g transform="translate(${x} ${y}) rotate(${vertical?90:0}) scale(1 ${mirror?-1:1})">`)
  rect(0,-h/2,w,h,red?'#dcae91':cream)
  if(narrow){
   for(const s of [-1,1])rect(0,s*h*.441-h*.055,w,h*.11,colour)
  }
  for(let j=0;j<n;j++){
   const tr='translate('+j*pitch+' '+(-h/2)+') scale('+pitch/(narrow?20:12)+' '+h/(narrow?8:12)+')'
   const d=narrow?'M0 2H6V6H16V3.9H9 M20 2H14V4 M0 6H3V2H0':'M0 .48H9V4H7V2.18H2.2V8.1H4.1V6H7.95V8H6V11.52H0 M12 11.52H8V10H10V4H12 M12 .48H11V6H12 M0 11.52V4H2.2 M6 2.18V6 M6 8H2.2'
   add(`<path d="${d}" transform="${tr}" fill="none" stroke="${colour}" stroke-width="${narrow?.93:1.04}" stroke-linecap="square"/>`)
  }
  add('</g>')
 }
 rect(0,0,29,24,tile)
 // Fine slab joints stop at the inlaid bands.
 for(let x=1;x<29;x++)rect(x-.0035,0,.007,24,'#b4a898')
 for(let z=1;z<24;z++)rect(0,z-.0035,29,.007,'#b4a898')
 const a=1.625,b=2.16
 for(const s of [-1,1]){
  strip(.02,s<0?.268:23.732,28.96,.536,'border')
  strip(s<0?.268:28.732,0,24,.536,'border',true)
 }
 // Circular field and its two cross axes. Red bands turn into arcs in each quadrant.
 for(const [r,c] of [[5.57,brick],[5.52,'#dfa78b'],[5.09,brick],[5.045,field]])
  add(`<circle cx="${axis}" cy="${front}" r="${r}" fill="${c}"/>`)
 for(let i=0;i<64;i++)
  add(`<path transform="translate(${axis} ${front}) rotate(${i*360/64})" d="M-.27 -5.48H.16V-5.22H-.065V-5.35H.05 M.265 -5.48V-5.12H-.27" stroke="${brick}" stroke-width=".046" fill="none"/>`)
 rect(0,front-a,29,a*2,cream)
 rect(axis-a,0,a*2,24,cream)
 const reach=sqrt(5.34**2-((a+b)/2)**2)
 for(const s of [-1,1]){
  for(const [from,to] of [[.02,axis-reach],[axis+reach,28.98]])
   strip(from,front+s*(a+b)/2,to-from,b-a,'border',false,s>0)
  const x=axis+s*(a+b)/2
  strip(x,0,front-reach,b-a,'border',true,s<0)
  strip(x,front+reach,24-front-reach,b-a,'border',true,s<0)
  strip(0,front+s*.967,29,.31,'rail',false,s<0)
  strip(axis+s*.967,0,24,.31,'rail',true,s>0)
 }
 strip(0,front,29,.58,'main')
 strip(axis,0,24,.58,'main',true)
 // Return the border around the stair landing and along the raised pavilion.
 for(const s of [-1,1]){
  const x=axis+s*2.98
  strip(x,.48,1.91,.44,'border',true)
  strip(s<0?x-.22:axis+a,2.17,3.2-a,.44,'border')
  strip(s<0?axis-3.2:axis+a,20.87,3.2-a,.44,'border')
 }
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 29 ${H/ppm}">${shapes.join('')}</svg>`)
}
async function survey(stamp,w,h){
 const im=await sharp(path.join(process.env.PICTURES,'IMG20261231'+stamp+'.jpg')).rotate().resize(w*3,h*3,{fit:'fill'}).removeAlpha().raw().toBuffer()
 return (dest,j,x,y)=>{
  const k=3*(round(y*3)*3*w+round(x*3))
  for(let channel=0;channel<3;channel++)dest[j+channel]=im[k+channel]
 }
}
async function bake(){
 const data=await sharp(bands()).removeAlpha().raw().toBuffer()
 function disc(sample,cx,cy,rx,ry,skew,persp,angle=0,tilt=0){
  return (j,u,v)=>{
   const a=u*cos(angle)-v*sin(angle),b=v*cos(angle)+u*sin(angle)
   const x=a*sqrt(1-persp*persp)/(1-persp*b),y=(b-persp)/(1-persp*b)
   sample(data,j,cx+rx*x+skew*y,cy+ry*y+tilt*x)
  }
 }
 const motifs={
  centre:disc(await survey('121919',760,570),420,285,341,154,35,.39,-Math.PI/2,3),
  birds:disc(await survey('121911',760,570),355,301,357,162,15,.443,0,3),
  seal:disc(await survey('121852',760,570),417,292,373,172,22,.414,1.98,8)
 }
 const wing=await survey('121922',600,800)
 const stair=await survey('122005',600,800)
 for(const circle of rounds){
  const r=circle.r*ppm,midX=circle.x*ppm,midY=(circle.z-datum)*ppm
  for(let y=floor(midY-r);y<=midY+r;y++)for(let x=floor(midX-r);x<=midX+r;x++){
   const u=(x-midX)/r,v=(y-midY)/r
   if(u*u+v*v>1)continue
   const j=(y*W+x)*3
   // The red seal reaches the edge of the photograph. Continue the shared
   // meander from the full bird medallion instead of sampling outside it.
   if(circle.design==='seal'&&hypot(u,v)>.854){
    if(hypot(u,v)>.887)motifs.birds(j,u,v)
    else data.set([176,81,76],j)
   }else motifs[circle.design](j,u,v)
  }
 }
 for(const sx of [-1,1])for(const sy of [-1,1]){
  for(let a=0;a<ppm*2.21;a++)for(let b=0;b<ppm*2.21;b++){
   const u=a/(ppm*2.21),v=b/(ppm*2.21)
   const x=round((axis+sx*1.82)*ppm)+sx*a,y=round((front+sy*1.82)*ppm)+sy*b
   if(u+v>1.13||hypot(1.82+a/ppm,1.82+b/ppm)<2.58)continue
   const den=1+.27*u-.29*v
   const px=(482+(111*1.27-482)*u+(121*.71-482)*v)/den
   const py=(316+(228*1.27-316)*u+(630*.71-316)*v)/den
   const j=(y*W+x)*3
   const old=[data[j],data[j+1],data[j+2]]
   wing(data,j,px,py)
   if(data[j]>151&&data[j]-data[j+2]>28&&data[j+1]>125||data[j]>175&&data[j+1]>172)
    for(let i=0;i<3;i++)data[j+i]=old[i]
  }
 }
 // Horizontal panels of the main steps, with a continuous jade key on both sides.
 for(const [top,h,l0,r0,t0,l1,r1,t1] of [[3340,300,145,400,217,96,437,307],[3660,150,58,472,484,39,498,557],[3820,58,90,443,314,98,446,329]]){
  for(let y=-3;y<h+4;y++)for(let x=0;x<608;x++){
   const u=max(0,min(1,(x-4)/600)),v=max(0,min(1,y/h))
   const j=((top+y)*W+x)*3
   stair(data,j,(l0+(r0-l0)*u)*(1-v)+(l1+(r1-l1)*u)*v,t0+(t1-t0)*v)
   if(u<.087||u>.913){
    const d=min(u,1-u)/.087,t=(v*h/74)%1
    const stripe=d<.11||d>.89||(d>.27&&d<.41&&t<.78)||(d>.59&&d<.73&&t>.22)||(t<.12&&d<.72)||(t>.72&&t<.84&&d>.28&&d<.69)
    data.set(stripe?[108,143,124]:[236,228,203],j)
   }
  }
 }
 // The outer step panels have a rose aggregate and a jade nosing.
 for(let y=3336;y<3605;y++)for(let x=636;x<1815;x++){
  const j=(y*W+x)*3
  stair(data,j,503+abs((x%188)-94)*.92,403+abs((y%82)-41))
  if(y>3510&&y<3523)data.set([109,133,117],j)
  else if(y>3523)for(let i=0;i<3;i++)data[j+i]*=.8
 }
 // Fine aggregate. Restrict variance so mobile WebP remains small.
 let seed=831
 for(let j=0;j<data.length;j+=3){
  seed=(1664525*seed+1013904223)>>>0
  const n=seed/4294967296,f=n<.002?-24:n>.997?12:(n-.5)*5
  for(let k=j;k<j+3;k++)data[k]=max(0,min(255,data[k]+f))
 }
 const atlas=sharp(data,{raw:{width:W,height:H,channels:3}})
 await atlas.clone().webp({quality:80,effort:5}).toFile('dist/'+tex)
 await atlas.resize(2048).webp({quality:81}).toFile('dist/court-lite-592.webp')
}
bake()
