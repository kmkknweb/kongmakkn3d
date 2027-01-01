// Original linework, based on the order and subject matter seen from
// the street. No photos or UI overlays are embedded in the texture.
const sharp=require('sharp')
const {muralTiles,muralArt}=require('./street.cjs')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='#694434',rust='#c85d40',clay='#dc8d5b',ochre='#e5b05d',pine='#486952',
 moss='#849657',jade='#529788',blue='#759bb0',paper='#fff9e7',rose='#d47670'
const put=(x,y,k,body,angle=0,flip=1)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+k*flip+' '+k+')">'+body+'</g>'
const p=(d,c='none',s=ink,w=1.7)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const e=(x,y,r,h,c,s=ink,w=1.5)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const rosette=(c,n=10)=>repeat(n,i=>put(0,0,1,e(0,-17,9,15,c)+p('M0 -25V-5', 'none',paper,1),360*i/n))+e(0,0,8,8,ochre)
const foliage=repeat(9,i=>put(0,0,1,p('M0 0Q-17 -20 3 -40Q17 -17 0 0Z',i%2?pine:moss)+p('M0 0L3 -36','none',paper,1),i*40))
const blossom=foliage+put(0,0,.72,rosette(rose))+put(0,0,.38,rosette(clay,7))
function cloud(c){
 return p('M-44 6Q-80 -12 -31 -22C-29 -51 26 -50 28 -25C66 -28 79 17 28 12Q20 38 -9 26L-62 47L-25 16Z',c)+p('M-39 1Q-59 -15 -21 -12Q-12 -45 15 -21C-10 -32 -19 2 4 3Q22 3 11 -9M22 -13Q59 -22 44 4Q17 1 12 17','none',paper,3)
}
function landscape(){
 return p('M0 166L120 114L220 136L360 62L461 130L560 89L710 139L820 68L1010 168V240H0Z','#d8dfbf','#95a585')+
 p('M216 150L356 67L302 136L371 95L399 139M459 146L562 91L507 154L557 128M742 141L817 77L789 139','#a9b594','#8f9b81')+
 p('M0 191Q122 147 272 177T706 169Q836 159 1020 191V256H0Z','#c5d7ce','#87a796')+
 repeat(17,i=>p('M'+(52+i*53)+' '+(183+i*13%44)+'l49 -3','none',paper,2))
}
const tree=p('M-41 0Q3 -28 -5 -74L-73 -116L-7 -89L-34 -150L7 -102L82 -144L20 -89Q-3 -58 41 2L-4 -10Z','#95674c')+
 p('M-23 -6Q17 -32 3 -87L-22 -130M16 -7L9 -49','none',ochre,2)+
 repeat(17,i=>put(91*Math.cos(i*2.4),-126+31*Math.sin(i*2.4),.45+i%3*.13,foliage,i*32))
function figure(color,cloak){
 return p('M-24 -100Q-50 -65 -49 -6Q-34 7 44 -5Q21 -52 20 -101Z',color)+
 p('M-27 -98Q-63 -77 -62 -32L-36 -23L-28 -66Q-13 -28 -21 1L-4 0L7 -67L21 -27L55 -42Q45 -94 17 -101L1 -82Z',cloak)+
 p('M-14 -95L6 -68L20 -98M-9 -56L-16 -17M-41 -70L-50 -39M14 -58L28 -12M35 -70L48 -47','none',paper,3)+
 e(-3,-119,17,20,'#f8cca3')+p('M-20 -119Q-32 -150 9 -139Q22 -135 13 -109L4 -129L-14 -126Z','#453832')+e(8,-142,8,7,'#51453b')+
 p('M-18 -115l7 -1M-7 -116h7M-17 -108l12 1')+e(-39,-32,7,6,'#fad09d')
}
function people(a,b,c){
 return landscape()+put(129,207,.9,tree)+put(877,203,.97,tree,0,-1)+
 p('M0 203Q280 169 458 200Q628 163 1024 197V256H0Z','#afbd86')+
 put(a,217,.73,figure(ochre,rust),8,-1)+put(b,205,1.09,figure(clay,blue))+
 put(c,215,.94,figure(paper,ochre),-7)+put(199,197,.65,blossom)+put(813,188,.53,blossom)
}
function lotus(){
 return repeat(13,i=>put(103+i*68,157-i*33%71,.7+i%3*.13,
 p('M3 137Q-22 36 0 0','none',pine,5)+p('M0 0Q-89 -34 -51 -61Q6 -87 49 -50Q94 19 22 7Z',i%2?moss:pine)+
 repeat(7,j=>put(0,0,1,p('M0 0Q-7 -25 3 -51','none','#d8d790',1.6),j*22-68)),i%2?18:-24))+
 repeat(5,i=>put(159+i*173,116+i*37%69,.84,p('M0 134Q38 51 0 0','none',pine,4)+
 repeat(9,j=>put(0,0,1,p('M0 0Q-27 -20 1 -79Q27 -20 0 0Z',j%2?rose:'#f7b4a1')+p('M0 0L1 -61','none',paper,1.4),[73,-73,52,-52,34,-34,17,-17,0][j]))+e(0,0,19,8,ochre)))
}
const animal=p('M-88 -11Q-113 -89 -38 -61Q18 -110 88 -43Q129 -121 159 -82Q159 -25 98 -30L129 10L107 18L49 -7Q23 10 -24 1L-59 28L-79 21Z',clay)+
 repeat(13,i=>put(4+i*9,-55+i%4*6,.35,foliage,i*15))+
 repeat(11,i=>put(-63+52*Math.sin(i*.571),-43+48*Math.cos(i*.571),.47,rosette(i%2?rust:ochre,8)))+
 e(-62,-43,47,42,rust)+[-1,1].map(s=>e(-62+s*22,-51,15,15,paper)+e(-62+s*21,-50,8,8,ink)).join('')+
 e(-62,-32,13,8,ink)+p('M-137 -100Q-89 -151 -64 -92L-27 -129L-19 -87Z',ochre)+p('M-117 -14L-131 39L-92 30L-60 55L-29 -5L-50 12L-84 -9Z',pine)+p('M-97 -25Q-62 0 -27 -25Q-62 -3 -97 -25',paper)+
 p('M-190 -52C-94 -160 -3 84 69 -6Q152 -71 186 1','none',blue,6)
const boat=p('M-106 1Q-46 61 105 -4Q0 6 -106 1Z','#935943')+p('M0 -5L-3 -98L-67 -15Z','#ddaf74')+put(36,3,.41,figure(ochre,rust))
const bamboo=repeat(3,j=>put(0,0,1,p('M0 0L19 -193','none',pine,5)+repeat(5,i=>put(4+i*3,-28-i*32,.88,repeat(4,k=>put(0,0,1,p('M0 0Q19 -16 59 11Q22 3 0 0Z',k%2?pine:moss),k*24-26)),i*81)),j*27-29))
const koi=p('M-55 3C-39 -49 15 -39 51 -6L101 -47L83 -4L108 42L48 11Q-19 53 -55 3Z',rust)+e(-34,-9,6,6,paper)+e(-35,-9,3,3,ink)+repeat(5,i=>p('M'+(-20+i*14)+' -20q-20 24 0 37','none',ochre,2))+p('M3 -28L35 -48L53 -11L35 -21M-23 9Q2 5 8 43Z',clay)
const scenes={
 peach:people(238,598,681)+put(412,133,1.33,blossom),
 lotus:lotus(),
 sages:people(323,501,653)+put(191,81,.39,cloud(blue)),
 lions:repeat(3,i=>put(205+302*i,168,[.86,1.05,.81][i],animal,[-12,6,12][i],i===0?-1:1))+put(437,171,.74,rosette(rose)),
 music:people(246,553,772)+p('M311 152L693 165L740 198L359 182Z',rust)+p('M309 138L718 152L730 176L310 161Z',blue)+repeat(4,i=>p('M314 '+(143+i*4)+'l401 13','none',paper,1.4)),
 river:landscape()+put(132,213,1,tree)+put(610,181,.93,boat)+put(830,222,1.14,tree),
 scholar:people(751,413,347)+put(505,194,.45,blossom),
 court:people(320,545,813)+put(201,142,.67,blossom),
 plum:repeat(2,i=>put(80+i*902,208,1,p('M0 0Q105 -89 364 -171L77 -37L102 -115L9 -9Z',ink)+repeat(9,j=>put(42+j*37,-37-j*13,.53,foliage)),0,i?-1:1))+repeat(5,i=>put(179+i*154,132+39*Math.sin(i*2.31),.99,koi,i*12-27,i%2?-1:1)),
 birds:put(466,127,.81,dragon(jade,rust,53),-5)+repeat(6,i=>put(100+i*161,70+i*57%109,.5,cloud(i%2?rose:ochre))),
 bamboo:landscape()+repeat(7,i=>put(94+i*137,227,.77+i%3*.11,bamboo))
}
function phoenix(c,d){
 const wing=repeat(11,i=>put(0,0,1-i*.03,p('M0 0Q5 -75 107 -168Q111 -58 0 0Z',i%2?c:d)+p('M0 0L96 -147','none',paper,2)+repeat(9,j=>p('M'+(11+j*8)+' '+(-21-j*13)+'l15 -9','none',ochre,2)),i*6-49))
 return repeat(5,i=>put(-54,-30,1-i*.079,p('M0 0C119 -241 302 60 400 -114Q360 -4 199 -59Q60 -90 0 0Z',[clay,moss,rust,ochre,blue][i])+
 p('M0 0C123 -217 325 47 400 -114','none',paper,2)+repeat(10,j=>e(119+20*j,-84+j*9-j*j*.46,6,3,ochre)),i*8-22))+
 put(-33,10,1.21,wing,-39)+put(-21,35,.9,wing,136,-1)+
 p('M-89 -51C-128 42 -29 111 48 41Q59 12 85 6L97 -11Q52 -28 19 27Q-21 43 -89 -51Z',c)+
 repeat(5,i=>repeat(5,j=>e(-55+i*14+j*4,j*7+i*4,6,5,i%2?d:c)))+
 p('M69 -12L31 -39L72 -25L58 -49L94 -21L103 -4L140 18L97 10L73 19L83 9Z',d)+e(90,-5,5,5,ink)
}
function dragon(c,d,wave=120){
 const rise=wave/120
 const pattern=repeat(51,i=>{
  const a=i/50,x=-316+a*572,y=-wave*Math.sin(a*5.75)
  return put(x,y,.45+.55*Math.min(1,a*3),
   p('M-18 -21L-43 -66L5 -49L23 -22Z',d)+e(0,0,28,35,c)+p('M1 -30Q-24 3 4 30','none',ochre,4)+
   p('M13 -22q-22 3 0 14q-21 4 0 13q-18 6 0 17','none',ink,2),Math.atan(-1.206*rise*Math.cos(a*5.75))*57.296)
 })
 const leg=p('M-6 -7L-53 49L-20 108L-53 140L-19 130L-16 157L-4 124L19 140L-3 99L-24 48L21 0Z',c)
 return pattern+put(-106,-70*rise,.78*rise,leg,35)+put(147,109*rise,.83*rise,leg,-16)+
 put(249,68*rise,wave<120?.86:1.07,
 repeat(12,i=>put(0,0,1,p('M0 0Q-95 23 -150 -30Q-91 -16 -33 -40Z',i%2?rust:d),i*10-40))+
 p('M0 18L-114 -112L-69 -89L-66 -127L24 -38Z',ochre)+
 p('M-54 18Q-54 -47 -3 -49L35 -35L51 0L106 4L98 47L35 31L11 73L80 67L51 92L-23 71Z',c)+
 p('M31 31L42 64L57 34L77 53L86 39Z',paper)+e(15,-11,20,16,paper)+e(21,-7,9,10,ink)+p('M-36 -52Q6 -44 44 -21Q-5 -21 -36 -52Z',d)+p('M-19 28L38 100L-32 80L-16 117L-79 42Z',ochre)+p('M-8 38L5 81L-37 59L-31 96','none',rust,4)+e(86,14,7,6,ink)+
 p('M4 16C93 -28 122 97 180 12M-6 29Q-76 73 -100 1','none',rust,5))
}
const flourish=repeat(16,i=>put(132+i%4*244+(i*137%101),139+Math.floor(i/4)*223,.71,cloud([rust,blue,ochre,jade,moss][i%5]),i*58))
const phoenixPair=flourish+put(342,354,1.16,phoenix(jade,rust),24)+put(665,646,1.11,phoenix(rust,moss),-22,-1)+
 repeat(6,i=>put(514+i*59,875-46*Math.sin(i),1.17,blossom))
const dragons=flourish+put(510,300,.88,dragon(jade,rust),3)+put(514,720,.86,dragon(moss,rust),183)+put(519,524,1.69,rosette(rust))+
 put(196,554,.50,dragon(clay,jade),-26)+put(804,532,.45,dragon(ochre,jade),156)
scenes.sages+=put(197,222,.79,bamboo)+put(750,207,.61,bamboo);scenes.river+=put(315,223,.77,bamboo);scenes.court+=put(482,202,.55,tree);scenes.scholar+=put(608,213,.45,figure(ochre,rose));scenes.birds+=put(148,105,.34,phoenix(blue,rust),12)+put(867,160,.34,phoenix(moss,rose),5,-1)
function framed(body,h){
 const w=1024,edge=h===256?18:42,m=edge+7,r=h===256?36:86
 const key=(x,y,length,angle)=>put(x,y,edge/24,repeat(Math.floor(length*24/edge/38),i=>put(i*38,0,1,p('M0 0h34v15H6V6h18v3','none',paper,3))),angle)
 const path='M'+(m+r)+' '+m+'H'+(w-m-r)+'q0 '+r+' '+r+' '+r+'V'+(h-m-r)+'q-'+r+' 0 -'+r+' '+r+'H'+(m+r)+'q0 -'+r+' -'+r+' -'+r+'V'+(m+r)+'q'+r+' 0 '+r+' -'+r+'Z'
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="'+h+'"><defs><clipPath id="inside"><path d="'+path+'"/></clipPath></defs><g stroke-linecap="round" stroke-linejoin="round"><rect width="100%" height="100%" fill="'+(h===256?'#a8a37d':'#ac6450')+'"/>'+
 key(edge,edge*.28,w-edge*2,0)+key(w-edge,h-edge*.28,w-edge*2,180)+key(edge*.28,h-edge,h-edge*2,-90)+key(w-edge*.28,edge,h-edge*2,90)+
 p(path,paper,paper,edge*.52)+'<g clip-path="url(#inside)">'+body+'</g>'+p(path,'none',ink,edge*.32)+p(path,'none',ochre,edge*.13)+'</g></svg>'
}
async function build(){
 const images=[]
 for(const [i,name] of ['phoenix','dragons',...muralTiles].entries()){
  const svg=framed(i===0?phoenixPair:i===1?dragons:scenes[name],i<2?1024:256)
  const input=await sharp(Buffer.from(svg),{density:144}).resize(1024).png().toBuffer()
  images.push({input,left:i%2*1024,top:i<2?0:1024+256*Math.floor((i-2)/2)})
 }
 await sharp({create:{width:2048,height:2560,channels:3,background:paper}}).composite(images)
  .webp({quality:93,smartSubsample:true}).toFile('dist/'+muralArt)
}
build().catch(e=>{console.error(e);process.exitCode=1})
