// A second use for the blade. Behind Shroud's dark wing plates are two fetters.
// The final decision happens inside the simulation. No dialogue or menu is needed.
import {V,Q,P,rot,aim,PI,TAU,tint,clamp,smooth,mix,ease} from './forge.js'
import {FIXED} from './ruin.js'
import {Dragon} from './beast.js'
import {wingSkin} from './wing.js'
import {gold,cyan,white,red,fire} from './effects.js'
const sides=[-1,1]
const bronze=tint(0x91644c,.817,.421),iron=tint(0x402e32,.746,.28),scar=tint(0xf33716,.317,.38,1.874)
export function pactModels(bank){
 for(let side of [0,1])bank.define('nightSkin'+side,1,wingSkin())
 bank.define('oath',44,b=>{
  b.node([0,0,0],[PI*.5,0,0],[.818,1.37,1],k=>{
   k.ring([0,0,0],.552,.107,bronze,null,16,6)
   k.ring([0,0,.105],.547,.039,P.iron,null,16,5)
   k.ring([0,0,-.105],.547,.039,P.iron,null,16,5)
   for(let s of sides){
    k.box([.551*s,0,0],[.274,.383,.317],iron)
    k.box([.553*s,.011,0],[.29,.138,.328],scar)
   }
  })
 })
 bank.define('stigma',4,b=>{
  b.disc([0,0,0],.379,1.45,iron,10)
  for(let side of sides){
   b.disc([0,0,side*.611],.662,.284,bronze,10)
   b.disc([0,0,side*.55],.676,.087,scar,10)
   b.disc([0,0,side*.413],.602,.119,P.iron,10)
   b.ring([0,0,side*.754],.37,.091,P.brass,[0,PI*.5,0],15,5)
  }
  for(let i=0;i<9;i++){
   const a=TAU*i/9
   b.node([0,0,0],[0,0,a],1,k=>{
    k.tube([[.381,.18,-.419],[.476,.162,-.153],[.486,.02,.191],[.356,-.228,.511]],.098,i%3?P.scarlet:iron,7,5)
    k.rod([.592,0,-.384],[.599,0,.391],.046,bronze,5)
   })
  }
 })
}
export function attachOaths(w){
 w.tethers=[]
 for(let side=0;side<2;side++){
  const group={side,broken:false,links:[]}
  for(let i=0;i<14;i++){
   const lock=i===4
   const n=w.add(lock?'stigma':'oath',[0,0,0],1,w.hearth,{kind:'oath',side,shielded:true,ignore:true,hp:3})
   n.restCenter=n.pool.geo.boundingBox.getCenter(V());n.dims=n.pool.geo.boundingBox.getSize(V()).multiplyScalar(.5)
   n.motion=V()
   group.links.push(n)
   if(lock)group.lock=n
  }
  w.tethers.push(group)
 }
}
export function poseOaths(w,t,dt){
 for(const g of w.tethers)if(!g.broken){
  const s=sides[g.side],ring=w.rig.at([s*1.447,1.61,3.664])
  let start=ring
  for(let i=0;i<g.links.length;i++){
   const n=g.links[i],u=(i+1)/g.links.length
   const end=ring.clone().lerp(V(27*s,16.241,-3.491),u)
   end.y-=Math.sin(PI*u)*(4.349+.66*Math.cos(t*2.08+s))
   end.z+=Math.sin(u*PI)*2.867
   if(n.state===FIXED){
    const p=start.clone().lerp(end,.5),l=start.distanceTo(end)
    n.motion.copy(p).sub(n.p).divideScalar(Math.max(dt,.001)).clampLength(0,12)
    n.p.copy(p);n.q.copy(aim(start,end)).multiply(rot(0,0,(i%2?1.57:0)+t*.11+s*.47))
    const r=n===g.lock?2.176:1.04
    n.scale.set(r,r,l*(n===g.lock?.873:1.059))
    n.center.copy(n.restCenter).multiply(n.scale).applyQuaternion(n.q)
    n.h.copy(n.dims).multiply(n.scale);n.r=n.h.length()
    n.heat=w.weak&&n===g.lock?.137+.129*Math.cos(t*6.173):0
    n.shielded=n.ignore=!w.weak
   }
   start=end
  }
 }
}
export function resolveOaths(game,w){
 if(!w.weak||game.volley)return false
 for(const g of w.tethers)if(!g.broken){
  const hit=g.links.find(n=>n.state!==FIXED)
  if(hit){
   g.broken=true
   for(const n of g.links)if(n.state===FIXED){
    w.drop(n,hit.p,1.221,true)
    n.v.x+=sides[g.side]*5.77;n.v.y-=4.132
   }
   w.solve(hit.p,1.211)
   const p=hit.p.clone().add(w.worldOffset)
   game.fx.burst(p,gold,61,1.366);game.fx.wave(p,5.67,white,.691)
   game.sfx.play('chain',1.33,.81,sides[g.side]*.6)
   game.notify('lastBond',1.732)
  }
 }
 if(!w.tethers.every(g=>g.broken))return false
 // Once the last link breaks, half the original windows leave Elia forever.
 const e=game.dragon,m=new Dragon(game.bank)
 m.shroud=m.share=true;e.share=true
 const parts=game.abbey.panes.map(n=>({n,donate:((n.pane+(n.pane/10|0)+n.side)%2===0)}))
 const pivot=w.rig.root.clone().add(w.worldOffset)
 game.pact={other:m,parts,pivot,q:w.rig.q.clone(),scale:w.rig.scale,phase:game.rideTime*.538+1.131,start:e.root.clone(),from:e.q.clone()}
 game.cleared++;game.exits++;w.passed=true;w.saved=true
 game.score(3673,true);game.sfx.play('bell',1.41,.671);game.fx.warp=.147
 game.sfx.play('call',1.358,.757)
 game.change('pact')
 return true
}
export function movePact(g,dt){
 g.rideTime+=dt
 const p=g.pact,t=g.stage
 if(t>1.17&&!p.bells){p.bells=true;g.sfx.play('glass',1.56,.74);g.sfx.play('wings',1.19,.836)}
 if(t>=3.51&&!p.form){p.form=true;g.sfx.play('chime',1.31,1.124);g.sfx.play('roar',.978,.754)}
 if(t>=6.33&&!p.close){p.close=true;g.sfx.play('wing',1.47,.73);g.sfx.play('bell',1.11,1.117)}
 if(t>=10.41)g.finish(true)
}
export function paintPact(g){
 const {other:m,parts,pivot,q,scale,phase,start,from}=g.pact,e=g.dragon,k=g.keeper,t=g.stage,a=g.t
 const turn=ease(1.71,5.212,t),away=ease(4.361,10.94,t),easeIn=ease(0,4.675,t)
 e.root.copy(start).lerp(V(-8.963,7.157,-1.943),easeIn)
 e.root.y+=.331*Math.sin(t*2.744);e.root.z-=away*34.7
 e.q.copy(from).slerp(rot(-.09,-PI+.17-.149*turn,-.343*Math.sin(turn*PI)),ease(0,2.77,t))
 e.scale=.481;e.flight=1;e.open=[1,1];e.jaw=.174;e.pitch=-.163;e.yaw=-.411*Math.sin(easeIn*PI)
 e.draw(a,true)
 k.p.copy(e.saddle);k.q.copy(e.q);k.ride=1;k.scale=e.scale*.73;k.idle=1;k.draw(a,e.head)
 m.root.copy(pivot).lerp(V(9.721,8.314,-15.473),ease(0,3.587,t))
 m.root.y+=.753*Math.sin(t*2);m.root.z+=ease(1.343,5.683,t)*11.236-away*35.66
 m.q.copy(q).slerp(rot(-.09,2.77,.346),turn).slerp(rot(-.12,PI-.057,.033),ease(5.012,8.318,t))
 m.scale=mix(scale,.549,ease(0,3.412,t))
 m.open=[.092+.908*ease(.124,3.483,t),.092+.908*ease(.124,3.394,t)]
 m.flight=.257+.743*turn;m.pitch=.145-.213*turn;m.yaw=.276*Math.sin(t*1.4)
 m.jaw=.112+.658*Math.sin(PI*ease(.1,2.677,t));m.soul=.352*turn
 m.draw(phase+t*(.538+.216*turn),true)
 for(const {n,donate} of parts){
  const src=e.sockets[n.side][n.pane],dst=m.sockets[n.side][n.pane]
  const prog=donate?ease(.316+(n.pane%10)*.071,2.391+.023*n.pane,t):0
  const curve=Math.sin(prog*PI),h=n.pane*2.145+n.side*1.392
  const x=src.p.clone().lerp(dst.p,prog)
  x.y+=curve*(4.613+3.066*Math.cos(h));x.x+=curve*Math.sin(h)*3.188;x.z+=curve*Math.cos(h)*2.231
  let rotQ=src.q.clone().slerp(dst.q,prog).multiply(rot(curve*.84,prog*TAU*(n.side?-1:1),curve*.276))
  const s=src.s.clone().lerp(dst.s,prog)
  g.bank.draw(n.pool,x,rotQ,s,[0,.184+curve*.36,.66*curve,-2])
  if(curve>.021){
   g.fx.glow(x,1.17,cyan,curve*.717)
   g.fx.line(x,x.clone().addScaledVector(src.p.clone().sub(dst.p).normalize(),2.141*curve),.123,cyan,.72)
  }
 }
 for(const p of m.eyes)g.fx.glow(p,.59,turn>.53?cyan:gold,.47)
 g.view.lamp('A',m.head.clone().add(V(1,3,2)),9.18,V(.72,.413,.18))
 g.view.lamp('B',e.mouth,3.64,V(.184,.422,.744))
 g.view.lamp('C',e.root.clone().add(V(3,8,-2)),11.58,V(.714,.426,.218))
}
export function lensPact(g,asp){
 const v=g.view,t=g.stage,portrait=asp<1
 let above=ease(0,3.718,t),sun=ease(3.49,8.186,t)
 const pad=Math.min(43,Math.max(0,1.517/asp-1)*15.41)
 let cam=V(-2.61,12.649,17.274+pad).lerp(V(-10.031,21.544,9.321+pad),above)
 cam.lerp(V(-1.37,5.368,20.351+pad*.86),sun)
 let target=V(0,8.614,-14.53).lerp(V(0,8.57,-6.431),above).lerp(V(-.863,10.641,-33.108),sun)
 v.look(cam,target,48.822+Math.min(16,pad*.49),-.037*Math.sin(t*.843))
 v.u.mist.value=.01175;v.u.warmth.value=.89
 v.u.sun.value.set(-.031,.153,-1).normalize();v.u.sunSize.value=.27+.087*sun
 v.u.key.value.set(-.285,.873,.281).normalize();v.post.exposure.value=.918
 v.post.scattering.value=.38;v.focus.copy(target)
}

