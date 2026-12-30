const {carving}=require('./carving.cjs')
const {layer,surface,rim,path,orb}=require('../pavilion/studio.cjs')
const {sin,cos,PI,exp}=Math

// IMG20261230123822. Control points refer to the 765 x 789 survey plate.
// The inside and outside carvings meet through the same four hoof openings.
const beast=`
207 220 224 224 Q224 205 247 219 Q266 200 286 219 311 244
Q329 246 357 238 344 248 Q371 247 375 225 Q376 253 355 260
Q371 269 386 263 Q379 279 349 273 Q369 284 391 278 Q376 297 343 283
Q360 291 370 308 Q354 310 329 294 Q350 317 358 320 339 319
Q320 319 312 309 Q331 335 342 336 326 334
Q314 324 308 324 Q298 348 291 358 Q294 371 312 374
Q319 362 319 348 Q326 357 327 369 Q334 343 349 337 Q344 349 357 354
Q360 322 372 313 Q372 337 388 337 Q398 322 396 305 Q406 320 411 320
Q419 292 431 285 Q423 310 448 309 Q459 292 471 286 Q464 299 473 307
Q483 320 495 313 Q505 310 512 325 L 522 327 Q522 301 516 284
Q513 275 493 274 Q476 273 477 253 Q481 269 496 268 Q517 265 528 283
Q524 267 511 254 Q498 246 503 225 Q500 243 522 250 Q542 258 539 290
Q545 259 535 251 Q522 239 532 222 Q526 240 549 252 Q561 262 553 297
Q567 274 542 240 Q534 229 546 213 Q537 234 560 247 Q576 265 567 288
Q576 277 570 254 Q566 242 576 235 Q570 244 584 266 Q589 279 581 296
Q597 283 591 262 Q605 279 596 290 Q590 301 592 312
Q601 290 612 290 Q626 287 624 272 Q634 292 616 297 Q602 303 608 339
Q615 328 628 327 640 315 Q635 332 623 333 Q613 338 603 361
Q614 355 621 356 Q611 362 602 376 L 585 384 Q577 400 543 405
Q561 408 588 424 571 426 596 434 Q578 443 548 431 550 442
Q582 485 591 460 L 601 486 Q627 489 625 515 Q614 528 587 510
Q562 492 532 455 L 532 463 Q511 458 496 443 Q510 478 535 471
Q523 490 501 464 Q513 490 528 491 Q520 504 496 481 Q499 505 510 510
Q491 513 481 472 L 466 470 Q445 496 435 522 L 452 522 430 537
Q421 563 391 555 L 380 548 403 526 Q412 509 445 462
Q425 460 422 481 L 418 449 Q409 456 330 467
Q360 455 377 474 Q359 465 346 484 Q373 477 376 497
Q370 486 349 491 Q360 497 355 521 Q352 507 327 504 L 304 495
Q274 512 250 545 L 256 554 231 560 Q214 590 185 562 L 201 548
Q222 539 278 480 Q274 462 254 462 Q264 479 254 493 Q254 476 234 470
Q235 484 223 490 L 224 478 216 455 Q211 467 194 464
Q194 484 214 473 L 209 491 Q227 512 200 519 L 187 508 185 488
Q160 451 155 425 Q153 392 188 389 Q204 387 227 396
Q218 367 236 333 Q234 320 219 315 L 211 323 208 308 Q202 288 215 283
L 219 257 208 246 Z`.replace(/\b[LZ]\b/g,'')

// Air between the two raised forelegs.
const knee='166 422 Q175 430 213 445 218 466 201 475 183 451'
const cloudEdge=`
149 230 Q188 227 192 194 Q210 192 229 178 Q248 169 263 171
Q293 159 311 159 Q338 164 351 148 Q373 130 380 132
Q410 164 440 163 Q457 159 481 171 Q518 193 543 206
Q579 237 617 250 L 642 307 653 341 Q630 346 636 379
Q624 397 626 415 Q615 427 617 450 Q598 465 605 493
L 599 513 Q565 513 553 543 Q537 541 525 556 Q489 534 477 574
Q458 574 445 584 Q439 556 407 553 Q371 542 356 594
L 322 595 Q300 568 278 593 Q269 568 230 577 Q225 569 192 561
Q199 538 182 526 Q193 471 147 476 Q144 451 132 444
Q135 411 121 400 Q130 372 121 356 Q133 336 121 320
Q133 308 126 280 Q149 313 135 338 Q139 378 180 363
Q203 343 180 317 Q151 318 157 296 Q150 282 137 274 Q154 261 149 230`.replace(/\bL\b/g,'')
module.exports=function west(mid,y,R){
 layer('qilin')
 const scale=R/365
 const point=(a,b,h)=>[-7.37+h,y+(396-b)*scale,mid+(377-a)*scale]
 const plate={width:765,height:789,paint:'jadeLion',project:point}
 const ring=Array.from({length:144},(_,i)=>[377+308*cos(i*PI/72),396+308*sin(i*PI/72)])
 carving({...plate,loops:[ring,cloudEdge],lip:.025,bevel:20,step:4.7,inset:2.3,uvInset:9,
  depth:(a,b)=>.104+.018*cos(.05*a)*sin(.062*b)})
 const bump=(x,y)=>exp(-x*x-y*y)
 carving({...plate,loops:[beast,knee],lip:.012,step:3.1,inset:1.3,uvInset:2.4,bevel:25,
  depth:(a,b)=>.051+.078*bump((a-401)/161,(b-404)/83)+.055*bump((a-263)/62,(b-270)/71)+.033*bump((a-453)/52,(b-357)/53)})
 for(const s of [-1,1]){
  // Concentric mouldings and scroll band return into the deep blue reveal.
  const polar=(u,v)=>[377+(296+69*v)*cos(2*PI*u),396+(298+67*v)*sin(2*PI*u)]
  surface((u,v)=>point(...polar(u,v),s*(.147+.031*sin(PI*v)+.012*cos(6*PI*v))),'jadeLion',144,16,
   (u,v)=>{const [a,b]=polar(u,v);return [a/765,b/789]},s<0)
  for(const [r,h,c] of [[296,.159,'a52018'],[312,.179,'dd9b46'],[357,.161,'643026'],[363,.154,'bb792f']])
   rim(point(377,396,h*s),r*scale,.009,c,[0,PI/2,0],120)
  // Two eyes and the rims of the jaw project beyond the enamel.
  orb(point(272,238,.107*s),[.012,.017,.017],'191010')
  orb(point(269,234,.12*s),[.003,.005,.005],'ffe4bf')
 }
 const horn=[[235,236,.076],[241,206,.059],[272,193,.034],[275,163,.023],[274,149,.018],[286,131,.014],[289,116,.007]]
 path(horn.map(row=>point(...row)),[.028,.021,.017,.015,.013,.012,.003],'b32529',9,4)
 for(const t of [-1,1])path(horn.map(([a,b,h],i)=>point(a-3,b,h+t*(.021-i*.0026))),[.006,.005,.004,.003,.003,.002,.001],'ff8c6f',6,3)
 surface((u,v)=>point(377+296*cos(u*PI*2),396+296*sin(u*PI*2),.315*(v-.5)),'075a82',120,1)
 // Pearl, nested into the scalloped clouds.
 surface((u,v)=>point(384+38*cos(2*PI*u)*sin(PI*v),157-36*cos(PI*v),.098*sin(2*PI*u)*sin(PI*v)),'jadeLion',48,18,
  (u,v)=>[(384+38*cos(2*PI*u)*sin(PI*v))/765,(157-36*cos(PI*v))/789],true)
 layer('west')
 // Continue the painted mountain and river across the two oblique surveys.
 // Boundaries run along the peaks and river bank, clear of the aperture.
 const boundaries=[
  [[25,249,427],[49,232,502],[68,232,527],[91,230,546],[139,245,574],[170,249,591],[209,215,612],[226,214,593]],
  [[500,184,560],[533,167,582],[575,179,587],[604,172,590],[634,137,640],[668,199,639],[690,204,631],[717,186,632]]
 ]
 for(const rows of boundaries){
  const span=(u,v)=>{
   const n=v*(rows.length-1),j=Math.min(rows.length-2,Math.floor(n))
   const [py,left,right]=rows[j].map((p,i)=>p+(rows[j+1][i]-p)*(n-j))
   const px=left+(right-left)*u
   const a=(px-374)/222
   const b=py<370?1.49*(370-py)/345:-1.49*(py-370)/347
   const edge=Math.sqrt(Math.max(0,.99-a*a))
   return [a,Math.sign(b)*Math.max(edge,Math.abs(b))]
  }
  surface((u,v)=>{
   const [a,b]=span(u,v)
   return [-7.233,y+b,mid-a]
  },'peaks',76,rows.length-1,(u,v)=>{
   const [a,b]=span(u,v)
   return [(180+111*a)/319,(177.5-(b>0?115.8:116.45)*b)/359]
  },true)
 }
}
