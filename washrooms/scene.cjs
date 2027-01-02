// Two independent entrances on the utility side, one aligned beyond the last women's stall.
const replaced=i=>i>=55&&i<=60
const focus=key=>key.startsWith('wc-')
const active=key=>key==='restrooms'||focus(key)
function visible(key,{part,detail}){
 if(key.endsWith('-aisle'))return part===key.slice(0,-6)&&!detail.endsWith('-section')
 if(detail.endsWith('-ceiling'))return false
 if(key==='restrooms'&&detail==='lintels')return false
 if(!focus(key))return !detail.endsWith('-section')
 // Front elevations expose the full-height dividers and closed WC leaves.
 if(key.endsWith('-doors'))return part===key.slice(0,-6)&&
  (/^(leaf|[mw]-(side|jamb|rail))/.test(detail)||['shower','squat','wc','spray','paper'].includes(detail))
 if(part!==key||detail.endsWith('-upper')||['window','fan'].includes(detail))return false
 return detail!=='mirror'||key==='wc-accessible'
}
module.exports={replaced,focus,active,visible}
