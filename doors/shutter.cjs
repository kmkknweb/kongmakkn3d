// All three closed roller shutters share one profile. U runs across the wall,
// Y starts at finished floor and positive Z faces the outside of the opening.
const setback=.20,height=2
const annex={span:4.9143,x:29.08,floor:.55}
const extension=.44
const depth=u=>2.30+extension-1.44*u
const finishes={curtain:'aebcc1',channel:'596870',edge:'e4e8e6',joint:'737e83',seal:'374248'}
function shutter(span,box){
 const width=span-2*setback
 const pitch=.062
 box('joint',0,1,0,width,height,.036)
 for(let j=0;j<31;j++){
  const y=.078+j*pitch
  box('curtain',0,y,.018,width-.056,pitch-.006,.018)
  box('edge',0,y+.023,.027,width-.058,.006,.006)
  box('channel',0,y-.028,.026,width-.058,.005,.006)
 }
 for(const s of [-1,1]){
  box('channel',s*(width/2-.028),1,.023,.056,2,.095)
  box('curtain',s*(width/2-.033),1,.071,.034,2,.005)
  box('seal',s*(width/2-.055),1,.046,.007,2,.018)
  const u=s*width*.29
  for(const t of [-1,1])box('channel',u+t*.058,.188,.055,.016,.033,.052)
  box('channel',u,.188,.081,.132,.023,.018)
 }
 box('channel',0,.032,.032,width-.085,.049,.047)
 box('seal',0,.006,.026,width-.078,.012,.039)
 box('channel',0,1.984,.031,width,.032,.054)
 box('joint',0,2.122,.048,width+.046,.242,.207)
 box('curtain',0,2.126,.151,width+.047,.21,.009)
 box('edge',0,2.232,.154,width+.044,.009,.009)
}
module.exports={shutter,setback,height,annex,depth,extension,finishes}
