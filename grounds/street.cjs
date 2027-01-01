// Looking in from the street. The single bay to the right of Khru Yen
// repeats the adjoining left panel in reverse. The gate wings occupy the first row.
const west=['peach','lotus','sages','lions','music','river','scholar']
const middle=['court','carp','qilin']
const runs=[west,middle,[middle[middle.length-1]]]
const muralTiles=[...west,...middle]
const muralArt='street-paintings-616.webp'
const cell=896,row=300
const layout={cell,row,width:2*cell,height:cell+row*Math.ceil(muralTiles.length/2)}
const green=0x209346,pine=0x187737,gold=0xf2b44e,light=0xffd57b
function grille(B,x,w){
 const y=1.627,H=.952,r=.361
 const {box,band,ring,leaf}=B
 const rail=(a,b,c,d,t=.023,z=0)=>band(x+a,y+b,x+c,y+d,z,t,green)
 for(const s of [-1,1]){
  box(x,y+s*(H-.061)/2,0,w,.061,.078,green)
  for(const f of [-1,1]){
   box(x+s*(w/2+.036),y+f*.269,0,.098,.044,.042,pine)
   box(x+s*w/4,1.121,0,.073,.087,.05,green)
   // Pierced triangular spandrels around the round longevity sign.
   rail(s*.378,f*.06,s*.378,f*.387)
   rail(s*.378,f*.387,s*.076,f*.387)
   rail(s*.373,f*.18,s*.17,f*.384)
   rail(s*.289,f*.264,s*.376,f*.384)
  }
  // Attach both faces of the round casting to the green square frame.
  for(const t of [-.046,.046]){
   box(x+t,y+s*.382,0,.034,.088,.098,green)
   box(x+s*.377,y+t,0,.081,.033,.098,green)
  }
  for(const p of [w/2-.024,.419])box(x+s*p,y,0,.046,H-.085,.062,green)
  // Gilt scrolls are open, so the courtyard shows between the vertical bars.
  const n=w>2?4:3,step=(w/2-.49)/n
  for(let i=0;i<n;i++){
   const u=x+s*(.442+(i+.5)*step)
   box(u,y,0,.018,H-.098,.021,gold)
   for(const f of [-1,1]){
    const v=y+f*.329
    ring(u,v,.002,step*.461,.014,gold,12)
    ring(u,v,.006,step*.336,.01,light,10)
    box(u,v-f*.069,0,step,.014,.018,gold)
    leaf(u,v,.008,step*.253,.066,light)
    leaf(u,y+f*.17,.008,step*.177,.052,light)
    for(const a of [-1,1]){
     const X=u+a*step*.46
     band(u,y+f*.163,X,y+f*.243,.004,.013,light)
     band(X,y+f*.243,u,y+f*.351,.004,.013,light)
     band(X,v-f*.037,u,v+f*.073,.004,.014,gold)
     ring(u+a*step*.26,y+f*.237,-.003,step*.138,.01,gold,8)
    }
   }
  }
 }
 for(const f of [-1,1]){
  const z=f*.048
  ring(x,y,z,r,.043,gold,48)
  ring(x,y,z+f*.002,r,.009,light,48)
  const stroke=(a,b,c,d)=>band(x+a,y+b,x+c,y+d,z,.035,gold)
  for(const [v,a] of [[.2,.132],[.112,.22],[.016,.313],[-.08,.232],[-.182,.166]])stroke(-a,v,a,v)
  stroke(0,.329,0,.11);stroke(-.206,.11,-.102,.232);stroke(.206,.11,.102,.232);stroke(-.174,.12,-.174,.015);stroke(.174,.12,.174,.015)
  stroke(-.121,.022,-.121,-.08);stroke(.124,.022,.124,-.08)
  stroke(-.09,-.079,-.09,-.181);stroke(-.166,-.182,-.104,-.303);stroke(.085,-.079,.085,-.314)
 }
}
// Independent UV sheet on both sides. Leave the gate inscriptions at
// their native resolution. Gutters isolate neighbouring scenes at minification.
function painting(M,x,y,z,w,h,key,mirror=false){
 const i=muralTiles.indexOf(key),wing=i<0
 const {width,height}=layout
 const left=wing?(key==='phoenix'?0:cell):(i%2)*cell
 const top=wing?0:cell+row*Math.floor(i/2)
 const u=(left+(mirror?cell-3:3))/width,U=(left+(mirror?3:cell-3))/width
 const v=(top+3)/height,V=(top+(wing?cell:row)-3)/height
 for(const s of [-1,1]){
  const a=x-s*w/2,b=x+s*w/2,l=y-h/2,t=y+h/2
  M.poly(0xffffff,[[a,l,s*z],[b,l,s*z],[b,t,s*z],[a,t,s*z]],[[u,V],[U,V],[U,v],[u,v]])
 }
}
function bays(B,M,a,b,run){
 const labels=runs[run],post=.236
 // Gate wings already terminate in a solid pier. Only add posts in
 // the open span, plus one end pier at each property corner.
 const start=a+(run===0?post/2:0),end=b-(run===2?post/2:0)
 const span=(end-start)/labels.length
 for(let j=0;j<=labels.length;j++){
  const x=start+j*span
  if((j||run===0)&&(j<labels.length||run===2)){
   B.box(x,1.061,0,post,2.122,.302,0xe9b889)
   B.box(x,2.119,0,post+.012,.022,.318,0xf5d0a2)
  }
  if(j===labels.length)break
  const l=x+(j===0&&run!==0?0:post/2),r=x+span-(j===labels.length-1&&run!==2?0:post/2)
  const m=(l+r)/2,w=r-l
  B.box(m,.535,0,w,1.07,.224,0xe6b586)
  B.box(m,.045,0,w,.09,.286,0xbf7969)
  B.box(m,.467,0,w-.012,.755,.232,0x97a082)
  painting(M,m,.463,.119,w-.036,.727,labels[j],run===2)
  B.box(m,.828,0,w*.45,.076,.245,0xa24635)
  B.box(m,.966,0,w,.239,.278,0xcd796b)
  grille(B,m,w-.096)
 }
}
module.exports={runs,bays,painting,muralArt,muralTiles,layout}
