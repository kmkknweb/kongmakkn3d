// The boards are seen from the corridor. The top line reads right to left.
// Bake the gold bevels so the inscriptions do not depend on device fonts.
const sharp=require('sharp')
const {art}=require('./meeting.cjs')
const words=['應有之求','本聖無私恩惠萬民添福澤','頭公有道保佑合境得平安']
const field='#c6091c'
function face(word,vertical){
 const width=vertical?192:2048,height=vertical?2048:544
 const glyphs=Array.from(word,(ch,i)=>{
  const x=vertical?96:310+476*i,y=vertical?165+i*182:391
  return '<text x="'+x+'" y="'+y+'">'+ch+'</text>'
 }).join('')
 const stack=[[4,7,'#720d08',6],[2,4,'#b45c0c',5],[0,0,'#fff7be',4],[1,2,'url(#gold)',1]]
 const layers=stack.map(([x,y,c,w])=>'<g transform="translate('+x+' '+y+')" fill="'+c+'" stroke="'+c+'" stroke-width="'+w+'">'+glyphs+'</g>').join('')
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'">'+
 '<defs><linearGradient id="gold" x1="0" x2=".25" y2="1"><stop stop-color="#fff5ae"/><stop offset=".35" stop-color="#eeb241"/><stop offset=".56" stop-color="#fff7c8"/><stop offset="1" stop-color="#e89c26"/></linearGradient></defs>'+
 '<rect width="100%" height="100%" fill="'+field+'"/><g text-anchor="middle" font-family="Noto Serif CJK TC" font-weight="bold" font-size="'+(vertical?147:345)+'" stroke-linejoin="round">'+layers+'</g></svg>'
 return sharp(Buffer.from(svg)).rotate(vertical?90:0).png().toBuffer()
}
async function main(){
 const images=await Promise.all(words.map((w,i)=>face(w,i>0)))
 await sharp({create:{width:2048,height:960,channels:3,background:field}})
  .composite(images.map((input,i)=>({input,left:0,top:[0,552,752][i]})))
  .webp({quality:94,smartSubsample:true}).toFile('dist/'+art)
}
main()
