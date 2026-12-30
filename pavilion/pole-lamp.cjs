const {layer,drum,orb,path,rim,surface,lathe}=require('./studio.cjs')
const {sin,cos,PI}=Math
// All dimensions are metres. Body is 150 mm across opposite corners.
// The octagonal shoulder and roof panes taper towards the pierced vent cap.
module.exports=function lamp([x,y,z],yaw){
 const brass='d79b48',light='ffe198',shadow='805021',amber='b97834'
 const axis=h=>[x,y+h,z]
 const theta=i=>yaw+PI/8+i*PI/4
 const P=(i,h,r)=>[x+sin(theta(i))*r,y+h,z+cos(theta(i))*r]
 const band=(a,b,r,R,c)=>{
  if(a<.14||a>=.20)return drum(axis((a+b)/2),R,r,b-a,c,[0,theta(0),0],8)
  // A hollow collar keeps sightlines clear through the sloping glass.
  const profile=[[a,r],[b,R],[b,.066],[a,.066],[a,r]]
  for(let i=0;i<8;i++)for(let j=0;j<4;j++)surface((u,v)=>{
   let [h,d]=profile[j+v],p=P(i,h,d),q=P(i+1,h,d)
   return p.map((val,k)=>val+u*(q[k]-val))
  },c)
 }
 const trim=(h,r,s,c)=>rim(axis(h),r,s,c,undefined,32)
 layer('lampBrass')
 band(0,.004,.067,.073,shadow)
 band(.004,.009,.073,.075,light)
 band(.009,.016,.075,.075,brass)
 band(.016,.019,.075,.071,light)
 band(.140,.143,.071,.075,light)
 band(.143,.151,.075,.075,brass)
 band(.151,.154,.075,.072,light)
 for(let i=0;i<8;i++){
  path([P(i,.016,.0705),P(i,.144,.0705)],.0042,brass,10,1)
  path([P(i,.019,.074),P(i,.141,.074)],.0008,light,6,1)
  path([P(i,.151,.071),P(i,.203,.040)],.0037,brass,10,1)
  path([P(i,.152,.074),P(i,.204,.042)],.0008,light,6,1)
  for(let h of [.013,.147])orb(P(i,h,.074),[.0016,.0016,.0016],light)
  // Brass ventilation posts and arched trim surround an open dark interior.
  path([P(i,.204,.039),P(i,.231,.039)],.0031,brass,8,1)
  path([P(i,.210,.039),P(i+.25,.222,.037),P(i+.5,.225,.036),P(i+.75,.222,.037),P(i+1,.210,.039)],.0017,light,6,2)
 }
 band(.201,.206,.044,.044,light)
 band(.206,.211,.041,.041,brass)
 band(.211,.228,.023,.024,'392713')
 band(.228,.231,.040,.045,light)
 band(.231,.235,.045,.045,brass)
 band(.235,.244,.045,.022,amber)
 band(.244,.247,.022,.020,light)
 // Swivelling bail and a perpendicular link captured by the jaw.
 drum(axis(.250),.007,.010,.009,brass)
 rim(axis(.272),.019,.003,light,[0,yaw+PI/2,0])
 rim(axis(.341),.057,.005,brass,[0,yaw,0])
 // Stepped reflector and threaded bulb socket.
 lathe(axis(0),[[.018,.039],[.021,.041],[.024,.041],[.027,.034],[.029,.034],[.033,.029],[.035,.020],[.041,.015],[.049,.014]],brass)
 for(const [h,r] of [[.022,.041],[.028,.034],[.034,.024],[.040,.016]])trim(h,r,.0015,light)
 drum(axis(.054),.012,.012,.016,shadow)
 for(let j=0;j<4;j++)trim(.048+.0036*j,.012,.0011,light)
 layer('lampBulb')
 lathe(axis(0),[[.059,0],[.059,.011],[.066,.012],[.075,.019],[.081,.022],[.088,.023],[.095,.022],[.101,.019],[.106,.014],[.109,.008],[.110,0]],'fff7dc',40)
 layer('lampGlass')
 for(let i=0;i<8;i++){
  for(let [a,b,r,R] of [[.018,.141,.069,.069],[.153,.202,.070,.040]]){
   surface((u,v)=>{
    const h=a+(b-a)*v,radius=r+(R-r)*v
    const p=P(i,h,radius),q=P(i+1,h,radius)
    return p.map((k,j)=>k+(q[j]-k)*u)
   },i%2?'cde8f0':'ebfaff')
  }
 }
 layer('mast')
}
