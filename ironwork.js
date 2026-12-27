// Ironwork and joinery along the Street of Salt, made at metre scale.
import {V,P,PI,TAU,rot,place,vec,tint,random,polar,mix,clamp} from './forge.js'
import {form,patch,ridge} from './anatomy.js'
const sides=[-1,1]
const bronze=tint(0x865932,.81,.328),rim=tint(0xc19356,.832,.323),iron=tint(0x44484c,.837,.371),night=tint(0x161b1f,.691,.416)
const red=tint(0x631013,.413,.264),satin=tint(0x521a1b,.169,.631,-1.165),wine=tint(0x351214,.198,.773,-1.165),wood=tint(0x47372e,.209,.71,-.581)
const gold=tint(0xff9f49,.123,.241,3.588),ice=tint(0x3da9b2,.221,.378,2.411),bone=tint(0xb69b77,.243,.571,-.71),oak=tint(0x553321,.112,.724,-.581)
const ornate=tint(0x393e3d,.491,.561,.044),amber=tint(0xa34b15,.22,.511,.677),smoke=tint(0x293535,.738,.49)
const flame=tint(0xffab5f,.037,.259,7.049),wax=tint(0xc09a65,.16,.44),spent=tint(0x887353,.147,.56)
export function coffer(b){
 const r=random(8455)
 b.block([0,-.093,0],[.998,.511,.807],night,.032,iron)
 for(let s of sides){
  b.box([s*.491,-.093,0],[.078,.419,.791],oak)
  for(let i=0;i<5;i++){
   let x=(i-2)*.191
   b.box([x,-.097,s*.401],[.18,.419,.052+r()*.027],i%2?wood:oak,[0,0,(r()-.5)*.021])
  }
  for(const sign of sides){
   b.box([s*.457,-.341,0],[.149,.054,.865],night)
   b.box([0,sign*.212-.083,s*.417],[1.067,.069,.061],bronze)
   b.box([0,sign*.242-.079,s*.436],[1.068,.011,.029],rim)
   b.box([s*.336,-.121,sign*.445],[.091,.452,.044],night)
   for(let j=0;j<4;j++)b.disc([s*.336,j*.114-.252,sign*.464],.018,.023,j%2?bronze:rim,7)
   b.box([s*.483,-.103,sign*.398],[.092,.452,.136],iron)
   b.rod([s*.472,-.331,sign*.421],[s*.476,.115,sign*.421],.073,night,7,.061)
  }
  b.ring([s*.547,-.073,0],.113,.019,bronze,[0,PI*.5,0],16,5)
  b.rod([s*.531,.014,0],[s*.556,.014,0],.053,iron,9)
 }
 const arch=(x,a,d=0)=>V(x,.111+(.283+d)*Math.sin(a),(.416+d)*Math.cos(a))
 const at=(u,v)=>arch((u-.5)*1.018,v*PI)
 patch(b,4,12,at,(u,v)=>v>.41&&v<.6?oak:wood,false)
 for(let i=0;i<8;i++){
  const t=(i+.5)*PI/8
  b.rod(arch(-.518,t),arch(.518,t),.009,night,5)
 }
 for(let x of [-.491,-.338,.338,.491]){
  b.tube(Array.from({length:13},(_,j)=>arch(x,j*PI/12)),.047,night,14,7)
  b.tube(Array.from({length:13},(_,j)=>arch(x,j*PI/12,.041)),.009,bronze,14,5)
  for(let j=0;j<7;j++)b.orb(arch(x,j*PI/6,.046),.014,rim,6)
 }
 for(let s of sides){
  for(let i=0;i<12;i++){
   b.face([arch(.51*s,i*PI/12),arch(.51*s,(i+1)*PI/12),[s*.51,.098,0]],wood)
  }
  b.node([0,0,0],[0,s<0?PI:0,0],1,k=>{
   k.plate([[-.082,.222],[.082,.222],[.088,.123],[.161,.062],[.121,-.117],[0,-.221],[-.121,-.117],[-.161,.062],[-.088,.123]],.436,.071,iron,.024,bronze)
   k.gear([0,.003,.484],.103,.026,bronze,13)
   k.disc([0,0,.512],.077,.037,night,14)
   k.ring([0,.006,.531],.054,.009,rim,null,12,5)
   k.disc([0,.021,.531],.026,.018,gold,9)
   k.plate([[0,.024],[.021,-.049],[-.021,-.049]],.537,.013,gold,.002,amber)
  })
 }
 b.tube([[.027,-.116,.439],[.137,-.183,.495],[.162,-.242,.458],[.27,-.128,.439]],.008,bronze,14,5)
 b.disc([.17,-.193,.479],.059,.024,red,9)
 b.box([.17,-.19,.497],[.041,.041,.013],rim,[0,0,.785])
}
export function awning(b){
 const point=(u,v,d=0)=>{
  let w=(u-.5)*4.219,h=Math.cos(6*TAU*u+.187*v)
  let x=w+.018*Math.sin(16*u+v)
  let y=.239-.403*v-.172*Math.sin(PI*v)+(.047*h+.017*Math.sin(u*TAU*15+v*1.871))*(.371+.629*v)+d
  let z=(v-.5)*2.918
  return V(x,y,z)
 }
 for(let i=0;i<12;i++){
  const base=(u,v)=>point((u+i)/12,v)
  patch(b,6,9,base,i%3?satin:wine,false)
  let line=Array.from({length:11},(_,j)=>base(0,j/10))
  b.tube(line,.012,i%3===0?bronze:wine,10,5)
  const tassel=(u,t)=>{
   let p=base(u,1)
   p.y-=t*(.266+.268*Math.sin(u*PI)+.061*Math.cos(i*1.611)+.042*Math.cos(i*.736+u*7))
   p.x+=.048*t*Math.sin(i+u*PI)
   p.z+=.04*Math.sin(i*.736+u*PI*1.8)*t+.027*Math.sin(t*7)
   return p
  }
  patch(b,10,7,tassel,i%3?satin:wine,false)
  for(let v of [.873,.992]){
   let curl=Array.from({length:12},(_,j)=>tassel(j/11,v))
   b.tube(curl,.008,v<.9?bronze:night,14,5)
  }
  let end=tassel(.5,1)
  b.orb(end,[.013,.044,.014],rim,7)
  if(i%3===0)b.ring(tassel(.51,.413),.079,.009,bronze,null,12,4)
 }
 for(let z of sides)b.box([0,.016-z*.215,z*1.46],[4.28,.071,.089],P.iron)
 for(let s of sides){
  b.tube([[s*1.927,.016,-1.351],[s*1.921,-.287,-.834],[s*1.921,-.319,1.444]],.035,bronze,12,6)
  b.rod([s*1.911,-.831,1.312],[s*1.911,-.219,1.461],.036,night,9)
 }
}
export function incense(b){
 const r=random(867464)
 b.rod([0,0,0],[0,.089,0],.456,night,17,.549)
 b.rod([0,.087,0],[0,.142,0],.501,iron,16,.516)
 b.ring([0,.132,0],.515,.024,bronze,[PI*.5,0,0],21,5)
 b.ring([0,.051,0],.493,.011,rim,[PI*.5,0,0],21,5)
 b.rod([0,.121,0],[0,.157,0],.477,spent,17,.445)
 for(let i=0;i<17;i++){
  const a=i/17*TAU+1.6,d=i<11?.377:i<16?.199:0
  let x=d*Math.sin(a),z=d*.889*Math.cos(a),h=.174+r()*.474+(1-d)*.129
  let s=.037+r()*.038,c=i%3?wax:spent
  b.rod([x,.142,z],[x,h+.044,z],s,c,10,s*.979)
  b.ring([x,h+.043,z],s*.981,.008,c,[PI*.5,0,0],10,4)
  b.orb([x,.167,z],[s*1.48,.027,s*1.29],c,6)
  for(let j=0;j<3;j++){
   let u=a+j*2.166,k=x+Math.sin(u)*s,l=z+Math.cos(u)*s
   b.orb([k,h+.028,l],[.021,.026,.021],c,6)
   b.rod([k,h+.023,l],[k,h-.026-.147*r(),l],.014,c,5,.004)
  }
  b.rod([x,h+.036,z],[x,h+.09,z],.005,night,5)
  if(i%7!==0){
   b.orb([x,h+.096,z],[.026,.049,.024],flame,7)
   b.rod([x,h+.093,z],[x+.026+(r()-.4)*.042,h+.172+.036*r(),z],.024,gold,7,.001)
   b.orb([x,h+.09,z],[.016,.031,.023],P.pale,7)
  }
 }
}
export function standard(b){
 // Black cast iron and etched mercury glass. A continuous cast foot and a copper cage.
 const points=[[0,.216],[.056,.226],[.087,.153],[.283,.166],[.49,.082],[.831,.091],[1.11,.064],[2.272,.052],[2.327,.094],[2.581,.076],[2.661,.143],[2.733,.072],[2.769,.193]]
 for(let j=1;j<points.length;j++){
  const [a,x]=points[j-1],[h,z]=points[j]
  b.rod([0,a,0],[0,h,0],x,j%3===0?bronze:night,10,z)
  b.rod([0,h-.021,0],[0,h,0],z+.013,iron,11)
 }
 for(let i=0;i<6;i++){
  const a=i*TAU/6
  b.node([0,0,0],[0,a,0],1,k=>{
   k.rod([0,.281,.119],[0,2.319,.042],.017,iron,6,.007)
   k.tube([[0,2.247,.052],[0,2.51,.132],[0,2.688,.258],[0,2.891,.226]],.017,bronze,13,6)
   for(let j=0;j<2;j++)k.tube([[0,2.26,.051],[0,2.44+j*.057,.091],[0,2.41+j*.057,.146],[0,2.37+j*.057,.134]],.011,j?night:bronze,8,5,.002)
   k.rod([0,2.874,.181],[0,3.418,.197],.021,iron,7,.011)
   k.rod([0,2.827,.192],[0,2.949,.189],.029,rim,6,.016)
   k.ring([0,3.314,.176],.069,.008,night,[0,PI/6,0],12,4)
   k.rod([0,3.44,.267],[0,3.709,.068],.021,bronze,6,.011)
   k.rod([0,3.37,.239],[0,3.551,.292],.022,night,6,.001)
  })
 }
 b.rod([0,2.749,0],[0,2.886,0],.117,iron,9,.208)
 b.rod([0,2.877,0],[0,3.396,0],.152,tint(0xff8939,.117,.287,4.116),12,.146)
 b.rod([0,3.398,0],[0,3.68,0],.273,night,12,.06)
 for(let y of [2.841,2.901,3.251,3.398,3.443])b.ring([0,y,0],y>3.32?.223:.177,.017,y>3.29?bronze:night,[PI*.5,0,0],16,5)
 b.orb([0,3.719,0],.071,bronze,11)
 b.rod([0,3.703,0],[0,3.912,0],.062,iron,8,.001)
}

