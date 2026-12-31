const placement=[-.7,0,39.72]
const shared=key=>['exterior','east-plan','khru-yen','east-store','street','site','court','west-cover','west-eave','rear-yard'].includes(key)
const beamParts=['frontBeam','rearBeam','cross0','cross1','cross2','cross3']
const layerFor=part=>part==='bouquet'?'roof':beamParts.includes(part)?'beams':part
function visible(key,part){
 if(key.startsWith('ceremony-beam-'))return key.slice(14)===part
 if(key==='ceremony-crest')return layerFor(part)==='roof'
 if(key==='ceremony-ceiling'&&part.startsWith('store'))return false
 if(key==='ceremony-ceiling')return !['base','store','back','posts','east','west'].includes(part)
 if(key==='ceremony-inside')return !['posts','frontBeam','store','storeWide','storeNarrow'].includes(part)
 if(key.startsWith('ceremony-wall-'))return part==='back'
 if(key.startsWith('ceremony-qilin'))return part===(key.startsWith('ceremony-qilin-right')?'east':'west')
 if(key==='ceremony-west')return part==='west'||part==='cross0'
 if(key==='ceremony-east')return part==='east'||part==='cross3'
 if(key==='ceremony-posts')return part==='posts'
 return true
}
module.exports={placement,shared,visible,layerFor}
