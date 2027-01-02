// Run from the project root. Original vector tracery based on the street views.
// Coordinates correspond to the 1536px UV space in gates.cjs.
const sharp=require('sharp')
const {khruArt}=require('./gates.cjs')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const pair=f=>[-1,1].map(f).join('')
const at=(x,y,scale,content)=>`<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`
const use=id=>'<use xlink:href="#'+id+'"/>'
const flourishes=(w,h,k)=>pair(s=>pair(t=>at(s<0?0:w,t<0?0:h,[-s*k*(w<800?.66:.85),-t*k].join(' '),use('curl'))))
function plaque(name,w,h,size){
 const border=w>800?`<path d="M159 105L290 6H1246L1391 105 1246 204H290Z" fill="url(#scarlet)" stroke="url(#leaf)" stroke-width="20"/>
 <path d="M165 105L295 15H1241L1371 105 1241 195H295Z" stroke="#32532e" stroke-width="6" fill="none"/>`:''
 return `<rect width="${w}" height="${h}" fill="url(#scarlet)"/>${border}
 ${flourishes(w,h,w>800?1.02:.92)}
 <g font-family="Noto Serif Thai" text-anchor="middle" font-size="${size}">
 ${[5,0].map(i=>`<text x="${w/2+i}" y="${h*.69+i}" fill="${i?'#671c0b':'url(#leaf)'}" stroke="${i?'#832805':'#f9bf56'}" stroke-width="2">${name}</text>`).join('')}
 </g>`
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="3072" height="3072" viewBox="0 0 1536 1536">
<defs>
<linearGradient id="leaf" x2=".32" y2="1">
<stop stop-color="#a85910"/><stop offset=".21" stop-color="#ffe07a"/><stop offset=".38" stop-color="#fff4b3"/><stop offset=".51" stop-color="#ecad39"/><stop offset=".74" stop-color="#ffda73"/><stop offset="1" stop-color="#ad5e15"/></linearGradient>
<linearGradient id="scarlet" x2="0" y2="1"><stop stop-color="#95120b"/><stop offset=".42" stop-color="#dc271b"/><stop offset="1" stop-color="#b5100b"/></linearGradient>
<g id="curl" stroke="#9a4817" stroke-width="2" fill="url(#leaf)">
<path d="M0 0H204C177 4 166 38 137 35Q144 33 145 21Q131 39 106 33Q109 71 70 72Q86 52 65 39C32 19 21 64 46 60Q62 56 47 48C76 46 62 88 32 73C8 64 21 31 32 23C6 36 15 76 2 92Z"/>
<path d="M12 9H103C112 31 81 40 67 24Q96 25 86 13Q62 5 40 19L47 11Q28 12 19 24Z"/>
<path d="M100 46Q153 36 175 62T217 91Q177 99 147 76Q152 86 164 91Q133 96 119 73C111 61 94 79 114 84C84 94 80 65 100 46"/>
</g>
<g id="bud" fill="url(#leaf)" stroke="#a65a12" stroke-width="1.6">
<path d="M0 -42Q-3 -28 -15 -14Q-30 5 0 26Q30 5 15 -14Q3 -28 0 -42Z"/>
<path d="M0 -19Q-18 3 0 14Q18 3 0 -19Z" fill="#f3a635"/>
<circle r="5" fill="#fff4bf"/>
</g>
<g id="vine" fill="url(#leaf)" stroke="#954417" stroke-width="1.6">
${pair(s=>at(0,0,s+' 1',`<path d="M0 71Q-11 43 -44 27Q-72 14 -62 -25Q-57 -10 -48 -7Q-56 -23 -44 -52Q-39 -21 -21 -8Q-2 4 -4 18Q-25 3 -32 16Q-16 12 -16 27Q-22 37 -37 26Q-23 43 -9 36L-4 32Z"/>
<path d="M0 73Q-32 40 -55 23L-66 2Q-63 30 -40 46L0 85Z"/>
<path d="M-37 -57Q-21 -31 -11 -38Q2 -47 -18 -52Q-12 -40 -23 -48Q-29 -52 -22 -73Q-35 -65 -37 -57Z"/>`))}
${at(0,1,.86,use('bud'))}
</g>
</defs>
<rect width="1536" height="1536" fill="#c41f16"/>
${plaque('ศาลเจ้าปู่ครูเย็น',1536,210,109)}
${at(0,224,1,plaque('บ้านโนนทัน',760,190,86))}
${at(778,224,1,`<rect width="756" height="186" fill="#db3822"/>${repeat(4,i=>at(94+189*i,93,.77,pair(s=>at(0,0,s+' 1',pair(t=>at(0,0,'0.5 '+t*.92,use('curl')))))+at(0,6,.85,use('bud'))))}`)}
${at(0,430,1,`<rect width="240" height="1200" fill="url(#scarlet)"/>${pair(s=>at(s<0?0:200,0,1,`<rect width="40" height="1170" fill="url(#leaf)"/>${repeat(24,j=>at(20,j*48+21,.74,use('bud')))}`))}
${repeat(8,i=>at(120,76+i*145,1.22,use('vine')))}`)}
${at(280,440,1,`<rect width="1232" height="636" fill="url(#scarlet)"/>
${pair(s=>at(616,0,s+' 1',`<path d="M0 46L575 614H482L0 156" fill="url(#leaf)" stroke="#922d11" stroke-width="9"/>
${repeat(10,i=>at(32+i*51,134+i*51,.87,use('bud')))}
${at(0,610,'1.67 -1.67',use('curl'))}
<path d="M4 473C91 290 271 409 213 504C179 563 95 546 107 485C117 440 197 481 145 498C176 529 210 470 163 452C112 424 65 485 63 543L11 573Z" fill="url(#leaf)" stroke="#a45517" stroke-width="5"/>`))}
${at(616,380,2.35,use('bud'))}
${repeat(15,i=>at(98+i*74,592,1.08,use('bud')))}`)}
${at(272,1100,1,repeat(8,i=>at(76+i*154,95,1,use('vine'))))}
</svg>`
sharp(Buffer.from(svg)).resize(1536).webp({quality:94}).toFile('dist/'+khruArt)
