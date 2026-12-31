// A small UV sheet reusing paintings already in the shrine scene.
// Nameboards are rendered locally so their Thai lettering stays sharp.
const sharp=require('sharp')
const art=require('../entrance/atlas.json')
async function create(){
 const tiles=[]
 // Character order is physical, from the left of the street elevation.
 function sign(text,x,y,w,h,thai=false){
  const glyphs=thai?[text]:Array.from(text)
  const face=thai?'Noto Serif Thai':'Noto Serif CJK TC'
  const pts='29,6 '+(w-29)+',6 '+(w-6)+',29 '+(w-6)+','+(h-29)+' '+(w-29)+','+(h-6)+' 29,'+(h-6)+' 6,'+(h-29)+' 6,29'
  const labels=glyphs.map((letter,i)=>{
   const u=w*(.5+(i-(glyphs.length-1)/2)*(x>=780?.41:.222))
   return [4,0].map(d=>'<text x="'+(u+d)+'" y="'+(.745*h+d)+'" text-anchor="middle" font-family="'+face+'" font-weight="bold" font-size="'+(h*(thai?.56:.72))+'" fill="'+(d?'#522915':'#ffe6a1')+'">'+letter+'</text>').join('')
  }).join('')
  tiles.push({left:x,top:y,input:Buffer.from('<svg width="'+w+'" height="'+h+'" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#d3a384"/><polygon points="'+pts+'" stroke="#63312a" stroke-width="7" fill="'+(x||thai?'#824631':'#975d51')+'"/><polygon points="'+pts+'" stroke="#f2c69a" stroke-width="2" fill="none"/>'+labels+'</svg>')})
 }
 sign('門德神聖',0,0,1536,184)
 const plaque='<svg width="1536" height="184" xmlns="http://www.w3.org/2000/svg"><rect width="1536" height="184" fill="#b72119"/><path d="M12 92 L142 6 H1394 L1524 92 1394 178 H142 Z" stroke="#ffcd65" stroke-width="9" fill="#a91d17"/><path d="M42 92 L152 18 H1384 L1494 92 1384 166 H152 Z" fill="none" stroke="#ffe39c" stroke-width="3"/><text x="768" y="131" font-family="Noto Serif Thai" font-weight="bold" font-size="115" fill="#ffe191" text-anchor="middle">ศาลเจ้าปู่ครูเย็น</text></svg>'
 tiles.push({left:0,top:192,input:Buffer.from(plaque)})
 sign('ศาลเจ้าพ่อ',320,1024,450,144,true)
 sign('安民',780,1024,360,144)
 sign('泰國',1150,1024,360,144)
 // UV samples of the actual two pairs of piers from the courtyard tour.
 const strips=await sharp('grounds/portal-posts.webp').greyscale().raw().toBuffer()
 // Map the dusk photograph to daylight terracotta and gold, suppressing
 // flash reflections. Preserve the visible strokes instead of filling gaps.
 const pixels=Buffer.alloc(300*500*3)
 for(const [col,w,h] of [[0,38,481],[1,40,497],[2,26,400],[3,24,358]]){
  for(let y=0;y<h;y++){
   const row=y*300+50*col
   const sample=[]
   for(let j=Math.max(-18,-y);j<=Math.min(18,h-y-1);j+=2)
    for(let x=3;x<w-3;x+=2)sample.push(strips[row+j*300+x])
   sample.sort((a,b)=>a-b)
   const mid=sample[Math.floor(sample.length*.565)]
   const range=Math.max(10,mid-sample[Math.floor(sample.length*.06)])
   for(let x=0;x<w;x++){
    const i=row+x
    const t=Math.min(1,Math.max(0,(mid-strips[i])/range))
    pixels[3*i]=178+74*t;pixels[3*i+1]=95+111*t;pixels[3*i+2]=71+58*t
   }
  }
 }
 tiles.push({left:0,top:1024,input:await sharp(pixels,{raw:{width:300,height:500,channels:3}}).png().toBuffer()})
 // Rebuild the curling foliage and diamond medallions at atlas resolution.
 const motif='<g id="vine" fill="none" stroke="#456879" stroke-width="3.7"><path d="M6 6Q72 52 43 84C24 110 2 76 18 65Q32 56 30 74 M52 42Q97 -4 103 19Q112 45 86 40Q76 35 84 29 M15 117Q35 99 48 130T52 175 M63 161Q116 79 92 67Q70 56 74 80Q81 91 88 78"/><path fill="#8fa999" d="M16 20Q43 20 45 48Q20 49 16 20 M100 97Q105 135 71 141Q75 107 100 97"/><circle cx="57" cy="93" r="12" fill="#bb685b"/><circle cx="57" cy="93" r="5" fill="#efd394"/></g>'
 const mirror='<g id="half"><use href="#vine"/><use href="#vine" transform="translate(224 0) scale(-1 1)"/></g>'
 const tile='<svg width="224" height="462" xmlns="http://www.w3.org/2000/svg"><rect width="224" height="462" stroke="#965b40" stroke-width="9" fill="#fff5dd"/><defs>'+motif+mirror+'</defs><use href="#half"/><use href="#half" transform="translate(0 462) scale(1 -1)"/><path d="M8 231L112 126 216 231 112 336Z" fill="#385671" stroke="#af7862" stroke-width="9"/><circle cx="112" cy="231" r="61" fill="#ffedd6" stroke="#e3ad69" stroke-width="7"/><path d="M77 201H147M69 219H155M67 235H157M75 251H147M91 269H135M112 181V218M90 219V235M135 219V235M91 251V268M126 236V273" fill="none" stroke="#735554" stroke-width="7"/></svg>'

 for(const [i,key] of ['blossom','birds','bamboo','plum','lotus','deer'].entries()){
  const [left,top,width,height]=art[key]
  const w=394,h=166
  const mask=Buffer.from('<svg width="394" height="166" xmlns="http://www.w3.org/2000/svg"><path d="M36 6 H358 Q419 83 358 160 H36 Q-25 83 36 6Z" fill="white" stroke="black" stroke-width="6"/></svg>')
  const picture=await sharp('dist/entrance-art-593.webp').extract({left,top,width,height}).resize(w,h,{fit:'fill'}).modulate({brightness:1.16}).composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
  tiles.push({left:320+i%3*404,top:1180+Math.floor(i/3)*176,input:await sharp(picture).flatten({background:'#9d6b55'}).png().toBuffer()})
 }
 const g=sharp('dist/dragonwall-392.png'),{width:w,height:h}=await g.metadata()
 tiles.push({left:0,top:384,input:await g.extract({left:Math.round(w*.15),top:Math.round(h*.48),width:Math.floor(w*.70),height:Math.floor(h*.399)}).resize(760,470,{fit:'fill'}).png().toBuffer()})
 // The free strip below the mural fits the medallion when rotated.
 tiles.push({left:0,top:866,input:await sharp(Buffer.from(tile)).resize(150,430,{fit:'fill'}).rotate(90).png().toBuffer()})
 for(const [i,key] of ['birds','deer','bamboo','lotus','horseHill','crane','rail','border'].entries()){
  const [left,top,width,height]=art[key]
  tiles.push({left:768+(i%2)*384,top:384+Math.floor(i/2)*158,input:await sharp('dist/entrance-art-593.webp').extract({left,top,width,height}).resize(380,154,{fit:'fill'}).png().toBuffer()})
 }
 await sharp({create:{width:1536,height:1536,channels:3,background:'#fffcf0'}}).composite(tiles).webp({quality:93}).toFile('dist/fence-art-605.webp')
}
create()
