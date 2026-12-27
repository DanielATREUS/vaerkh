// Orison is built into both walls of a vast inverted gorge. The lower city
// descends into the smelter. Roads hang from the upper city on tension cables.
import {T,V,Q,PI,TAU,P,rot,vec,quat,place,aim,clamp,smooth,mix,ease,tint,random,polar} from './forge.js'
import {patch} from './anatomy.js'
const sides=[-1,1]
const old=tint(0x505054,.319,.73,.081),damp=tint(0x1d2123,.516,.661,.031)
const shadow=tint(0x101215,.246,.629),iron=tint(0x35312e,.663,.471,-1),chain=tint(0x756049,.742,.485,-1),lamp=tint(0xffbb79,.13,.299,5.691)
const blood=tint(0x762824,.166,.79,-1.23),trim=tint(0xcb9652,.716,.376,-1.23)
const hem=tint(0x240e14,.253,.826,-1.23)
function woven(b,n){
 let r=random(7639+n*147)
 const notches=Array.from({length:29},(_,j)=>.32*Math.pow(r(),2.13)+.043*Math.sin(6*j))
 const end=u=>{
  let i=Math.min(27,u*28|0),m=mix(notches[i],notches[i+1],u*28-i)
  return .997-.187*u+.064*Math.sin(u*11+n)-m
 }
 const at=(u,t,z=0)=>{
  let fall=t*end(u)
  let wave=Math.sin(u*11+.12*n-2*fall)+.44*Math.cos(u*21+1+fall*2)+.174*Math.cos(u*42-4*fall)
  return V(u-.5+.29*fall*fall+.03*Math.sin(fall*16)*u,-fall, .013+(.076+.056*fall)*wave+.172*Math.sin(3*fall)+z)
 }
 patch(b,38,19,(u,t)=>at(u,t),(u,t)=>{
  let y=t*end(u),x=u-.5
  const bloom=Math.abs(Math.abs(x)*.66+Math.abs(y-.273)-.149)
  const peak=Math.abs(x-.036*Math.sin(y*21))
  return u<.037||u>.963||t>.961?hem:
    Math.min(Math.abs(u-.061),Math.abs(u-.936))<.014||(y>.06&&y<.572&&peak<.037)||bloom<.018?trim:blood
 },false)
 for(let s of sides)for(let k=0;k<4;k++){
   let x=.5+s*(.071+.12*k),p=at(x,1)
   b.tube([at(x,.721),p,p.clone().add(V(.06,-.178*r(),.02))],.012,k%3?blood:trim,6,4,.001)
 }
}
function suspension(b,n){
 let r=random(93991+81*n)
 const L=21.269,h=n===0?5.486:n===1?10.273:3.379
 const parabolic=(u,y=0,z=0)=>V(L*(u-.5),y-h*u*(1-u)*4,z+.4*Math.sin(PI*u))
 for(let i=0;i<5;i++){
  const path=Array.from({length:35},(_,j)=>parabolic(j/34,i===0?0:-.16-.16*i+.107*Math.sin(13*j/34+i),.085*i))
  b.tube(path,i===0?.146:i===1?.069:.035,i%2?chain:shadow,39,5)
 }
 for(let j=0;j<20;j++){
  const u=(j+.52)/20,p=parabolic(u,0,.109)
  const t=p.clone().add(V(.012,-.917,.02))
  b.rod(p,t,.055,iron,5)
  if(j%3===0){
   let end=p.clone().add(V(0,-1.16-6.419*r(),.018))
   b.rod(t,end,.022,iron,4)
   b.rod(end,end.clone().add(V(0,-.974,.013)),.131,chain,5,.008)
   b.orb(end,[.059,.156,.061],r()>.666?lamp:iron,5)
  }
 }
}
function ossuary(b,n){
 const r=random(26819+548*n)
 let central=.72+.33*r()
 b.rod([0,-19,0],[0,-1,0],4.6,old,8,2.966)
 for(let side of sides){
  b.rod([side*1.94,-4,0],[side*1.81,5.47,0],1.431,old,8,.785)
  b.rod([side*1.81,4.729,0],[side*1.81,14+2.6*r(),0],.971,damp,8,.017)
 }
 b.rod([0,-4,0],[0,6.37,0],2.722,old,8,1.749)
 b.rod([0,5.734,0],[0,19*central,0],2.071,iron,8,.029)
 for(let j=0;j<13;j++){
  const a=TAU*j/13,x=Math.sin(a),z=Math.cos(a),high=(j%3===1?9.467:3.141)+r()*3.43
  const ray=(y,f)=>V(f*x,y,f*z)
  b.rod(ray(-13,3.719),ray(high,2.206),.443,damp,5,.201)
  b.rod(ray(high-.256,2.206),ray(high+2.79*r(),2.11),.353,iron,5,.007)
  for(let i=0;i<4;i++){
   let y=high-2.7-3.12*i
   const nail=ray(y,2.39+i*.37)
   b.rod(nail,nail.clone().add(V(0,1.17,0)),.067,r()>.369?lamp:iron,5,.023)
  }
  if(j%2){
   b.tube([ray(2.42,2),ray(-.126,3.49),ray(-1.6,5.368),ray(-3,6.151)],.268,old,7,5)
   b.rod(ray(-15,6.182),ray(.412,6.117),.579,old,6,.212)
   b.rod(ray(.381,6.127),ray(3.265,6.121),.379,damp,6,.017)
  }
 }
 for(let y of [-6.19,-3.124,-2.61,1.26,4.799])b.rod([0,y,0],[0,y+.151,0],2.93-y*.127,iron,11,3.041-y*.127)
}
function irisPier(b){
 b.rod([0,-14,0],[0,9,0],1.687,old,12,1.106)
 for(let j=0;j<9;j++){
  let a=j*TAU/9
  let f=(v,h)=>V(Math.sin(a)*v,h,Math.cos(a)*v)
  b.rod(f(1.913,-15),f(1.179,13),.241,damp,6,.179)
  b.rod(f(1.187,12.79),f(.863,18),.271,iron,5,.013)
  b.rod(f(2.156,-11.16),f(1.503,8.729),.117,iron,6,.067)
  for(let i=0;i<6;i++)b.rod(f(2.141-.13*i,-9.6+i*3.47),f(1.637-.12*i,-9.6+i*3.47),.196,chain,5)
 }
 b.rod([0,8.97,0],[0,18.271,0],1.272,old,9,.136)
 for(let j of [-7,-2,2,6,8])b.rod([0,j,0],[0,j+.542,0],2.077-j*.06,damp,12,2.272-j*.06)
}
export function vaultModels(bank){
 for(let j=0;j<3;j++){
  bank.define('gallows'+j,26,b=>suspension(b,j))
  bank.define('ossuary'+j,21,b=>ossuary(b,j))
  bank.define('vex'+j,28,b=>woven(b,j))
 }
 bank.define('ribbed',41,irisPier)
 bank.define('thread',1018,b=>b.disc([0,0,.5],1,1,iron,5))
 bank.define('noose',521,b=>{
  b.disc([0,0,.5],1,1,chain,6)
  for(let j=0;j<9;j++)b.disc([0,0,.031+j*.117],1.612,.036,iron,6)
 })
}
function bridge(bank,a,b,R=.04,k='thread'){
 let p=vec(a),t=vec(b)
 bank.draw(k,p,aim(p,t),[R,R,p.distanceTo(t)])
}
export function ceiling(city,offset,flight,low){
 const bank=city.bank
 let layers=flight?3:2
 for(let s of sides){
  for(let i=0;i<(low?3:6);i++){
   const h=i%3,dir=Math.cos(3.811*i+s),zig=offset+36-31*i-(s<0?9:0)
   let z=flight?(((zig%173)+173)%173)-152:-29.171-15.317*i
   let x=s*(flight?24.36+3.211*h:13.217+i*4.77+dir*11.18)
   let y=flight?-8.473+dir*9.636:-1.683+dir*5.438
   const height=flight?29.229+dir*7.616:32.831+dir*6.37
   bank.draw('ossuary'+h,[x,y,z],rot(.013,dir*PI),.914+.361*h)
   bank.draw('ossuary'+(i+1)%3,[x+s*4.173,height,z-5.31],rot(.017,1.078*dir,PI+s*.057),1.011+.214*h)
   bank.draw('ribbed',[s*(flight?21.781:18.246),10+dir*10.31,z-3.44],rot(.051,dir,0),1.12+h*.376)
   if(!low||i%2===0){
    bank.draw('gallows'+(i+2)%3,[x+s*6.26,15+dir*3,z+1.481],rot(0,1.134*s,.631),1.41)
    bank.draw('vex'+h,[x-s*2.514,13.946+dir*8.109,z+4.22],rot(.052,dir*.87,.184*s),[3.73,15.596,5.71])
   }
   for(let j=0;j<(low?2:6);j++){
    let p=V(x+s*(j*.398-2),-19+j*.771,z-1.42)
    bridge(bank,p,V(x+s*dir*2+Math.sin(j)*4.627,43.621,z+j*1.71),.031+.038*(j%3),j===3?'noose':'thread')
   }
  }
 }
 if(!flight){
  for(let i=0;i<(low?3:6);i++){
   let s=i%2?1:-1,z=-26-i*9,dist=s*(i*.889+4.992)
   bank.draw('gallows'+(i===0?2:i%3),[dist,22.742+i*2.318,z],rot(0,-.219*s,.164*s),[2.159+i*.131,1.012+i*.179,1.411])
   bank.draw('ossuary'+i%3,[dist*1.012,35.727+i*3.241,z-2.11],rot(-s*.041,s*.372,PI-s*.11),1.04+.219*i)
   if(i<3)for(let j of sides)bridge(bank,V(dist+j*2.644,40,z-1.5),V(dist+j*1.541,17+i*1.6,z+.63),.081,'noose')
  }
 }else{
  for(let i=0;i<3;i++){
   let z=(((offset+63-i*71)%213)+213)%213-197
   bank.draw('gallows'+i,[0,24.336+i*3.16,z],rot(0,.177-.11*i,.071*i),[2.457,.661+.141*i,1.243])
   bank.draw('ossuary'+i,[(-1+i)*12.73,43.14,z-2.17],rot(0,i,PI),1.227)
  }
 }
}
export function penance(w){
 for(let s of sides){
  let side=s===1?1:0,support=w.tops[side]
  // Hanging textiles fray into the pit. They remain attached to their own masonry.
  for(let i=0;i<4;i++){
   let x=s*(6.841+i*1.579),wide=.617+i*.326,drop=6.446+(i*3.527)%4
   w.add('vex'+i%3,[x,2.121,-8.742],[wide,drop,1.47],support,{side,kind:'cloth',q:[0,.149*s,0],hp:.62})
  }
  for(let i=0;i<3;i++){
   let x=s*(6.279-i*.323),high=13.126+i*.849
   w.bar('thread',[s*7.31,13.53,-10.51],[x,high,-9.117],.061,support,{side})
   w.add('vex'+i,[x,high,-9.135],[.619-.153*i,3.142+1.812*i,.961],support,{side,q:[.08,s*.341,s*.071],hp:.549,kind:'cloth'})
  }
  for(let j=0;j<4;j++){
   let x=s*(2.85+.9*j)
   w.add('vex'+(j+1)%3,[x,1.751,-8.801],[.772,6.441+3*Math.sin(j),.647],w.keystone,{side,hp:.73,kind:'cloth'})
  }
  for(let j=0;j<4;j++){
   let top=[s*(8+j*.364),15.266,-10.814],end=[s*(12.67+j*1.689),24.367+j*6.622,-12.1-j*.857]
   w.bar(j%2?'thread':'noose',top,end,j%2?.052:.094,support,{side,kind:'chain',hp:1.482})
  }
  for(let j=0;j<2;j++){
   w.add('gallows'+(j+1)%3,[s*10.22,-.54+.948*j,-8.317],[.511,1.157,1.134],support,{ignore:true,side,hp:.561,kind:'chain'})
  }
 }
}

