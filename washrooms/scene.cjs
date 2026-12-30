// Two independent entrances on the utility side, one aligned beyond the last women's stall.
const replaced=i=>i>=55&&i<=60
const focus=key=>key.startsWith('wc-')
const active=key=>key==='restrooms'||focus(key)
function visible(key,{part,detail}){
 if(key==='restrooms'&&detail==='lintels')return false
 if(!focus(key))return !detail.endsWith('-section')
 if(part!==key||detail.endsWith('-upper'))return false
 return detail!=='mirror'||key==='wc-accessible'
}
module.exports={replaced,focus,active,visible}
