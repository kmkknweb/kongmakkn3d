// Local +Z faces the courtyard. Cross walls sit under the four stepped ridges.
const {layer,box,orb,drum,lathe,rim,surface,path,save}=require('../pavilion/studio.cjs')
const {dragonHead,lotus,cloud,mouth}=require('../pavilion/build.cjs')
const {PI,cos,sin,sqrt,abs}=Math,D=2*PI,S=[-1,1],X=[-7.26,-2.79,2.79,7.26],mid=-3
const red='b4261b',gold='efac3c',light='ffda75',blue='12486d',green='087054',cream='f5d8a6',ink='362827'
const span=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i))
function face(x,y,z,w,h,key,dir=1){
 surface((u,v)=>[x+dir*w*(u-.5),y+(.5-v)*h,z],key,1,1,undefined,dir>0)
}
function side(x,y,z,w,h,key,s=1){
 surface((u,v)=>[x,y+(.5-v)*h,z-s*w*(u-.5)],key,1,1,undefined,s>0)
}
function platform(){
 layer('base')
 box([0,.07,-2.92],[15,.14,6.85],'ad6d5c')
 box([0,.155,-2.92],[15,.03,6.85],'dec2aa')
 box([0,.04,.60],[15,.08,.20],'cb947d')
 for(let z of [-5.64,.26])box([0,.171,z],[14.78,.005,.093],'975b4e')
 for(let x of [-6.92,6.92])box([x,.171,-2.69],[.095,.005,5.9],'975b4e')
 // Opaque storage volume follows the skew property line. No private interiors.
 layer('store')
 const p=(u,v)=>[(u-.5)*14.96,0,-6.32-v*(2.3-1.44*u)]
 surface((u,v)=>[p(u,v)[0],3.33-.36*v,p(u,v)[2]],'847971')
 surface((u,v)=>[p(u,1)[0],2.97*v,p(u,1)[2]],'d6b689',1,1,undefined,true)
 for(const s of S){
  const u=(s+1)/2
  surface((t,v)=>[s*7.48,(3.33-.36*t)*v,p(u,t)[2]],'dfbf98')
 }
 for(let j=0;j<=74;j++)path([p(j/74,0),p(j/74,1)].map(([x,y,z],i)=>[x,3.342-.36*i,z]),.018,'b6b1a5',5,1)
}
function rear(){
 layer('back')
 box([0,1.97,-6.23],[14.97,3.77,.24],cream)
 for(let i=0;i<3;i++){
  let a=X[i]+.205,b=X[i+1]-.205,w=b-a,x=(a+b)/2
  box([x,1.88,-6.096],[w,.01+2.88,.035],red)
  for(const t of S){
   for(let j=0;j<4;j++)face(a+w*(j+.5)/4,1.88+t*1.375,-6.074,w/4,.13,'meander')
   for(let j=0;j<5;j++)
    surface((u,v)=>[x+t*(w/2-.13+.13*u),.45+(j+v)*.57,-6.072],'meander',1,1,(u,v)=>[v,u])
  }
  a+=.107;b-=.107;w=b-a
  const strip=(l,r,id)=>face(a+(l+r)*w/2,1.88,-6.069,(r-l)*w+.002,2.64,id)
  if(i===0){strip(0,.146,'pine');strip(.146,1,'fortune')}
  if(i===1){strip(0,.395,'pilgrimL');strip(.395,.704,'pilgrimM');strip(.704,1,'pilgrimR')}
  if(i===2){
   // The lower-right corner was hidden behind a mobile barrier.
   surface((u,v)=>[a+w*u,3.2-v*2.64,-6.069],'river',1,1,(u,v)=>[u,v*.996],true)
   surface((u,v)=>[b-w*.351*(1-u),.555+(.532+.139*u-.053*sin(u*PI))*(1-v),-6.063],'shore',2,2,(u,v)=>[1-u,v],true)

  }
 }
 X.forEach((x,i)=>{
  if(i===0||i===3)x*=.978
  let z=-5.91
  lathe([x,0,z],[[.16,0],[.16,.253],[.21,.253],[.26,.208],[.317,.24],[.395,.18],[3.35,.172],[3.35,0]],'9b5b4d')
  drum([x,1.82,z],.181,.184,2.86,'daac6a')
  surface((u,v)=>[x+.187*sin((u-.5)*1.42),3.126-2.606*v,z+.187*cos((u-.5)*1.42)],'post'+i,16,1,undefined,true)
  for(let j=0;j<3;j++)drum([x,3.165+.041*j,z],.19+j*.014,.19+j*.014,.041,[blue,gold,green][j])
  lotus(x,3.34,z,.264)
 })
}
// Circular pierced relief, two painted faces. Ring coordinates share the
// original centre with the landscape, with a real opening in the masonry.
function walls(s){
 layer(s>0?'east':'west')
 const y=1.91,r=.834,R=1.034
 for(const f of S){
  const sign=f*s,x=s*(7.37+.133*f),outer=f>0
  const map=(u,v)=>[x,y+v,mid-sign*u]
  const plate=outer?cream:s<0?'leftView':'valley'
  const project=(a,b)=>{
   if(s===1)return [.536+a/6.09,.531-b/3.14]
   return [1+a/2.985,.50-b/2.98]
  }
  // Four sectors from the rim to each corner of the mural.
  for(const [w,h] of [[2.98,1.49]]){
   for(let i=0;i<4;i++){
    const corners=[[-w,h],[w,h],[w,-h],[-w,-h],[-w,h]]
    const coord=(u,v)=>{
     let [a,b]=corners[i].map((p,j)=>p*(1-u)+corners[i+1][j]*u)
     let scale=(r/Math.hypot(a,b))*(1-v)+v
     return [a*scale,b*scale]
    }
    let splits=i%2?[[0,1]]:[[0,.5],[.5,1]]
    for(let [l,t] of splits){
     let right=coord((l+t)/2,1)[0]>0,other=right&&s===-1&&!outer
     let point=(u,v)=>coord(l+(t-l)*u,v)
     surface((u,v)=>map(...point(u,v)),other?'waterfall':plate,32,6,(u,v)=>{
      const [a,b]=point(u,v)
      return other?[a/3,.50-b/3.0]:project(a,b).map(n=>Math.max(0,Math.min(1,n)))
     },true)
    }
   }
  }
  for(const t of S){
   box([x,1.91,mid+t*2.985],[.036,3.11,.068],outer?cream:blue)
   box([x,1.91+t*1.505,mid],[.025,.055,6],outer?cream:blue)
  }
  if(s>0&&!outer){
   // Continue the water around the portion masked by the temporary trolley.
   surface((u,v)=>[x-.003,y-1.492+(.874-.135*u)*(1-v),mid-2.98+1.396*u],'valley',2,2,(u,v)=>[.439-.181*u,.818+.133*v])
  }
  const id=outer?(s<0?'qilinWest':'qilinOut'):(s<0?'qilinA':'qilinB')
  const disk=(a,b,d)=>[x+d*sign,y+b*R,mid-a*sign*R]
  const xy=(u,v)=>[(.749+.251*v)*cos(D*u),(.749+.251*v)*sin(D*u)]
  surface((u,v)=>disk(...xy(u,v),.016+.049*sin(PI*v)),id,96,5,(u,v)=>{let [a,b]=xy(u,v);return [.5+.5*a,.5-.5*b]},true)
  for(let [rad,c] of [[R,'bb772b'],[R*.873,'a63819'],[R*.751,blue]])rim([x+sign*.024,y,mid],rad,.02,c,[0,PI/2,0],72)
  // Silhouette strips leave daylight around the animal and under its feet.
  for(let i=-3;i<=3;i++){
   let a=i*.189,b=-.627+.31*a*a
   const pt=disk(a,b,.012)
   orb(pt,[.066,.129,.142],i%2?'146eaf':'1388b3')
   path(span(15,t=>disk(a+.108*(1-t)*cos(8*t),b+.091*(1-t)*sin(8*t),.081)),.012,'60caec',5,1)
  }
  const shape=[[.092,.35,.663],[.161,.297,.578],[.259,.205,.568],[.32,.18,.69],[.416,.23,.622],[.50,.318,.675],[.6,.293,.712],[.68,.241,.618],[.778,.283,.708],[.891,.398,.609]]
  for(let j=1;j<shape.length;j++){
   const uv=(u,v)=>{
    let [a,b,c]=shape[j-1].map((n,k)=>n*(1-u)+shape[j][k]*u)
    return [a,b+(c-b)*v]
   }
   surface((u,v)=>{let [a,b]=uv(u,v);return disk(2*a-1,1-2*b,.015+.124*sin(PI*v)*sin(a*PI))},id,4,10,uv,true)
  }
 }
 surface((u,v)=>[s*(7.237+.266*v),y+r*cos(D*u),mid+r*sin(D*u)],blue,80,1)
 box([s*7.37,.21,mid],[.23,.42,6.06],cream)
 box([s*7.37,3.612,mid],[.23,.424,6.03],cream)
 for(let t of S)box([s*7.37,1.93,mid+t*3.07],[.23,3.86,.185],cream)
 const eyebrow=u=>3.21+.356*(1+cos(u*PI))*.5
 surface((u,v)=>[s*(7.48+.427*v),eyebrow(2*u-1),mid+2.7*(u-.5)],red,40,1)
 surface((u,v)=>[s*7.91,eyebrow(u*2-1)-.155*v,mid+2.7*(u-.5)],red,40,1)
 for(let j=-8;j<=8;j++){
  let z=mid+j*.159,h=eyebrow(j/8.5)
  drum([s*7.70,h,z],.068,.068,.46,'da853a',[0,0,PI/2],10)
  drum([s*7.934,h,z],.062,.062,.02,gold,[0,0,PI/2],12)
 }
 path(span(40,u=>[s*7.5,eyebrow(u*2-1)+.071,mid+2.7*(u-.5)]),.052,blue,8,1)
}

function posts(){
 layer('posts')
 X.forEach((x,i)=>{
  const s=i<2?1:-1
  lathe([x,0,0],[[.17,0],[.17,.265],[.24,.265],[.28,.21],[.31,.266],[.38,.296],[.45,.286],[.501,.233],[.517,0]],'bc7f73')
  drum([x,.219,0],.267,.267,.095,'cc9b65')
  rim([x,.49,0],.207,.022,'dc9c85')
  drum([x,1.902,0],.155,.175,2.81,'b91e15')
  drum([x,.669,0],.177,.183,.291,'05878f')
  for(let j=0;j<8;j++){
   let a=j*PI/4
   for(let n=0;n<3;n++)path(span(10,u=>{
    let b=a+.818*u
    return [x+.184*sin(b),.548+n*.075+.064*sin(PI*u),.184*cos(b)]
   }),.011,'a9ede1',4,1)
   for(let n=0;n<3;n++)path(span(6,u=>{
    let b=a+s*(u+.21*sin(5*u))
    return [x+(.18+.08*u**3)*sin(b),.792+n*.134+u*.523,(.18+.08*u**3)*cos(b)]
   }),[.033,.053,.004],n%2?green:'4cab33',6,1)
  }
  for(let [y,r,c] of [[3.09,.174,blue],[3.13,.19,gold],[3.17,.193,green]])drum([x,y,0],r,r,.047,c)
  lotus(x,3.294,0,.256)
  const pt=u=>{
   let a=-s*(u*D*2.12-.2),r=.256+.127*(1-u)**13
   return [x+r*sin(a),2.89-u*1.79+.084*sin(u*4*PI),r*cos(a)]
  }
  path(span(84,pt),[.129,.123,.114,.098,.027],'c77b22',12,1)
  for(let j=0;j<92;j++){
   let u=j/92,a=-s*(u*D*2.12-.2),[p,y,z]=pt(u),r=.118-.075*u**5
   for(let k=-1;k<=1;k++){
    let b=k*.69
    orb([p+sin(a)*r*cos(b),y+sin(b)*r,z+cos(a)*r*cos(b)],[.061,.057,.022],j%3===0?light:gold,[0,a,.42*s],6,4)
   }
   if(j%2===0)path([[p,y+r*.79,z],[p+sin(a)*.06,y+r+.092,z+cos(a)*.06]],[.045,.002],j%4?'538d1e':green,5,1)
  }
  dragonHead(...pt(0),s,1.17,-s*.19)
  for(let t of S){
   path([[x+s*.32,2.96,.386+t*.115],[x+s*.437,3.113,.48+t*.153],[x+s*.395,3.196,.531+t*.182],[x+s*.497,3.33,.54+t*.188],[x+s*.479,3.416,.536+t*.185]],[.018,.016,.013,.01,.002],red,6,2)
   let p=x+t*.398,h=2.37+t*.101
   path([[x+t*.173,2.67,.097],[x+t*.297,h+.142,.24],[p,h,.331]],[.076,.059,.045],gold)
   for(let n=-1;n<=1;n++)path([[p,h,.331],[p+t*.06+n*.053,h-.03,.402],[p+t*.10+n*.071,h-.162,.362]],[.033,.029,.001],'ffedb4',6,2)
  }
  for(let t of S)for(let j=0;j<4;j++){
   let p=x+t*(.205+.036*j)
   path([[p,2.775,.24],[p+t*.052,2.623,.281],[p+t*.101,2.702+.042*j,.332]],[.016,.048,.001],j%2?green:'8bad24',6,2)
  }
  for(let [a,h,t] of [[-.2,1.48,1],[1.42,1.78,-1],[3,2.39,1],[4.46,2.84,-1],[.28,2.074,-1]])cloud(x+.307*sin(a),h,.296*cos(a),s*t,.198,'098cba')
 })
}
function ceiling(){
 layer('ceiling')
 for(let t of S){
  for(let i=0;i<6;i++)surface((u,v)=>[-7.49+(i+u)*14.98/6,4.84-v*1.105,mid+t*3.53*v],(i+t+1)%2?'sky':'sky2',1,1,(u,v)=>[i%2?1-u:u,v],t<0)
  for(let x of [-6,-3.94,-1.73,1.73,3.94,6]){
   box([x,4.172,mid+t*1.59],[.033,.035,2.87],ink,[t*.304,0,0])
   for(let j=0;j<4;j++){
    let z=.42+j*.74,h=4.575-z*.313
    drum([x,h,mid+t*z],.037,.042,.178,ink,[.18*t,0,.22],10)
    drum([x+.02,h-.091,mid+t*(z-.017)],.031,.031,.008,'fff6cd',[.18*t,0,.22],10)
   }
  }
 }
}
function framing(){
 layer('beams')
 for(let [z,key] of [[-5.986,'back'],[.075,'front']]){
  box([0,3.558,z],[14.934,.461,.236],red)
  for(let i=0;i<3;i++){
   const x=(X[i]+X[i+1])/2,w=X[i+1]-X[i]-.31
   face(x,3.568,z+.124,w,.364,key+'LMR'[i])
   if(z>0)face(x,3.568,z-.124,w,.364,'orchid',-1)
  }
  if(z>0)for(let x of X){
   box([x,3.489,.321],[.315,.316,.541],red)
   mouth(x,3.51,.553,0,.889)
  }
 }
 X.forEach((x,i)=>{
  box([x,3.574,mid],[.223,.423,6.032],red)
  for(let s of S)side(x+s*.116,3.603,mid,5.95,.343,['books','crossA','crossB','fable'][i],s)
 })
 box([0,4.751,mid],[14.95,.186,.201],green)
 for(let i=0;i<7;i++)surface((u,v)=>[-7.4+14.8*(i+v)/7,4.654,mid+.2*(u-.5)],'ribbon',1,1,undefined,true)
 for(let t of S){
  const x=t*1.206,z=.102
  path([[x,3.43,z],[x,3.211,z]],.013,ink)
  const radial=v=>.199*(.19+.81*sin(v*PI)**.46)
  for(let j=-1;j<=1;j++)surface((u,v)=>{
   let a=(j+u-.5)*D/3
   return [x+sin(a)*radial(v),3.27-.526*v,z+cos(a)*radial(v)]
  },t>0?'lanternR':'lanternL',12,14,undefined,true)
  for(let j=1;j<15;j++)rim([x,3.27-j*.526/15,z],radial(j/15),.003,'c9906d',undefined,22)
  for(let h of [3.243,2.766])drum([x,h,z],.091,.091,.039,red)
 }
}
function gables(){
 for(let s of S){
  layer(s>0?'east':'west')
  // The two inward faces carry different painted figures.
  surface((u,v)=>[s*7.246,3.781+1.06*(1-v)*(1-abs(u*2-1)),mid+s*(u-.5)*6.36],s===1?'sages':'scribes',2,1,(u,v)=>[u,1-(1-v)*(1-abs(u*2-1))],s<0)
  surface((u,v)=>[s*7.484,3.789+1.052*(1-v)*(1-abs(u*2-1)),mid-s*(u-.5)*6.48],cream,2,1)
  layer('roof')
  surface((u,v)=>[s*7.484,3.789+(1.052+.201*v)*(1-abs(u*2-1)),mid-s*(u-.5)*6.48],cream,2,1)
  const key=s>0?'rakeA':'rakeB'
  // Rectify the two oblique rake paintings separately along their curved outlines.
  const curves=s>0?
   [[32,123,138],[72,118,132],[112,109,119],[156,98,108],[181,86,102],[190,73,99],[205,70,98],[223,70,98],[235,83,102],[264,96,107],[295,108,118],[341,118,130],[376,123,136]]:
   [[28,135,151],[67,123,139],[99,112,121],[127,101,111],[144,91,106],[156,71,102],[177,66,98],[193,66,98],[202,84,99],[234,88,101],[288,95,111],[348,101,119],[397,103,124]]
  const uv=(a,b)=>s>0?[(a-29)/350,(b-64)/77]:[(a-20)/380,(b-55)/101]
  for(let t of S){
   const top=u=>5.037-1.44*u+.315*u*u+.092+.46*(1-u)**8+.18*u**9
   const border=(u,v)=>[s*7.528,top(u)-v*(.464+.354*(1-u)**8+.14*u**9),mid-s*t*3.52*u]
   surface(border,key,48,4,(u,v)=>{
    let f=6+t*6*u,j=Math.min(11,Math.floor(f))
    let [a,b,c]=curves[j].map((val,k)=>val+(curves[j+1][k]-val)*(f-j))
    return uv(a,b*(1-v)+c*v)
   },s*t>0)
   for(const [v,c] of [[0,green],[.125,light],[.93,gold],[1,blue]])
    path(span(40,u=>border(u,v)),.027,c,6,1)
  }
  // Return the gable fascia to the tile verge. Keep the upturned end closed.
  for(let t of S){
   const edge=(u,v)=>[s*(7.396+.131*v),5.129-1.44*u+.315*u*u+.46*(1-u)**8+.18*u**9,mid-s*t*3.52*u]
   surface(edge,green,40,1)
   surface((u,v)=>{let [x,y,z]=edge(1,u);return [x,y-.59*v,z]},blue)
   surface((u,v)=>{let [x,y,z]=edge(u,v);return [x,y-(.464+.354*(1-u)**8+.14*u**9),z]},cream,40,1)
  }
  const width=v=>.46+.248*sin(v*PI)-.437*v**3
  surface((u,v)=>[s*7.537,5.378-1.409*v,mid-s*width(v)*(2*u-1)],key,14,16,(u,v)=>{
   const center=s>0?212:178-8*v
   return uv(center+width(v)*(2*u-1)*48,s>0?75+61*v:71+69*v)
  },s>0)
  for(let t of S)path(span(30,v=>[s*7.538,5.378-1.409*v,mid-s*width(v)*t]),.022,blue,6,1)
 }
}
function roofs(){
 layer('roof')
 const h=t=>5.037-1.44*t+.315*t*t
 for(let t of S){
  const len=t>0?3.606:3.365
  surface((u,v)=>[15.04*(u-.5),h(v),mid+t*len*v],'cf6d34',1,24,undefined,t>0)
  for(let i=0;i<3;i++){
   let a=X[i],w=X[i+1]-a,n=i===1?22:18
   for(let j=0;j<n;j++){
    let x=a+w*(j+.5)/n
    surface((u,v)=>[x+.081*cos(PI*u),h(v)+.016+.081*sin(PI*u),mid+t*len*v],j%2?'f2aa58':'e59949',8,21,undefined,t<0,(u,v)=>Math.round(v*21)%3===0?.8:1)
    drum([x,3.917,mid+t*(len+.013)],.091,.091,.052,'de8f39',[PI/2,0,0],14)
    rim([x,3.918,mid+t*(len+.044)],.066,.009,light,[0,0,0],14)
    orb([x,3.921,mid+t*(len+.041)],[.039,.039,.014],gold,[],6,4)
    surface((u,v)=>[a+j*w/n+.119*(u-.5)*(1-.972*v),3.91-.119*v,mid+t*(len+.024)],gold)
   }
   let z=mid+t*len
   box([a+w/2,3.744,z-.038*t],[w,.331,.16],red)
   const repeats=i===1?5:4
   for(let j=0;j<repeats;j++)face(a+w*(j+.5)/repeats,3.718,z+t*.047,w/repeats,.246,'cap',t)
  }
  for(let [i,x] of X.entries()){
   function profile(v){return h(v)+.164+.427*(1-v)**8+.184*v**9}
   for(let s of S){
    surface((u,v)=>[x+s*.148,profile(u)-v*(.343+.27*(1-u)**6+.152*u**9),mid+t*len*u],blue,40,2)
    for(let [j,c] of [green,light,red,cream].entries())
     path(span(30,v=>[x+s*.151,profile(v)-j*.065,mid+t*len*v]),.028,c,6,1)
   }
   surface((u,v)=>[x+.31*(v-.5),profile(u),mid+t*len*u],green,36,1)
   box([x,4.081,mid+t*len],[.318,.401,.13],cream)
   for(let j=0;j<3;j++)box([x,4.052+j*.087,mid+t*(len+.069)],[.291,.031,.018],[blue,green,red][j])
  }
 }
 for(let i=0;i<3;i++){
  let x=(X[i]+X[i+1])/2,w=X[i+1]-X[i],c=i===1
  let curve=u=>5.373+(c?.144:0)+.254*(2*u-1)**8
  let ridge=(u,v,z)=>[x+(u-.5)*w,5.029+(curve(u)-5.029)*(1-v),mid+z]
  for(let t of S){
   surface((u,v)=>ridge(u,v,t*.153),['cranesL','birds','cranesR'][i],48,1,undefined,t>0)
   for(let [j,color] of [blue,green,light].entries())path(span(40,u=>[x+(u-.5)*w,curve(u)+j*.037,mid+t*.154]),.029,color,6,1)
  }
  surface((u,v)=>ridge(u,0,(v-.5)*.343),gold,48,1)
  for(let j=0;j<12;j++){
   let u=(j+.5)/12
   cloud(x+(u-.5)*w*.77,curve(u)+.15,mid,j%2?1:-1,w*.042,'13a2a8')
  }
  if(c){
   orb([0,6.035,mid],[.178,.178,.178],'f07f57')
   for(let k=0;k<11;k++){
    let a=k*D/11
    path([[.143*sin(a),6.035+.143*cos(a),mid],[.212*sin(a+.11),6.035+.212*cos(a+.11),mid],[.295*sin(a),6.035+.295*cos(a),mid]],[.033,.042,.001],k%2?red:gold,6,1)
   }
   cloud(0,5.851,mid,1,.223)
   for(let s of S){
    let pt=u=>[s*(.645+1.442*u),6.005+.138*cos(D*2.04*u+.47)-.072*sin(u*PI)+.175*u**8,mid+.092*sin(D*u)]
    path(span(56,pt),[.147,.145,.118,.102,.032],'c77420',10,1)
    dragonHead(...pt(0),-s,1.039)
    for(let j=1;j<42;j++){
     let u=j/42,[a,b,z]=pt(u),r=.131-.09*u**3
     for(let t of S)orb([a,b,z+t*r],[.047,r*.69,.027],j%3?gold:light,[0,0,s*.21],6,4)
     if(j%2)path([[a,b+r*.8,z],[a+s*.051,b+r+.093,z]],[.037,.001],j%4===1?red:green,5,1)
    }
    for(let j=0;j<6;j++)path([pt(1),[s*(2.166+.036*j),6.29-j*.051,mid],[s*(2.115+.065*j),6.407-j*.053,mid]],[.014,.047,.002],j%2?'28923b':green,6,2)
    for(let a of [.949,1.5]){
     path([[s*a,5.975,mid],[s*(a-.084),5.758,mid+.142],[s*(a-.22),5.652,mid+.228]],[.069,.051,.03],gold)
     for(let j=-1;j<=1;j++)path([[s*(a-.22),5.652,mid+.228],[s*(a-.36),5.636+j*.062,mid+.279]],[.029,.002],light,6,1)
    }
   }
  }else{
   const s=i===0?-1:1
   const fish=u=>[x+s*(1.29*u-.468),5.84+.207*cos(PI*1.58*u)+.19*u**7,mid]
   path(span(28,fish),[.142,.223,.163,.079,.046],'bb6122',14,1)
   dragonHead(...fish(0),-s,.866)
   for(let j=1;j<25;j++){
    let q=j/25,[a,b,z]=fish(q),r=.073+.134*sin((q+.14)*PI)
    for(let t of S)for(let k of [-1,0,1]){
     let h=k*.703
     orb([a,b+r*sin(h),z+t*r*cos(h)],[.061,.083,.039],(j+k)%3?gold:light,[0,0,s*.124],6,4)
    }
    if(j%2===0)path([[a,b+r*.83,z],[a+s*.094,b+r+.109,z]],[.048,.001],red,6,1)
   }
   for(let t of S){
    for(let j=0;j<6;j++)cloud(x+t*(.12+.159*j),5.493+.139*sin(PI*j/5),mid+.154,t,.125,'008b88')
    path([fish(1),[x+s*.894,6.03,mid+.06*t],[x+s*(.88+.194*t),6.219,mid+.121*t]],[.02,.098,.001],gold)
    path([[x+.03*s,5.814,mid+.14*t],[x+s*.245,5.651,mid+.214*t],[x+s*.182,5.482,mid+.287*t]],[.076,.072,.035],gold)
   }
  }
 }
}
async function build(){
 await require('./paint.cjs')()
 platform();rear();for(let s of S)walls(s)
 posts();ceiling();framing();gables();roofs()
 save('dist/ceremony.glb','M5.6')
}
build()
