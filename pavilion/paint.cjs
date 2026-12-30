const {art}=require('./studio.cjs')
const list=[
 ['name',0,620,174,[143,231,243,230,243,263,142,263]],
 ['bird',1,286,156,[221,142,305,153,301,199,222,185]],
 ['scroll',29,896,74,[24,176,393,175,392,189,24,190]],
 ['street',29,914,130,[42,218,398,204,399,249,40,254]],
 ['end',60,740,98,[155,89,338,91,337,119,154,115]],
 ['end2',52,764,108,[34,182,343,97,352,150,30,220]],
 // Full-resolution gable plates, kept in the original camera orientation.
 // Quadrilaterals correspond to the frames used for the survey coordinates.
 ['peakLeft',1044,812,586,[1660,2870,3050,2870,3050,4020,1660,4020].map((v,i)=>v*(i%2?300/4095:400/3071))],
 ['peakRight',1058,956,366,[780,900,3420,900,3420,1940,780,1940].map((v,i)=>v*(i%2?300/3071:400/4095))],
 ['in1',15,862,175,[47,139,392,58,400,191,27,218]],
 ['in2',13,864,174,[15,69,346,144,361,211,8,197]],
 ['side1',23,656,242,[56,90,343,78,380,179,40,184]],
 ['side2',22,654,244,[56,94,337,82,378,180,16,198]],
 ['birds',22,706,92,[13,199,379,181,393,224,8,249]],
 ['fruit',23,688,92,[42,186,374,177,384,222,30,229]],
 ['center1',20,620,55,[28,111,399,60,399,105,29,147]],
 ['center2',19,612,55,[1,63,330,132,330,162,1,114]],
 ['post0',54,66,498,[152,74,189,75,178,225,145,223]],
 ['post1',55,68,496,[191,69,230,71,224,234,194,235]],
 ['post2',7,66,496,[173,9,222,14,205,300,155,300]],
 ['post3',8,66,496,[161,59,198,60,195,283,152,278]],
 ['ducks',31,550,338,[128,130,312,130,302,235,131,238]],
 ['qilin',24,532,333,[111,91,393,93,316,226,111,274]],
 ['hens',12,396,342,[145,158,348,148,313,245,140,271]],
 ['pine',26,380,331,[31,125,254,82,252,181,99,300]],
 ['floor',10,312,312,[97,145,206,144,248,213,69,213]],
 ['desk',10,610,76,[2,108,330,104,331,140,1,140]],
 ['bowl',56,268,64,[133,107,228,105,226,122,136,123]],
 ['poleEmblem',42,128,488,[143,1,210,1,238,292,143,292]],
 ['poleA',42,94,435,[34,95,89,95,88,291,21,291]],
 ['poleB',42,94,435,[266,105,302,105,327,290,277,290]],
 ['enamel',42,216,138,[144,81,219,81,222,118,140,118]],
 ['water',45,138,108,[147,233,199,235,200,263,146,260]],
 ['flame',45,138,356,[161,81,197,81,195,230,151,226]],
 ['sky',null,288,256],['stone',null,230,230],['stripe',null,128,128],
 ['lotus',null,498,498],['trim',null,220,58],['tile',null,132,132]
]
const svg=(w,h,s)=>Buffer.from('<svg width="'+w+'" height="'+h+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>')
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const ring=(r,w,c)=>'<circle r="'+r+'" fill="none" stroke-width="'+w+'" stroke="'+c+'"/>'
function stones(c){
 let seed=43,r=()=>((seed=seed*16807%2147483647)%10000)/10000
 return svg(256,256,'<rect width="256" height="256" fill="'+c+'"/>'+repeat(7200,()=>'<path d="M'+r()*256+' '+r()*256+'l'+r()*4+' 2 -3 1Z" opacity="'+r()*.45+'" fill="'+(r()<.7?'#fffbe5':'#471a22')+'"/>'))
}
module.exports=()=>art(list.map(([k,i,w,h,q])=>[k,i,Math.floor(.94*w),Math.floor(.935*h),q]),{
 stone:stones('#b8796c'),sky:stones('#dbccae'),
 stripe:svg(128,128,'<path fill="#f9edd5" d="M0 0h128v128H0z"/><path fill="#265483" d="M0 0h52v128H0z"/>'),
 trim:svg(220,58,'<path fill="#934536" d="M0 0h220v58H0z"/><path fill="none" stroke="#f5e6c6" stroke-width="7" d="M0 12H102V46H16V29H83M220 46H118V12H204V29H137"/>'),
 tile:svg(140,140,'<circle cx="70" cy="70" r="70" fill="#d88945"/><g transform="translate(70 70)">'+ring(65,5,'#9c502b')+ring(60,3,'#ffcf76')+repeat(10,i=>'<path transform="rotate('+i*36+')" d="M0 0Q-25 -35 0 -55Q25 -35 0 0" fill="#efac58" stroke="#99502b" stroke-width="3"/>')+ring(12,8,'#9c522e')+'</g>'),
 lotus:svg(512,512,'<g transform="translate(256 256)"><circle r="256" fill="#f1e1c1"/>'+ring(248,12,'#8d4f3d')+ring(235,4,'#354d4b')+ring(218,22,'#af7456')+repeat(40,i=>'<path transform="rotate('+i*9+')" d="M-12 -212L0 -224L12 -212" fill="none" stroke="#f6e4c7" stroke-width="5"/>')+repeat(12,i=>'<g transform="rotate('+i*30+')"><path d="M0 -30Q-90 -119 0 -204Q90 -119 0 -30" fill="#628880" stroke="#3f5e55" stroke-width="3"/><path d="M0 -152Q-27 -93 0 -37Q27 -93 0 -152" fill="#f4d29b"/><path d="M0 -45Q-71 -111 0 -155Q71 -111 0 -45" transform="rotate(15)" stroke="#805449" stroke-width="3" fill="#c37664"/></g>')+ring(54,17,'#935d47')+'<circle r="41" fill="#dca759"/>'+ring(40,7,'#f8e2a8')+'</g>')
})
module.exports.stones=stones
