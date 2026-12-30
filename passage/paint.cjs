// Original drawings for the side entrances. The Chinese text is placed in
// *visual* order, as seen from each covered walk, without mirroring glyphs.
// Use glyphs.py with LXGW WenKai TC Regular (OFL), subset to these inscriptions.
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
function stamp(){
 let d=disk(96,96,96,'#0b5939')
 for(let r of [90,85,71,36])d+='<circle cx="96" cy="96" r="'+r+'" fill="none" stroke="#468058" stroke-width="4"/>'
 for(let a=0;a<360;a+=45)d+='<g transform="rotate('+a+' 96 96)">'+path('M96 61 C53 49 96 18 96 18 C104 32 138 48 96 61 M96 56V39','#6a9e74','#296544',4)+'</g>'
 return svg(192,192,d+disk(96,96,18,'#59825b')+disk(96,96,12,'#2a5e39'))
}
function apron(){
 let d=rect(0,0,384,144,'#165938')
 for(let k=0;k<2;k++){
  d+='<g transform="translate('+(k*384)+' 0) scale('+(k?-1:1)+' 1)">'
  for(let j=0;j<2;j++)d+=path('M0 '+(4+j*11)+' Q118 '+(112+j*7)+' 192 '+(119+j*10),'#689678','none',6)
  d+=path('M189 105 Q164 60 105 60 Q57 42 66 26 Q77 16 93 31 Q103 43 85 40 M129 64 Q81 5 145 17 C179 23 166 51 143 41 Q132 35 152 27 M159 79 Q195 39 166 10 M160 83 Q107 54 131 81 Q145 94 160 83','#5d916d','none',6)
  d+='</g>'
 }
 return svg(384,144,d+disk(192,78,21,'#679278')+disk(192,78,14,'#184a34'))
}
function guides(){
 let d=rect(0,0,420,84,ink)+rect(2,5,416,74,'#efc828')
 for(let i=0;i<2;i++)for(let x=-4;x<420;x+=30)d+=path('M'+x+' '+(5+i*61)+'l-12 13h16l12 -13Z',ink,ink)
 d+=disk(46,47,26,red)+disk(46,47,21,cream)+path('M30 48L37 35L57 45L63 53H32Z',ink,ink)+path('M28 29L64 64',red,'none',5)
 return svg(420,84,d+'<text x="236" y="52" font-family="Noto Sans Thai" text-anchor="middle" font-weight="bold" font-size="35" fill="#321e13">กรุณาถอดรองเท้า</text><text x="236" y="65" font-family="DejaVu Sans" text-anchor="middle" font-weight="bold" font-size="12">PLEASE TAKE OFF YOUR SHOES</text>')
}
async function paint(art){
 const glyphs=JSON.parse(require('fs').readFileSync(0,'utf8'))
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
 for(let [side,lines] of Object.entries(captions))for(let [i,line] of lines.entries()){
  const w=i?130:900,h=i?1430:390
  let d='<defs><linearGradient id="g" x1="0%" x2="28%" y1="0%" y2="100%"><stop stop-color="#cf7525"/><stop offset=".22" stop-color="#ffcf6a"/><stop offset=".38" stop-color="#ffe69b"/><stop offset=".52" stop-color="#cb7223"/><stop offset=".73" stop-color="#f3b94e"/><stop offset="1" stop-color="#ffdc79"/></linearGradient></defs>'+rect(0,0,w,h,i?'#637447':'#59643f')
  for(let [n,c] of [...line].entries()){
   const [p,l,b,r,t]=glyphs[c],x=i?w/2:115+n*223,y=i?65+n*130:195
   let k=Math.min((i?108:201)/(r-l),(i?108:223)/(t-b))
   for(let [offset,fill,sw] of [[30,'#57311e',44],[16,'#b85c1e',44],[0,'#6f3316',48],[-4,'#ffdc7f',24],[0,'url(#g)',5]]){
    d+='<g transform="translate('+x+' '+(y+k*offset)+') scale('+k+' '+(-k)+') translate('+(-(r+l)/2)+' '+(-(t+b)/2)+')">'+path(p,fill,fill,sw)+'</g>'
   }
  }
  await add(side+i,svg(w,h,d),w,h,14)
 }
 await add('fin',sidePanel(),480,262)
 await add('seal',stamp(),176,176)
 await add('drop',apron(),336,126)
 await add('shoes',guides(),420,84)
 await add('stone',svg(320,270,rect(0,0,320,270,'#cf9858')),320,270,46)
 await add('sill',svg(320,168,rect(0,0,320,168,'#bd7b6c')),320,168,68)
 await art(packs,extra,2112,84)
}
module.exports={paint,captions}
