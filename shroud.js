// The last gate is alive. Its rig writes directly into the structural solver. Detached bones ignore
// animation from that moment on and inherit the velocity of their last two poses.
import {V,Q,M,PI,TAU,P,rot,vec,aim,clamp,smooth,mix,ease,polar,tint,random,place} from './forge.js'
import {pactModels,attachOaths,poseOaths,resolveOaths} from './pact.js'
import {Dragon,PANES} from './beast.js'
import {Structure,FIXED,FALL,HOME} from './ruin.js'
import {cyan,red,fire,gold,white} from './effects.js'
const sides=[-1,1]
import {carrion,wound,mantle} from './anatomy.js'
export function shroudModels(bank){
 pactModels(bank)
 bank.define('pinion',96,mantle)
 bank.define('thorns',3,carrion)
 bank.define('wound',4,wound)
}
// The proxy captures one transform per part of Shroud's skeleton. Red assemblies are load-bearing.
export function makeShroud(bank,emit,hard){
 let g=new Structure(bank,71841,emit)
 g.stationary=false;g.which=2;g.boss=true;g.smashed=false;g.worldOffset.z=-400
 g.battle=0;g.approach=0;g.volleyAt=1.673;g.weak=false;g.engaged=false;g.unveiled=false;g.death=0;g.jaw=0
 g.seals=sides.map(s=>g.add('wound',[s*12,8.35,1.62],2.318,null,{hp:hard?48:32,kind:'gate',anchor:true,shielded:true}))
 g.hearth=g.add('wound',[0,5,7.44],1.594,null,{hp:1,kind:'pact',anchor:true,shielded:true})
 g.seals.push(g.hearth)
 const stern=g.hearth
 let cursor=0,built=false,section=-1,dt=1/90,face=null
 const bindings=[]
 function bind(name,p,q,size,owner,kind,config={}){
  let n=bindings[cursor++]
  if(!built){
   let hp=name==='crown'||name==='jaw'||name==='thorax'?52:name==='pinion'?1.87:3
   n=g.add(name,p,size,owner,{kind,hp,q,leader:owner,...config})
   n.motion=V();n.iron=true
   bindings.push(n)
  }
  if(n.state===FIXED){
   if(built)n.motion.copy(p).sub(n.p).divideScalar(Math.max(dt,.001)).clampLength(0,20)
   n.p.copy(p);n.q.copy(q)
   if(typeof size==='number')n.scale.setScalar(size)
   else if(size.isVector3)n.scale.copy(size);else n.scale.fromArray(size)
   n.center.copy(n.pool.geo.boundingBox.getCenter(V())).multiply(n.scale).applyQuaternion(n.q)
   n.h.copy(n.pool.geo.boundingBox.getSize(V())).multiply(n.scale).multiplyScalar(.5)
   n.r=Math.min(9,n.h.length())
  }
  return n
 }
 let rig=g.rig=new Dragon({draw(name,p,q,size){
   let owner=section===-1?stern:g.seals[section]
   const feather=name.startsWith('pane')
   let fixed=section===-1&&['crown','thorax','collar','jaw'].includes(name)
   const n=bind(feather?'pinion':name,p,q,size,owner,feather?'pinion':'bone',{ignore:fixed,shielded:fixed})
   if(name==='crown')face=n
 }})
 rig.wing=function(k,whole){section=k;Dragon.prototype.wing.call(rig,k,whole);section=-1}
 rig.root.set(0,7.16,0)
 g.pose=(t,f,step)=>{
  dt=step;cursor=0
  let a=g.battle,o=ease(0,.92,f),swing=Math.sin(a*1.51)
  rig.flight=.257;rig.scale=1.493
  rig.open=[.515+.465*o,.515+.465*o]
  rig.root.set(0,7.536+.43*Math.cos(t*2.15),0)
  rig.q.copy(rot(-.075,.113*Math.sin(t*.813),.057*Math.sin(t*1.123)))
  rig.pitch=.164+.14*Math.cos(t*1.297);rig.yaw=-.062+.17*Math.sin(a*.976)
  rig.jaw=.216+.134*Math.cos(t*2.145)+.58*g.jaw
  rig.draw(t*.538+1.131,true)
  bind('thorns',face.p,face.q,rig.scale,stern,'bone',{hp:14})
  for(let i=0;i<3;i++){
   let seal=g.seals[i]
   if(seal.state===FIXED){
    if(i===2)seal.p.copy(rig.at([0,-.734,1.976]))
    else{
     let sockets=rig.sockets[i]
     seal.p.copy(sockets[4].p).lerp(sockets[34].p,.531)
     seal.p.z+=.509
    }
    seal.q.copy(rot(.04,0,(i%2?1:-1)*(.317+.123*Math.sin(t*.461))))
   }
  }
  if(__CHECK__&&built&&cursor!==bindings.length)throw Error('The active skeleton changed its joint count')
  built=true
 }
 g.pose(0,0,1/90)
 attachOaths(g);poseOaths(g,0,1/90)
 return g
}

// The moving gate brakes to the dragon's speed, then matches it until the last bolt breaks.
export function stepShroud(game,g,dt){
 const speed=game.speed,h=game.hard,fx=game.fx,s=game.sfx
 if(g.smashed){
  g.death+=dt
  g.worldOffset.z=g.deathOrigin+Math.max(0,g.death-.57)*speed*1.061
  if(g.worldOffset.z>-1.9&&!g.passed){g.passed=true;game.exits++;s.play('wings',1.076,.83)}
  g.step(dt)
  return
 }
 const raw=game.rideTime*speed-381
 if(raw<-150){g.worldOffset.z=raw;return}
 // Exponential runout keeps the head close enough to read its silhouette.
 let z=raw<-46?raw:-22.1-23.9*Math.exp(-(raw+46)/23.9)
 if(z>-68)g.battle+=dt
 const t=game.rideTime,a=g.battle
 g.approach=ease(-141,-29,z)
 g.worldOffset.set(Math.sin(t*.52)*2.02+Math.sin(a*.843)*2.246,Math.cos(t*1.11)*.618,z+Math.sin(a*1.52)*1.532)
 g.pose(t,g.approach,dt)
 poseOaths(g,t,dt)
 if(!g.unveiled&&z>-112){
  g.unveiled=true;s.play('roar',1.074,.744);game.notify('shroud',2.542)
  game.nextDrone=t+7.61
 }
 if(!g.engaged&&z>-64){
  g.engaged=true
  for(let i=0;i<2;i++)g.seals[i].shielded=false
  game.notify('wingsEnemy',1.91);s.play('bell',1.126,.666)
 }
 if(!g.weak&&g.seals[0].state!==FIXED&&g.seals[1].state!==FIXED){
  g.weak=true;g.openTime=a
  s.play('roar',1.218,.812);s.play('chime',1.14,.912)
  let p=g.hearth.p.clone().add(g.worldOffset)
  fx.wave(p,9.341,fire,.96,1.71);fx.burst(p,gold,61,1.376)
  game.pulseCD=0;game.slow=.257;game.notify('unsealed',2.57);game.score(728,true)
  game.danger=game.danger.filter(v=>!v.fromShroud)
  g.volleyAt=a+(game.hard?2.16:4.371)
  poseOaths(g,t,dt)
 }
 if(resolveOaths(game,g))return
 if(g.engaged&&!game.volley){
  if(g.battle>=g.volleyAt){
   g.volleyAt=g.battle+(h?1.927:2.791)
   const pos=g.rig.mouth.clone().add(g.worldOffset)
   game.charge(pos)
   let shot=game.danger.at(-1);shot.fromShroud=true
   shot.life=h?1.224:1.591;shot.tracking=h?.473:.417
   s.play('breath',.647,.724)
  }
  g.jaw=clamp(g.jaw+dt*(game.danger.some(d=>d.fromShroud&&!d.resolved)?2.46:-1.87))
 }
 g.step(dt)
}
export function breakShroud(game,g){
 g.deathOrigin=g.worldOffset.z
 g.hearth.shielded=false
 const origin=g.hearth.p.clone(),world=origin.clone().add(g.worldOffset)
 g.hit(g.hearth,100,origin,3.737,.33)
 game.slow=.673;game.danger=[];game.fliers=[];game.nextDrone=1e5
 game.fx.wave(world,31,gold,1.26,1.773)
 game.fx.wave(world,24,cyan,1.37,2.411);game.fx.burst(world,white,112,3.626)
 game.fx.warp=.623;game.fx.shakeUp(.279)
 game.sfx.play('quake',1.223,.762);game.sfx.play('roar',1.307,.707)
 game.checkGate(g);game.score(2560,true)
}
export function showShroud(game,g){
 let fx=game.fx
 if(g.smashed)return
 const mouth=g.rig.mouth.clone().add(g.worldOffset)
 for(let p of g.rig.eyes)fx.glow(p.clone().add(g.worldOffset),1.318,red,.461)
 fx.glow(mouth,1.52+g.jaw*1.377,fire,.124+.783*g.jaw)
 let mid=g.hearth.p.clone().add(g.worldOffset);mid.z+=.81
 if(!g.weak){
  for(let i=0;i<2;i++){
   let seal=g.seals[i];if(seal.state!==FIXED)continue
   let p=seal.p.clone().add(g.worldOffset);p.z+=1.409
   if(game.mode!=='lab')fx.line(p,mid,.074,red,.471)
   fx.glow(p,3.641,red,game.mode==='lab'?.184:.864)
  }
 }else{
  if(!game.volley)for(const {broken,lock} of g.tethers)if(!broken){
   const knot=lock.p.clone().add(g.worldOffset)
   fx.glow(knot,3.737,fire,.797+.523*Math.sin(game.t*3.638))
  }
  let u=.5+.5*Math.cos(game.t*5)
  fx.glow(mid,5.167,cyan,.71+.54*u)
  fx.put(mid,V(),3.817,5,white,.56+.12*u,.011)
 }
}
// One pane, one identity. The same 80 leaded lights taken out of the belfries become the finishing volley.
export function launchGlass(game,gate){
 if(game.volley||!gate?.weak||gate.smashed)return
 const dragon=game.dragon
 let parts=game.abbey.panes.map(n=>{
  const socket=dragon.sockets[n.side][n.pane]
  const j=n.pane
  const side=n.side*2-1
  return {node:n,origin:socket.p.clone(),att:socket.q.clone(),scale:socket.s.clone(),
   delay:((j%10)*.029+(j/10|0)*.043),side,phase:j*2.39996+n.side*PI,spin:side*(1+j%2)}
 })
 game.volley={gate,parts,t:0,hit:false,goal:gate.hearth.p.clone().add(gate.worldOffset)}
 game.sfx.play('call',1.58,.961);game.sfx.play('glass',1.038,.78)
 game.shield=3.967;game.notify('glassStrike',1.984)
 game.fx.wave(dragon.root,12.41,cyan,.78)
}
export function stepGlass(game,dt){
 const v=game.volley
 if(!v)return
 v.t+=dt
 if(!v.hit){
  v.goal.copy(v.gate.hearth.p).add(v.gate.worldOffset)
  if(v.t>=1.384){v.hit=true;breakShroud(game,v.gate)}
 }
 if(v.t>=3.246){
  game.volley=null;game.sfx.play('chime',1.22,.84);game.fx.wave(game.dragon.root,11.114,cyan,.67,1.32)
 }
}
export function showGlass(game){
 const v=game.volley,b=game.bank,d=game.dragon,fx=game.fx
 if(!v)return
 let now=v.t
 for(let piece of v.parts){
  const n=piece.node,slot=d.sockets[n.side][n.pane],j=n.pane
  let k=ease(piece.delay,1.347+piece.delay*.35,now),back=ease(1.412+piece.delay*.81,2.773+piece.delay,now)
  let m=k*(1-back),sweep=Math.sin(PI*m)
  let a=piece.phase+piece.side*(k*2.761+3.46*back)
  let start=piece.origin.clone().lerp(slot.p,clamp(back+1-k))
  let p=start.lerp(v.goal,m)
  p.x+=sweep*(piece.side*(4.971-2.733*back)+Math.cos(a)*3.927)
  p.y+=sweep*(3.816+Math.sin(a)*4.191)
  p.z+=sweep*Math.cos(a*.91)*2.83
  let q=piece.att.clone().slerp(slot.q,back).multiply(rot(Math.PI*sweep,piece.spin*TAU*(k+back),sweep*1.71))
  let scale=piece.scale.clone().lerp(slot.s,back).multiplyScalar(1+.596*sweep-.58*m*m)
  b.draw(n.pool,p,q,scale,[0,.78,.847*m,0])
  if(m>.01){
   let source=p.clone().addScaledVector(v.goal.clone().sub(p).normalize(),(v.hit?1:-1)*sweep*2.214)
   fx.line(p,source,.083,cyan,.665);fx.glow(p,1.14,cyan,.377*sweep)
  }
 }
}

