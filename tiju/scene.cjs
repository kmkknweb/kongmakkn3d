// Site plan no. 06, 4 px per metre, facing the ceremony hall (+Z).
const placement=[-4.52,0,26.22]
function visible(key,part){
 if(key==='tiju-altar'||key==='tiju-figure')return ['altar','offerings','back','base'].includes(part)
 if(key==='tiju-inside')return !['posts','beams','ceiling','roof'].includes(part)
 if(key==='tiju-left'||key==='tiju-right')return part===key.slice(5)
 if(key==='tiju-crown')return part==='roof'
 if(key==='tiju-ceiling')return ['ceiling','beams','roof','lintel'].includes(part)
 return true
}
const layerFor=part=>part==='lintel'?'beams':part
module.exports={placement,visible,layerFor}
