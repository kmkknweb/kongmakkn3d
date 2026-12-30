// Red brush lettering on woven lantern paper, drawn from the shrine-facing survey.
// Each glyph uses its own 100-unit square. Character order runs from right to left.
const sharp=require('sharp')
const strokes={
 天:'M16 10 Q37 14 70 6 Q91 10 82 21 L21 25 Q12 24 16 10 M6 35 Q34 39 85 30 Q101 36 91 46 L12 50 Q5 49 6 35 M40 19 L61 18 Q61 85 2 96 Q32 73 37 52 Z M54 43 Q74 69 99 68 L84 93 Q73 98 47 53 Z',
 地:'M1 30 L33 25 L35 40 L1 46 Z M10 12 Q25 11 25 18 L23 75 L10 80 Z M0 70 L34 58 L32 73 L4 91 Z M26 45 L83 17 Q96 14 95 28 L91 57 Q88 70 71 60 L70 53 L78 52 L80 36 L30 62 Z M36 17 L51 19 L49 74 Q49 82 80 77 L92 62 L98 81 Q99 96 53 95 Q34 95 35 78 Z M57 5 Q72 2 72 12 L69 72 L57 73 Z',
 父:'M32 3 Q49 9 39 21 Q27 34 4 36 Q19 21 22 8 Z M58 5 Q79 11 94 8 Q88 29 82 29 Q67 26 53 12 Z M58 30 Q67 25 72 38 Q58 87 3 95 Q30 77 44 58 Z M21 40 Q29 34 36 39 Q60 67 99 59 Q94 78 85 89 Q77 97 57 81 Q34 63 21 40',
 母:'M17 12 L74 6 Q88 5 86 20 L80 82 Q79 102 53 93 L47 83 L63 82 L69 24 L31 28 L23 78 L8 74 Z M2 45 L91 40 Q98 38 99 51 L4 56 Z M14 72 L88 66 L89 76 L12 85 Z M39 31 Q47 19 55 29 Q60 33 52 39 Q42 41 39 31 Z M38 58 Q44 49 52 54 Q60 61 51 65 Q42 66 38 58 Z',
 合:'M40 4 Q55 0 59 9 Q69 24 100 30 L86 45 Q69 42 49 20 Q30 42 0 49 Q25 27 40 4 M28 41 L69 39 L73 50 L30 53 Z M15 64 L75 58 Q87 54 85 66 L79 94 L61 96 L63 71 L34 73 L36 96 L18 96 Z M24 84 L75 80 L72 93 L22 96 Z',
 眾:'M8 10 L83 4 Q95 4 91 15 L86 41 L12 46 Z M25 20 L25 34 L33 33 L33 19 Z M44 19 L44 32 L52 31 L52 18 Z M64 17 L64 30 L72 29 L74 16 Z M23 44 L39 46 Q29 64 22 68 L1 75 Q15 61 23 44 M16 60 L29 57 L30 96 L15 95 Z M43 43 L57 41 Q57 69 54 93 Q49 101 40 95 L44 55 Q42 72 29 82 Z M66 43 Q76 43 76 51 L71 60 Q83 73 100 74 L85 94 Q65 85 57 56 Z',
 平:'M7 11 Q43 14 82 5 Q98 10 90 21 L13 28 Z M8 32 Q32 30 35 50 L19 55 Z M68 26 Q77 22 89 31 Q81 47 61 50 Z M2 58 L91 51 Q100 53 97 67 L4 76 Z M39 20 L58 19 L56 94 Q43 101 40 94 Z',
 安:'M34 4 Q58 0 61 17 L41 23 Z M8 24 L83 17 Q103 17 88 42 L74 42 L77 32 L23 36 L19 45 L3 44 Z M2 51 L91 44 L98 57 L7 65 Z M41 34 L56 38 L42 64 Q86 69 94 85 L80 98 Q62 83 19 74 Z M65 53 L81 54 Q62 95 3 97 Q50 82 65 53'
}
function glyph(ch,x,y,w,h){
 return '<path transform="translate('+x+' '+y+') scale('+w/100+' '+h/100+')" fill-rule="nonzero" d="'+strokes[ch]+'"/>'
}
module.exports=async function paper(){
 const parents=glyph('天',525,74,266,239)+glyph('地',235,74,267,239)+glyph('父',218,330,592,262)+glyph('母',210,607,610,301)
 const frame='<g fill="none" stroke="#cf2327"><rect x="134" y="92" width="756" height="840" rx="165" stroke-width="30"/><rect x="163" y="125" width="698" height="774" rx="137" stroke-width="9"/></g>'
 const peace=frame+glyph('合',370,159,290,326)+glyph('眾',361,494,305,359)+glyph('平',675,345,161,306)+glyph('安',189,345,158,306)
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="1024">'+
 '<defs><pattern id="silk" width="24" height="34" patternUnits="userSpaceOnUse">'+
 '<path d="M0 0L24 34M24 0L0 34" stroke="#81522e" stroke-opacity=".22" stroke-width="4"/>'+
 '<path d="M0 2L24 36M24 2L0 36" stroke="#fffce6" stroke-opacity=".42" stroke-width="3"/></pattern></defs>'+
 '<rect width="100%" height="100%" fill="#fff2da"/><rect width="100%" height="100%" fill="url(#silk)"/>'+
 '<g fill="#cd171d" stroke="#cd171d" stroke-width="1.5" stroke-linejoin="round">'+parents+'<g transform="translate(1024 0)">'+peace+'</g></g>'+
 '<rect width="100%" height="100%" fill="url(#silk)" opacity=".18"/></svg>'
 return sharp(Buffer.from(svg)).jpeg({quality:90,chromaSubsampling:'4:4:4'}).toBuffer()
}
