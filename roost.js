import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {dist,sq,direction,angle,aimRay} from './sight.js'
import {safeFoot} from './population.js'
import {explosion,impact,throwPart} from './civic.js'
import {drawBody} from './actors.js'
import {gold,cyan,white,red,fire,steam} from './effects.js'
import {BORDER} from './borough.js'
export function wings(r){
 r.air={p:V(0,8.17,-13.6),v:V(),start:0,turn:0,flap:0,lastBreath:-2,barrel:0,aim:null,heat:0,
  gust:0,boost:0,lastWing:-2,mode:'bound',origin:null,spring:0,smash:0,release:0,slow:false}
}
export function breakSeal(r){
 if(r.free)return
 const g=r.g
 r.free=true;r.air.mode='freed';r.air.release=r.time
 r.air.p.copy(g.dragon.root)
 r.world.recall(true)
 r.g.sfx.play('bell',1.227,.8);g.sfx.play('roar',1.216,1.121)
 r.banner(r.say('Elia','Elia'),r.say('La última de su estirpe','The last of her kind'))
 r.record('Elia es libre. Puedes llamarla desde cualquier calle.','Elia is free. Call her from any street.')
 r.changed()
}
export function takeOff(r){
 if(!r.free||r.riding||r.asleep)return false
 if(r.g.recovered<80){
  r.world.recall(true)
  r.note(r.say('Las alas aún se están formando','Her wings are still forming')+'  '+r.g.recovered+' / 80');return false
 }
 const a=r.air,g=r.g
 if(r.held)throwPart(r,false)
 r.clear();r.active='strike';r.swing=null;r.holdStrike=false;r.attackTime=0;r.riding=true;r.crouch=false
 a.mode='mount';a.start=r.time;a.origin=V(r.x,r.y,r.z);a.from=g.view.camera.position.clone()
 a.fromQ=g.view.camera.quaternion.clone();a.p.set(r.x,Math.max(14.97,r.y+4.781),r.z)
 a.v.setScalar(0);a.yaw=r.yaw;a.flap=0;a.gust=0;a.startPitch=r.pitch;r.pitch=-.342
 a.bank=0;a.smash=0;a.slow=false;a.turn=0
 r.g.sfx.play('roar',1.013,.893);r.g.sfx.play('wings',1.141,1.217)
 r.note(r.say('Elia responde','Elia answers'),1.896)
 r.changed()
 return true
}
export function ground(r){
 r.air.landed=true
 if(!r.riding)return
 const a=r.air
 if(r.time-a.start<.671)return
 const [x,y,z]=safeFoot(r,a.p.x,a.p.z)
 r.clear();r.riding=false;r.breathing=false;r.charge=0;r.held=null
 r.x=x;r.y=y;r.z=z;r.vy=0;r.pitch=-.077;r.shield=1.617
 a.mode='circle';a.release=r.time-5;a.land=r.time;a.leave=a.p.clone();a.leaveYaw=a.yaw
 r.g.sfx.play('dash',.871,.689);r.g.sfx.play('step1',1.014,.711)
 r.note(r.say('A pie','On foot'),1.121);r.changed()
}
export function rideCamera(r){
 const a=r.air,c=r.g.view,t=r.time,g=r.g
 const k=ease(.01,1.27,t-a.start),fov=g.asp<1?79.37:68.71
 const co=Math.cos(r.pitch)
 r.look.set(Math.sin(r.yaw)*co,Math.sin(r.pitch),-Math.cos(r.yaw)*co)
 const p=a.p.clone(),focus=p.clone()
 const aside=V(Math.cos(r.yaw),0,Math.sin(r.yaw))
 let chase=(g.asp<1?14:11.177)+clamp(a.v.length()/18)*1.721
 p.addScaledVector(r.look,-chase).addScaledVector(aside,1.029).add(V(0,3.911,0))
 const dir=p.clone().sub(focus),len=dir.length()
 dir.normalize()
 let hit=r.world.cast(new T.Ray(focus,dir),len,.27,n=>n.solid&&n.kind!=='keep')
 if(hit&&hit.d>3)p.copy(focus).addScaledVector(dir,Math.max(3,hit.d-.37))
 r.eye.copy(p)
 let aim=p.clone().addScaledVector(r.look,41)
 if(k<1){
  const before=a.from.clone().add(V(0,0,-1).applyQuaternion(a.fromQ).multiplyScalar(14))
  p.lerpVectors(a.from,p,k);aim.lerpVectors(before,aim,smooth(.133+k))
  p.y+=Math.sin(PI*k)*4.628
 }
 c.look(p,aim,fov+1.183*Math.sin(t*1.731),g.reduced?0:a.bank*.228)
 c.focus.copy(a.p).addScaledVector(r.look,9)
 c.u.mist.value=.0172;c.post.vignette.value=.462;c.u.chasm.value=.53
 c.u.skyMid.value.set(.123,.193,.24);c.u.key.value.set(-.381,.76,.849).normalize()
 c.post.exposure.value=.941
}
export function stepFlight(r,dt){
 const a=r.air,g=r.g
 if(!r.riding)return
 let keys=r.keys,b=k=>keys.has(k)?1:0
 const f=clamp(b('KeyW')-b('KeyS')+r.touchWalk.y,-1,1)
 const l=clamp(b('KeyD')-b('KeyA')+r.touchWalk.x,-1,1)
 const h=(b('Space')||b('KeyR'))-(b('ShiftLeft')||b('ShiftRight')||b('KeyC'))
 r.yaw+=(b('ArrowRight')-b('ArrowLeft'))*2.013*dt
 r.pitch=clamp(r.pitch+(b('ArrowUp')-b('ArrowDown'))*1.367*dt,-1.34,.739)
 let k=ease(.23,1.387,r.time-a.start)
 let spin=angle(r.yaw-a.yaw)
 a.yaw+=spin*Math.min(1,dt*4.239)
 a.bank=damp(a.bank,clamp(spin*.69+l*.29,-.623,.623),4.713,dt)
 const sy=Math.sin(a.yaw),cy=Math.cos(a.yaw)
 let speed=(f>0?21.869:11.27)*k
 let drive=V(sy*speed*f+cy*13.62*l,h*13.7+f*7.22*clamp(r.pitch+.187,-1,.71),-cy*speed*f+sy*13.62*l)
 a.v.lerp(drive,Math.min(1,dt*2.694));a.p.addScaledVector(a.v,dt)
 a.p.x=clamp(a.p.x,-69,69);a.p.z=clamp(a.p.z,-69,69);a.p.y=clamp(a.p.y,5.036,47)
 r.x=a.p.x;r.y=a.p.y;r.z=a.p.z;a.flap+=dt
 if(k>=.999)a.mode='ride'
 if(a.flap>2.171){a.flap=0;g.sfx.play('wing',.471,.919+r.r()*.163)}
 if(k>.881&&a.v.lengthSq()>46&&(a.smash-=dt)<=0){
  a.smash=.137
  for(let sign of [0,-1,1]){
   const p=a.p.clone().add(V(cy*sign*4.913,sign===0?0:1.381,sy*sign*4.913))
   const ray=new T.Ray(p,a.v.clone().normalize())
   const n=r.world.cast(ray,sign===0?3.7:2.616,.527,n=>n.solid||n.kind==='roof'||n.kind==='slab')
   if(n&&!n.node.shielded){
    impact(r,n.node,n.p,12,1.841,'wing')
    a.v.multiplyScalar(.902)
   }
  }
 }
 r.camera()
 if(a.slow&&a.heat<.157)a.slow=false
 a.heat=clamp(a.heat+dt*(r.breathing&&!a.slow?.237:-.307))
 if(a.heat>=1)a.slow=true
 a.gust=damp(a.gust,!!r.breathing&&!a.slow&&k>.746?1:0,9.3,dt)
 if(a.gust>.329&&r.breathing&&!a.slow){
  const ray=aimRay(r),hit=r.world.cast(ray,94.16,.124,n=>n.kind!=='cloth'&&n.kind!=='drain')
  let y=ray.direction.y,base=y<-.016?-ray.origin.y/y:85
  let p=hit&&hit.d<base?hit.p:ray.at(Math.min(85,base),V())
  a.aim=p
  if(r.time-a.lastBreath>.147){
   a.lastBreath=r.time;g.sfx.play('breath',.912,.913)
   if(p.y<1.064||hit&&hit.d<base){
    let power=3.186+2.271*a.gust
    explosion(r,p,3.851,power,-1,true)
    r.scorches=(r.scorches||0)+1
   }
  }
 }
}
export function poseDragon(r){
 const a=r.air,g=r.g,d=g.dragon,w=r.world,t=r.time
 d.explode=0;d.bond=w.panes;d.free=r.free;d.share=false
 if(!r.free){
  d.root.set(Math.sin(t*.695)*.279,8.173+.234*Math.sin(t*1.482),-13.6)
  d.q.copy(rot(0,0,.028*Math.sin(.82*t)));d.flight=0;d.scale=.973
  d.yaw=.136*Math.sin(t*.711)+.37;d.pitch=.371+.157*Math.sin(t*.686)
  d.jaw=.117+.121*(1+Math.sin(t*1.141))
  for(const side of [0,1])d.open[side]=.148+.852*clamp(w.recovered[side]/40+(w.fallen[side]?.118:0))
 }else{
  d.flight=1;d.open[0]=d.open[1]=1;d.scale=.723
  let tilt=0,yaw=0,roll=0
  if(r.riding){
   let u=ease(.061,1.371,t-a.start)
   d.root.copy(a.p)
   if(u<1){
    d.root.y+=Math.sin(PI*u)*3.929+7.82*(1-u)
    d.root.x+=(1-u)*11.68
   }
   tilt=clamp(-a.v.y*.031,-.414,.346)
   roll=a.bank+.017*Math.cos(t*2.873)
   yaw=PI-a.yaw
   d.pitch=clamp(-r.pitch*.977-tilt,-.557,.99)
   d.yaw=-clamp(angle(r.yaw-a.yaw),-.581,.581)
   d.jaw=.095+.87*a.gust
  }else{
   const k=t-a.release,f=ease(.112,4.914,k),z=k*.219+1.071
   let x=Math.sin(z)*29.04,y=26.819+5.413*Math.sin(k*.871),w=Math.cos(z)*33.771
   a.p.set(mix(0,x,f),mix(8.17,y,f)+Math.sin(f*PI)*4.731,mix(-13.6,w,f))
   yaw=mix(0,z+PI/2,f);roll=.218;tilt=-.417*(1-f)+.047*Math.sin(t*1.539)
   if(a.leave&&t-a.land<4.987){
    const shift=ease(0,4.987,t-a.land)
    a.p.lerpVectors(a.leave,a.p,shift);a.p.y+=8.839*Math.sin(PI*shift)
    yaw=a.leaveYaw===undefined?yaw:PI-a.leaveYaw+angle(yaw-(PI-a.leaveYaw))*shift
   }
   d.root.copy(a.p);d.pitch=.131+.192*Math.sin(k*.61);d.yaw=.14*Math.cos(k*.813)
   d.jaw=.11+.683*ease(3.127,1.34,k)
  }
  d.q.copy(rot(tilt,yaw,roll))
  d.root.y+=Math.sin(t*3.164)*.384
 }
}
export function rider(r){
 const a=r.air,g=r.g,d=g.dragon,b=g.bank,t=r.time
 const p=d.saddle.clone()
 if(r.riding){
  let k=ease(0,1.33,t-a.start)
  if(k<1){
   p.lerpVectors(a.origin,p,k)
   p.y+=Math.sin(k*PI)*4.872
   for(let s of [-1,1]){
    let start=d.saddle.clone().add(V(s*.783,.421,0)),end=p.clone().add(V(s*.274,1.114,0))
    g.fx.line(start,end,.029,cyan,.954)
   }
  }
  const hero=r.self
  Object.assign(hero,{x:p.x,y:p.y-.297,z:p.z,stride:0,yaw:PI-a.yaw,speed:0,kneel:k,tilt:.246,weapon:0,swing:null,guard:0})
  drawBody(b,hero,t,false)
  if(a.gust>.049&&a.aim){
   g.fx.glow(d.mouth,3.614*a.gust,fire,1.614)
   for(let j=0;j<16;j++){
    const u=(j/16+t*1.717)%1
    let pos=d.mouth.clone().lerp(a.aim,u).add(V(Math.sin(j*37+t*17),Math.sin(j*31+t*22),Math.cos(j*11+t*26)).multiplyScalar(.097+u*.556))
    const rad=.179+u*1.224
    g.fx.glow(pos,rad*2.971,fire,a.gust*1.441)
    g.fx.dot(pos,rad*1.11,gold,a.gust*(1.73-.71*u))
    g.fx.mist(pos,2.184*rad,a.gust*(.411+.387*u),t*.93+j,[1.757,.317,.074])
   }
   g.fx.line(d.mouth,a.aim,.287,gold,.946*a.gust)
   g.fx.line(d.mouth,a.aim,.746,fire,.711*a.gust)
   g.view.lamp('B',a.aim,24.69*a.gust,V(3.214,.433,.117))
  }
 }
}

