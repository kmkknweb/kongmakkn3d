const placement=[-.7,0,39.72]
const shared=key=>['exterior','street','site','court','west-cover','west-eave','rear-yard'].includes(key)
function visible(key,part){
 if(key==='ceremony-ceiling')return !['base','store','back','posts','east','west'].includes(part)
 if(key==='ceremony-inside')return !['posts','store'].includes(part)
 if(key.startsWith('ceremony-wall-'))return part==='back'
 if(key.startsWith('ceremony-qilin'))return part===(key.startsWith('ceremony-qilin-right')?'east':'west')
 if(key==='ceremony-west')return part==='west'
 if(key==='ceremony-east')return part==='east'
 if(key==='ceremony-posts')return part==='posts'
 return true
}
module.exports={placement,shared,visible}
