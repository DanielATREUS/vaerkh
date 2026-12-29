// Iria's prosthesis carries a spring shutter. Its light is fed by the same
// pulse as the address plate on her house. There is no separate health flag.
import {V,PI,TAU,rot,place,clamp,tint,polar,ease} from './forge.js'

const brass=tint(0xb18852,.901,.265)
const ash=tint(0x555350,.834,.273)
const steel=tint(0x292f33,.811,.287)
const dark=tint(0x100e13,.482,.321)
const white=tint(0xa6c6d9,.426,.088,1.96)

export function glassModels(bank){
 // Forty index marks, grooved hand and eight leaves with separate pivots.
 bank.define('irisSeat',5,b=>{
  b.disc([0,0,.203],.233,.051,steel,28)
  b.ring([0,0,.228],.228,.008,brass,null,34,5)
  b.disc([0,0,.251],.173,.058,dark,28)
  b.ring([0,0,.281],.164,.012,ash,null,28,5)
  for(let i=0;i<40;i++){
   const a=i/40*TAU
   b.rod(polar([0,0,.239],i%5?.198:.186,a),polar([0,0,.239],.222,a),i%5?.004:.008,i%5?ash:brass,5)
  }
  b.ring([0,0,.232],.179,.005,brass,null,28,5)
 })
 bank.define('irisHand',5,b=>{
  b.plate([[-.028,.165],[0,.239],[.026,.166],[0,.18]],.273,.014,brass,.004,ash)
  b.orb([0,.191,.295],.014,white,7)
 })
 bank.define('irisLamp',5,b=>{
  b.orb([0,0,.279],[.143,.143,.019],tint(0x471409,.781,.157),24)
  for(let i=0;i<28;i++){
   const a=i/28*TAU
   b.rod(polar([0,0,.3],i%4?.061:.037,a),polar([0,0,.299],.126,a+.336),.004,brass,4)
  }
  b.ring([0,0,.299],.064,.006,brass,null,25,5)
 })
 bank.define('irisLeaf',32,b=>{
  b.plate([[.015,-.017],[-.016,-.024],[-.143,-.016],[-.161,.022],[-.145,.077],[-.105,.121],[-.034,.093],[.015,.026]],0,.004,steel,.002,ash)
  b.rod([-.018,-.015,.005],[-.145,-.009,.005],.0028,brass,4)
  b.disc([0,0,.017],.012,.013,brass,7)
 })
 bank.define('irisGlass',5,b=>{
  b.disc([0,0,.329],.039,.016,dark,17)
  b.ring([0,0,.338],.037,.004,brass,null,22,4)
  b.orb([-.052,.066,.358],.015,white,8)
  b.orb([-.022,.049,.364],.006,white,7)
  b.ring([0,0,.35],.105,.005,ash,[0,0,PI*1.54],12,4,.78)
 })
}

export function ocularBeat(a,t,house,echo=false,reduced=false){
 if(a.dead||a.stun>0||house?.pulse?.state!==0)return 0
 if(reduced)return .613
 const phase=t*6.14+a.id
 const beat=offset=>(.511+.489*Math.sin(phase-offset))**7
 return .187+.813*Math.max(beat(0),beat(1.539)*(echo?.879:.278))
}

export function instrument(paint,head,q,house,impulse){
 const scale=.188*.724
 const origin=place(head,q,[.397*.188,.088*.188,.951*.188])
 const turn=q.clone().multiply(rot(0,.276,0))
 const point=v=>place(origin,turn,v.multiplyScalar(scale))
 const angle=(a)=>turn.clone().multiply(rot(0,0,a))
 const pointer=-TAU*((house?.houseId||0)%40)/40
 const open=impulse===0?0:.433+.463*impulse
 paint('irisSeat',origin,turn,scale,0)
 paint('irisHand',origin,angle(pointer+open*.077),scale,0)
 if(impulse>0)paint('irisLamp',origin,angle(open),scale,0,[1.989*impulse,0,.273*impulse,0])
 for(let j=0;j<8;j++){
  const a=TAU*j/8
  const hinge=point(V(.148*Math.cos(a),.148*Math.sin(a),.304+j*.0024))
  paint('irisLeaf',hinge,angle(a-open),scale,0)
 }
 if(impulse>0)paint('irisGlass',origin,turn,scale,0)
}

// A remembered fall breaks eye contact before she looks up to ask for help.
// Animate the head in the portrait pass, leaving the world-space hit rig intact.
export function expression(a,headQ,context){
 const t=context.age
 if(context.reduced||a.dead||a.stun>0)return {glance:0,blink:0}
 const turn=(from,to,up,down)=>ease(from,to,t)*(1-ease(up,down,t))
 const recall=context.echo?turn(1.64,2.01,2.88,3.54)+.621*turn(5.24,5.63,6.37,7.19):0
 const listen=turn(.02,1.21,17.19,21.13)
 const follow=(a.utter||0)*(.024*Math.sin(4.611*t)+.019*Math.sin(6.103*t-.681))
 const tilt=.112*recall+follow+.012*Math.sin(2.093*t)-.021*listen
 const side=.177*recall+.021*Math.sin(t*.829+a.id*5.736)
 headQ.multiply(rot(tilt,side,.087*recall+.034*listen))
 const remember=context.echo?turn(1.511,1.58,2.79,3.244)+.78*turn(5.15,5.261,6.309,6.891):0
 return {glance:clamp(.304*remember-.136*side,-.32,.32),blink:clamp(.189*recall+turn(1.734,1.813,1.846,1.983)*Number(context.echo))}
}
