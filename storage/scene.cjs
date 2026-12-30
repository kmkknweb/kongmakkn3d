const room=key=>key==='store1'?'S1':key==='store2'?'S2':''
const active=key=>key==='stores'||!!room(key)
function visible({part,detail},id,selected){
 if(detail.startsWith('door-'))return false
 if(selected)return part===selected&&!detail.startsWith('plan-')
 if(!id)return !detail.startsWith('shell-')
 return part.startsWith(id)
}
function camera(key,mode,selected,cam){
 if(selected){
  const {x,z,yaw}=selected
  return [18*Math.sin(yaw),1.22,18*Math.cos(yaw),z,1.39,2.28,2.02,x]
 }
 if(mode==='angle'&&room(key))return [8,35,24,3.98,1.36,key==='store1'?8.32:9.05,9.09,cam[7]]
 return cam
}
module.exports={room,active,visible,camera}
