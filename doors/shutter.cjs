// Metres. Local +Z faces out of the opening, Y starts at the room floor.
const setback=.20,height=2
const annex={span:4.9143,x:29.08,floor:.55}
const extension=.44
const depth=u=>2.30+extension-1.44*u
const finishes={curtain:'aebcc1',channel:'596870',edge:'e4e8e6',joint:'737e83',seal:'374248',strip:'15514d',grip:'ffdf92',wall:'dfbf98'}
const rollers=[
 ['annex','หลังอาคาร',1],
 ['storeWide','หลังศาลา · ฝั่งกว้าง',1],
 ['storeNarrow','หลังศาลา · ฝั่งแคบ',1]
]
const rollerView={'door-annex':'annex','ceremony-store-wide':'storeWide','ceremony-store-narrow':'storeNarrow'}
// A single box sink still builds the closed door for static exports.
function shutter(span,box,leaf=box,hood=box){
 const width=span-2*setback
 const pitch=.062
 leaf('joint',0,1,0,width-.08,height,.036)
 for(let j=0;j<31;j++){
  const y=.078+j*pitch
  leaf('curtain',0,y,.018,width-.056,pitch-.006,.018)
  leaf('edge',0,y+.023,.027,width-.058,.006,.006)
  leaf('channel',0,y-.028,.026,width-.058,.005,.006)
 }
 for(const s of [-1,1]){
  box('channel',s*(width/2-.028),1,.023,.056,2,.095)
  box('curtain',s*(width/2-.033),1,.071,.034,2,.005)
  box('seal',s*(width/2-.055),1,.046,.007,2,.018)
  const u=s*width*.29
  for(const t of [-1,1])leaf('channel',u+t*.058,.188,.055,.016,.033,.052)
  leaf('channel',u,.188,.081,.132,.023,.018)
 }
 leaf('channel',0,.032,.032,width-.085,.049,.047)
 leaf('seal',0,.006,.026,width-.078,.012,.039)
 hood('channel',0,1.984,.031,width,.032,.054)
 hood('joint',0,2.122,.048,width+.046,.242,.207)
 hood('curtain',0,2.126,.151,width+.047,.21,.009)
 hood('edge',0,2.232,.154,width+.044,.009,.009)
 // The full hood responds on either face, including from inside the store.
 for(const z of [.162,-.218]){
  hood('strip',0,2.077,z,width-.045,.135,.014)
  for(const y of [2.06,2.094])hood('grip',0,y,z+Math.sign(z)*.009,Math.min(.46,width*.39),.013,.006)
 }
}
// Keep the pitch of the slats unchanged as they disappear into the hood.
// Read original coordinates on every pose so a rapid reversal never drifts.
function lift(leaf,t){
 const dy=height*Math.abs(t)
 leaf.position.y=dy
 leaf.visible=dy<height
 for(const mesh of leaf.children){
  const p=mesh.geometry.attributes.position
  const rest=mesh.userData.restY
  for(let i=0;i<p.count;i++)p.setY(i,Math.min(rest[i],height-dy))
  p.needsUpdate=true
 }
}
module.exports={shutter,setback,height,annex,depth,extension,finishes,rollers,rollerView,lift}
