// Pixel rectangles in the single additional 2K texture. The first column
// is on the viewer's LEFT when looking OUT from the courtyard (+X).
const tiles={
 sky:[1280,768,768,512],scroll:[1280,1280,768,256],
 peace:[0,1536,2048,280],lotus:[0,1816,2048,116],peony:[0,1932,2048,116]
}
for(let i=0;i<6;i++){
 tiles['court'+i]=[i%2*1024,(i>>1)*256,1024,256]
 tiles['bird'+i]=[i%2*640,768+(i>>1)*256,640,256]
}
function painter(batch){
 // BL, BR, TR, TL in local viewing order. Allow subsections of a tile
 // so the frieze follows the segmented curve of the turned-up eaves.
 return (key,points,a=0,b=1,top=0,bottom=1)=>{
  const [x,y,w,h]=tiles[key]
  const u=t=>(x+4+t*(w-8))/2048,v=t=>(y+4+t*(h-8))/2048
  batch.poly(0xffffff,points,[[u(a),v(bottom)],[u(b),v(bottom)],[u(b),v(top)],[u(a),v(top)]])
 }
}
module.exports={tiles,painter}
