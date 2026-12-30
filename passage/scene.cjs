// Local X points to the visitor's right when facing the opening from the passage.
// The outside faces of the side walls are at X 7.42 and 21.58.
const placement=s=>[14.5+7.08*s,0,19.5]
const turn=s=>s*Math.PI/2
const isPassage=key=>key.startsWith('passage-')
const which=key=>key.startsWith('passage-left')?-1:1
function visible(part,roof){
 if(part.endsWith('canopy'))return roof
 return true
}
module.exports={placement,turn,isPassage,which,visible}
