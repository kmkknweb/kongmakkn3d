// Door panels in the 30 Dec survey. The inscriptions are in
// *visual* order, as seen from each covered walk, without mirroring glyphs.
// Only the final cropped character is supplied by LXGW WenKai TC Regular.
const sharp=require('sharp')
const captions={
 L:['安民靖境','民叨聖澤安世世共榮此鄉','境賴神功靖家家各樂其業'],
 R:['順雨調風','雨順水足五穀充廩慶豐登','風調氣清百種萌芽欣競發']
}
const inks=['#f7eece','#ad1924','#007655','#164792','#ffba0e','#3e2530']
const [cream,red,green,blue,gold,ink]=inks
const svg=(w,h,lines)=>Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+lines+'</svg>')
const path=(d,c,f='none',w=2)=>'<path fill="'+f+'" d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const disk=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
function sidePanel(){
 let d=rect(0,0,480,262,green)
 const curl='M-4 52 C107 42 88 239 506 190'
 for(const [i,c] of [cream,red,cream,blue,cream,ink,gold,red,ink].entries())d+=path(curl,c,'none',146-16*i)
 d+=path('M-3 -4H487V175 C185 202 123 44 92 -4Z',ink,red,6)
 d+=path('M-4 -3H475V124L298 141 Q129 128 116 -8',cream,'none',13)
 d+=path('M27 0C145 0 115 182 461 158',ink,'none',6)
 for(let i=0;i<15;i++){
  const x=34+i*29,y=99+114*(1-(1-i/16)**2.6)
  d+='<g transform="translate('+x+' '+y+') rotate('+(47*Math.pow(1-i/16,2)-15)+')">'+path('M0 0 Q2 26 -16 31 C-34 35 -24 54 -7 44 Q5 38 0 0',cream,red,4)+'</g>'
 }
 for(let i=0;i<7;i++)d+='<g transform="translate('+(158+40*i)+' '+(60+62*Math.sin(i*.27))+')">'+path('M-23 2 C-9 -28 18 -15 13 1 S-4 3 1 -4',ink,'none',4)+'</g>'
 return svg(480,262,d)
}
function guides(){
 let d=rect(0,0,420,84,ink)+rect(2,5,416,74,'#efc828')
 for(let i=0;i<2;i++)for(let x=-4;x<420;x+=30)d+=path('M'+x+' '+(5+i*61)+'l-12 13h16l12 -13Z',ink,ink)
 d+=disk(46,47,26,red)+disk(46,47,21,cream)+path('M30 48L37 35L57 45L63 53H32Z',ink,ink)+path('M28 29L64 64',red,'none',5)
 return svg(420,84,d+'<text x="236" y="52" font-family="Noto Sans Thai" text-anchor="middle" font-weight="bold" font-size="35" fill="#321e13">กรุณาถอดรองเท้า</text><text x="236" y="65" font-family="DejaVu Sans" text-anchor="middle" font-weight="bold" font-size="12">PLEASE TAKE OFF YOUR SHOES</text>')
}
async function paint(art){
 // With an unchanged panel layout, reuse the original embedded photo sheet.
 let sheet
 if(process.env.REUSE_PASSAGE){
  const b=require('fs').readFileSync(process.env.REUSE_PASSAGE)
  const n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n))
  const {byteOffset,byteLength}=g.bufferViews[g.images[0].bufferView]
  sheet=b.subarray(n+28+byteOffset,n+28+byteOffset+byteLength)
 }
 const packs=[],extra={}
 async function add(name,source,w,h,noise=0){
  let {data}=await sharp(source).resize(w,h).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true})
  let state=271
  if(noise)for(let i=0;i<data.length;i+=3){
   state=(Math.imul(1664525,state)+1013904223)>>>0
   let dl=noise*((state>>>8)/16777216-.5)
   for(let j=0;j<3;j++)data[i+j]=Math.max(0,Math.min(255,Math.round(data[i+j]+dl)))
  }
  extra[name]=await sharp(data,{raw:{width:w,height:h,channels:3}}).png().toBuffer()
  packs.push([name,null,w,h])
 }
 // Four measured corners per panel. The photos are oriented like the walk,
 // so no glyph is flipped when rotating the model onto its opposite wall.
 const photo=(n,w,h,quad)=>['IMG20261230'+n,w,h,quad]
 const sample=(name,...args)=>packs.push([name,...photo(...args)])
 sample('L0','123101',820,366,[62,13.9,243,0,242,44,59,58])
 sample('L1','123101',140,1300,[19.6,81.5,43.2,80.4,31.2,285,6.9,281])
 sample('L2','123101',150,1180,[248,69,287,67,282,293,242,295])
 sample('R0','123212',820,366,[97.9,5.2,264.4,28.1,269,67.3,100,52.4])
 sample('R1','123212',140,1300,[60.2,73.1,94.2,74.5,111.3,291.2,76.7,295])
 sample('R2','123212',140,1300,[282,87.5,303,88.8,321,259,299,262])
 sample('seal','123217',160,160,[111,11.5,144,16.1,143,29.5,110,24.3])
 sample('drop','123217',270,172,[134,25,198,32.5,198,51.1,134,43.6])
 // The bottom of 業 is below the photograph. Match the neighbouring field.
 if(sheet)packs.push(['end',null,150,124])
 else{
  const glyphs=JSON.parse(require('fs').readFileSync(0,'utf8'))
  const w=150,h=124,c='業'
  let d='<defs><linearGradient id="g" x1="0%" x2="28%" y1="0%" y2="100%"><stop stop-color="#a35d22"/><stop offset=".22" stop-color="#df9a45"/><stop offset=".38" stop-color="#e9b76a"/><stop offset=".52" stop-color="#9e501e"/><stop offset=".73" stop-color="#f3b94e"/><stop offset="1" stop-color="#ac5f29"/></linearGradient></defs>'+rect(0,0,w,h,'#707349')
  {
   const [p,l,b,r,t]=glyphs[c],x=w/2,y=h/2
   let k=Math.min((110)/(r-l),(102)/(t-b))
   for(let [offset,fill,sw] of [[30,'#57311e',44],[16,'#b85c1e',44],[0,'#6f3316',48],[-4,'#c68346',24],[0,'url(#g)',5]]){
    d+='<g transform="translate('+x+' '+(y+k*offset)+') scale('+k+' '+(-k)+') translate('+(-(r+l)/2)+' '+(-(t+b)/2)+')">'+path(p,fill,fill,sw)+'</g>'
   }
  }
  await add('end',svg(w,h,d),w,h,23)
 }
 await add('fin',sidePanel(),480,262)
 await add('shoes',guides(),420,84)
 await add('stone',svg(320,270,rect(0,0,320,270,'#cf9858')),320,270,46)
 await add('sill',svg(320,168,rect(0,0,320,168,'#bd7b6c')),320,168,68)
 await art(packs,extra,2304,91,sheet)
}
module.exports={paint,captions}
