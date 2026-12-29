// Clockwork of the borrowed second. Two open escapements turn independently
// around the arrested cuirass. All dimensions below are in metres.
import {V,P,rot,PI,TAU,clamp,smooth,polar,place} from './forge.js'
import {gold,cyan,white} from './effects.js'
const brass=[1.93,.89,.247],mist=[.283,1.171,1.62],z=[0,0,0]
export function clockMoulds(bank){
 if(bank.pools.has('minuteWheel'))return
 bank.define('minuteWheel',1,b=>{
  b.ring(z,.892,.0083,P.bronze,null,120)
  b.ring(z,.936,.0043,P.edge,null,120)
  for(let i=0;i<60;i++){
   const k=i/60*TAU,major=i%5===0,quarter=i%15===0
   const len=quarter?.142:major?.083:.034
   b.box(polar(z,.914-len*.5,k,.006),[len,major?.019:.008,.014],major?P.gold:P.brass,[0,0,k])
   if(major){
    b.disc(polar(z,.938,k,.012),.019,.022,P.gun,10)
    b.disc(polar(z,.938,k,.026),.009,.007,P.pale,8)
    for(let d of [-1,1])b.rod(polar(z,.931,k+d*.047,.009),polar(z,.993,k,.014),.007,P.edge,5,.004)
    b.ring(z,.993,.0047,P.pale,[0,0,k+.107],12,4,.307)
   }
   if(quarter)b.box(polar(z,.821,k,.023),[.041,.041,.018],P.hot,[0,0,k+.7854])
  }
 })
 bank.define('regulator',2,b=>{
  for(let sign of [0,PI]){
   for(let j=0;j<3;j++)
    b.ring(z,.778+j*.037,.005,j===1?P.aqua:P.silver,[0,0,sign+.23+j*.096],38,5,2.1-.143*j)
   for(let i=0;i<4;i++){
    const a=sign+.61+i*.485
    b.rod(polar(z,.749,a,.01),polar(z,.881,a,.01),.007,P.bronze,7)
    b.disc(polar(z,.815,a,.02),.026,.018,P.copper,9)
    b.disc(polar(z,.815,a,.032),.011,.008,P.ice,7)
   }
  }
 })
 bank.define('ratchet',2,b=>{
  b.gear(z,.132,.029,P.bronze,19,null,false)
  b.ring(z,.099,.009,P.gold,null,29)
  b.disc(z,.037,.044,P.gun,13)
  b.disc([0,0,.029],.017,.02,P.hot,7)
  for(let i=0;i<6;i++)b.rod([0,0,0],polar(z,.103,i*PI/3,0),.011,P.brass,5,.0067)
 })
}
export function drawEscapement(r){
 const g=r.g,slot=r.suspended,a=r.actors[slot.id],fx=g.fx
 const age=slot.time,u=clamp(age/slot.limit),t=g.reduced?0:age
 const alive=g.reduced?1:smooth(age/.318),turn=PI/2-u*TAU
 const at=V(a.x,a.y+1.273,a.z),cam=g.view.camera,base=cam.quaternion.clone()
 const frame=base.clone().multiply(rot(.081,.096,-.211*t))
 const away=at.clone().sub(cam.position).normalize()
 const hub=at.clone().addScaledVector(away,.394)
 const size=alive*.958
 if(size>.02){
  g.bank.draw('minuteWheel',hub,frame,size)
  g.bank.draw('regulator',hub,base.clone().multiply(rot(.69+.19*Math.sin(t*.96),-.35,.412*t)),size)
  g.bank.draw('regulator',hub,base.clone().multiply(rot(-.494,.541,-.361*t)),size*1.044)
  for(let sign of [-1,1]){
   const pin=place(hub,frame,polar(z,.903*size,sign===1?.37:PI+.37,.071))
   g.bank.draw('ratchet',pin,frame.clone().multiply(rot(0,0,t*sign*1.88)),size)
   fx.glow(pin,.269,gold,.47)
  }
  const front=base.clone().multiply(rot(.081,.096,0))
  const p=place(hub,front,polar(z,.974*size,turn,.057))
  const q=place(hub,front,polar(z,.781*size,turn,.037))
  fx.line(q,p,.034,gold,1.329);fx.dot(p,.051,gold,1.23);fx.glow(p,.41,gold,1.14)
  const total=g.q?103:55
  for(let i=0;i<total;i++){
   const k=i/total,ang=TAU*k-t*.147,rad=size*(.944+.061*Math.cos(8*ang+t*.41))
   const spot=place(hub,base,polar(z,rad,ang,.224*Math.cos(ang*3+t*.627)))
   const point=place(hub,base,polar(z,rad,ang+.016+.033*Math.pow(Math.sin(k*57+t),2),.224*Math.cos(ang*3+t*.627)))
   fx.line(spot,point,.0051,i%3?mist:brass,.59+.471*Math.cos(t*2.39+k*127))
   if(i%5===0)fx.glow(spot,.101,i%2?gold:cyan,.149)
  }
 }
 // This is the trajectory that actually happened, including a rebound.
 const path=slot.path
 for(let i=1;i<path.length;i++){
  const k=i/path.length,weight=.43+.357*Math.cos(17*k+4.17*t)
  fx.line(path[i-1],path[i],.019,brass,weight)
  if(i%4===0)fx.dot(path[i],.026,white,weight)
 }
 g.view.post.reversal.value=g.reduced?.12:.35
 g.view.lamp('C',hub.clone().add(V(0,1.51,.203)),4.479,V(.14,.711,1.471))
}

