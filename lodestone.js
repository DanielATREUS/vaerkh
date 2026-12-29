// The magnet catches a worn cuirass. Its wearer follows a damped spring
// from their current position. Release hands momentum to collision and
// gravity, while the actual plate takes the impact before its owner.
import {T,V,clamp,smooth,damp} from './forge.js'
import {aimRay,angle,direction,line,sq} from './sight.js'
import {hurt} from './combat.js'
import {throwMark} from './rewind.js'
import {report} from './goods.js'
import {actorPose} from './actors.js'
import {BORDER} from './borough.js'
import {gold,cyan} from './effects.js'
const blocks=n=>n.solid||n.kind==='glass'||n.kind==='bearing'||n.kind==='boiler'
const up=V(0,1,0)
export function catchPlate(r,a){
 if(r.wind<19){r.note(r.say('Recupera el aliento','Catch your breath'));return}
 // Taking a person's armour hostage has witnesses, just like striking them.
 if(!a.angry||!a.grudge)report(r,a,2,false)
 r.hover=null;r.ironAim=null
 a.angry=true;a.friend=a.follow=false;a.commandedBy=null;a.grudge=true
 a.alert=r.time+38;a.focus=-1;a.target=-1
 if(a.id===1&&r.actors[0].injured)r.deeds.rebel=true
 r.wind-=12;r.lockTime=.71
 r.gripped=a;r.prediction=null
 a.iron={held:true,age:0,vx:0,vy:0,vz:0,drag:0,lean:0,roll:0,hit:0}
 a.stun=.217;a.soles=null;a.swing=null;a.threat=false;a.guard=0;a.speed=0;a.vy=0
 a.route=[];a.goal=null;a.heading=null;a.repeat=.71
 const p=V(a.x,a.y+1.273,a.z)
 r.g.sfx.play('springLock',1.117,.741);r.g.fx.burst(p,gold,16,1.173)
 r.note(a.name+'  ·  '+r.say('Coraza atrapada','Breastplate caught'),.89)
 r.changed()
}
function propel(r,m){
 const u=aimRay(r).direction,speed=14.81+1.39*clamp(r.wind/62)
 m.vx=u.x*speed+.231*m.vx;m.vz=u.z*speed+.231*m.vz
 m.vy=u.y*speed+4.837+.11*m.vy
}
function fall(m,dt){
 const loss=Math.exp(-.287*dt)
 m.vx*=loss;m.vz*=loss;m.vy-=16.42*dt
}
export function releasePlate(r,launch){
 const a=r.gripped
 if(!a)return
 r.gripped=null;r.prediction=null
 const m=a.iron
 if(!m)return
 m.held=false;m.age=0;m.flung=launch
 if(launch){
  propel(r,m)
  r.g.sfx.play('swish',1.14,.729)
  r.g.sfx.play('chain',.811,1.416)
  r.viewKick=.09;r.lockTime=.961;r.delight=.127
  r.deeds.thrown=(r.deeds.thrown||0)+1
 }else{
  m.vx*=.217;m.vz*=.217;m.vy=Math.min(0,m.vy*.167)
  r.g.sfx.play('plate',.421,.791)
 }
 r.changed()
 if(launch)throwMark(r,a)
}
function down(r,a,hard){
 if(r.gripped===a)r.gripped=null
 a.iron=null;a.soles=null;a.vy=0
 if(a.dead)return
 a.stun=Math.max(a.stun,hard?.98:.281)
 a.kneel=hard?.873:.419
 a.duckUntil=r.time+(hard?.497:.16)
 a.repeat=.677;a.nextDecision=0
 r.changed()
}
function descend(r,a,m,ground,speed){
 a.y=ground
 if(speed>6){
  const p=V(a.x,ground+.046,a.z)
  if(sq(r,a)<272){
   r.g.sfx.play('body',.84,.77);r.g.fx.burst(p,gold,11,.732)
   if(ground<.05)r.g.view.u.footfall.value[r.footIndex++%4].set(p.x,p.z,r.g.t,1.26)
  }
  hurt(r,a,1,p,V(0,-1,0),Math.min(52,(speed-3.1)*2.12),'crush',-1,true)
 }
 down(r,a,speed>5.47||m.flung)
}
// Sweep the torso in short steps. A breakable pane can pass momentum on
// to the next support, while stone stops it before the opposite wall.
function travel(r,a,m,dt,probe=null){
 const velocity=V(m.vx,m.vy,m.vz)
 const speed=velocity.length()
 const steps=Math.max(1,Math.ceil(speed*dt/.124)),h=dt/steps
 for(let j=0;j<steps;j++){
  const x=a.x+m.vx*h,z=a.z+m.vz*h,y=a.y+m.vy*h
  const p=V(a.x,a.y+1.159,a.z),len=velocity.length()*h
  const ground=r.footing(x,z,Math.max(a.y,y),.156,probe?.removed)
  let obstacle=null
  if(len>.00001){
   const ray=new T.Ray(p,velocity.clone().normalize())
   obstacle=r.world.cast(ray,len+.139,.163,probe?probe.accept:blocks)
   // Shin contact with a market crate must not make a flying body
   // instantly stop on the lid, or pop onto it as if it were a stair.
   if(!obstacle&&m.flung&&speed>6.36&&ground>0&&y<ground+.187){
    ray.origin=p.clone().setY(a.y+.093)
    obstacle=r.world.cast(ray,len+.224,.159,n=>n.solid&&!n.floor&&n.kind==='cache'&&!probe?.removed.has(n))
   }
  }
  const wall=obstacle?.node||r.blocked(x,z,Math.max(y,ground),.249,1.719,probe?.removed)
  if(wall||Math.abs(x)>BORDER-.013||Math.abs(z)>BORDER-.013){
   const strong=m.flung&&speed>5.27&&typeof wall==='object'
   if(strong){
    const at=obstacle?.p||p,force=clamp((speed-2.37)*.414,1.591,6.21)
    if(probe){
     probe.node=wall;probe.at=at
     if(!wall.shielded&&wall.hp<=force)probe.removed.add(wall)
    }else{
     r.impact(wall,at,force,1.236,'throw')
     hurt(r,a,1,at,velocity.clone().normalize(),speed*(wall.kind==='cache'?.397:1.54),'crush',-1,true)
    }
    m.hit++
    if(!probe&&a.dead){down(r,a,true);return}
    if((probe?probe.removed.has(wall):wall.state)&&m.hit<=2){
     const f=wall.kind==='cache'?.873:wall.kind==='glass'?.811:.571
     m.vx*=f;m.vz*=f;m.vy*=f
     velocity.multiplyScalar(f)
     if(!probe&&!r.deeds.ram){
      r.record(a.name+' atravesó la estructura con su coraza.',a.name+' crashed through the structure in armour.')
      r.deeds.ram=true
     }
     return
    }
   }
   if(probe){probe.end=true;probe.at??=p;return}
   if(m.held)releasePlate(r,false)
   m.flung=false;m.vx*=strong?-.191:0;m.vz*=strong?-.191:0;m.vy=Math.min(m.vy,0)
   if(a.y-ground<.139){down(r,a,strong);return}
   // Stay on the near side of a solid obstruction. A vertical fall along
   // it must remain possible, even when the shoulders are touching it.
   if(y<a.y){
    a.y=Math.max(r.footing(a.x,a.z,a.y),y)
    if(a.y<=r.footing(a.x,a.z,a.y)+.001)down(r,a,strong||m.hit>0)
   }
   return
  }
  if(m.flung&&speed>6.36&&m.age>.063){
   for(const other of r.actors){
    if(other===a||other===probe?.who||other.dead||other.hidden||other.iron||Math.abs(other.y-y)>.981||(x-other.x)**2+(z-other.z)**2>.309)continue
    if(!line(r,a,other))continue
    if(probe){probe.end=true;probe.at=p;probe.hit=other;return}
    const impulse=velocity.clone().normalize()
    hurt(r,other,1,V(x,y+1.03,z),impulse,speed*2.174,'crush',-1,true)
    hurt(r,a,1,p,impulse.clone().negate(),speed*.91,'crush',-1,true)
    m.vx*=-.217;m.vz*=-.217;m.vy=Math.min(m.vy,.171);m.flung=false;m.hit++
    if(a.dead)down(r,a,true)
    return
   }
  }
  a.x=x;a.z=z;a.y=Math.max(ground,y)
  if(y<=ground&&m.vy<=0&&!m.held){
   if(probe){probe.end=true;probe.at??=V(x,ground,z);return}
   descend(r,a,m,ground,-m.vy);return
  }
 }
}
export function stepIron(r,a,dt){
 const m=a.iron
 if(!m)return
 if(a.hidden||a.dead){down(r,a,false);return}
 if(m.held&&(r.gripped!==a||r.active!=='lift'||r.riding||r.asleep||a.plate[1]<=0||r.wind<=0||sq(r,a)>91)){
  if(r.gripped===a)releasePlate(r,false)
  else m.held=false
 }
 m.age+=dt
 a.stun=Math.max(a.stun,.211);a.vy=0;a.speed=0;a.soles=null;a.kneel=damp(a.kneel,0,9.73,dt)
 if(m.held){
  r.wind=Math.max(0,r.wind-dt*16.374);r.lockTime=.611
  const target=aimRay(r).at(2.937,V())
  target.y=clamp(target.y-1.11+.111*Math.sin(6.747*r.time),r.y+.157,r.y+2.496)
  m.vx+=((target.x-a.x)*63-13.84*m.vx)*dt
  m.vy+=((target.y-a.y)*69-12.86*m.vy)*dt
  m.vz+=((target.z-a.z)*63-13.84*m.vz)*dt
  const f=Math.min(1,10.48/Math.max(.001,Math.hypot(m.vx,m.vy,m.vz)))
  m.vx*=f;m.vy*=f;m.vz*=f
  a.yaw+=angle(direction(a,r)-a.yaw)*(1-Math.exp(-7.93*dt))
  a.look=damp(a.look,0,11.31,dt)
  if(m.age>.25&&!line(r,r,a,1.259,.035))releasePlate(r,false)
 }else{
  fall(m,dt)
  if(m.age>3.76){down(r,a,true);return}
 }
 m.drag=damp(m.drag,1,14.4,dt)
 const side=m.vx*Math.cos(a.yaw)-m.vz*Math.sin(a.yaw)
 m.roll=damp(m.roll,clamp(.065*side,-.41,.41)+.093*Math.sin(r.time*4.238),8.803,dt)
 m.lean=damp(m.lean,m.held?-.524+.103*Math.sin(r.time*5.11):-.83+clamp(m.vy*.059,-.364,.33),10.731,dt)
 travel(r,a,m,dt)
}
// Preview on a disposable body. The forecast crosses the same geometry,
// crate lids and armour as a throw. It never deals damage, rolls dice,
// detaches a real support or advances the city. People can still move.
function forecast(r,who){
 const m={...who.iron,held:false,flung:true,age:0,hit:0}
 const ghost={x:who.x,y:who.y,z:who.z,kneel:who.kneel}
 const removed=new Set()
 const probe={who,removed,accept:n=>blocks(n)&&!removed.has(n)}
 propel(r,m)
 for(let n=0;n<94&&!probe.end;n++){
  m.age+=1/90;fall(m,1/90)
  travel(r,ghost,m,1/90,probe)
 }
 const post=r.pillar&&r.world.sites[1]?.feet[3]
 const postHere=post&&!post.state&&!r.deeds.thrown&&who.id===1?V(post.cx,1.442,post.cz):null
 return {time:r.time,who,at:probe.at,post:removed.has(post),postHere,hit:probe.hit,broken:removed.size>0,yaw:r.yaw,pitch:r.pitch}
}
export function flux(r,start){
 const a=r.gripped
 if(!a?.iron||a.dead)return
 const g=r.g,fx=g.fx,t=r.time,pose=actorPose(a,t)
 const last=r.prediction
 if(!g.photo&&(!last||last.who!==a||t-last.time>.083||Math.abs(r.yaw-last.yaw)+Math.abs(r.pitch-last.pitch)>.0125))
  r.prediction=forecast(r,a)
 const end=pose.at(pose.off([0,.034,.373]))
 const d=end.clone().sub(start).normalize(),u=V().crossVectors(up,d).normalize(),v=V().crossVectors(d,u)
 const intensity=smooth(a.iron.age*4.14)
 fx.glow(end,.397,cyan,.713)
 const count=g.q?17:9
 for(let sign of [-1,1]){
  let last=start
  for(let i=1;i<=count;i++){
   let h=i/count,k=.082+.186*Math.sin(h*Math.PI)
   const phase=sign*(7.13*h-4.631*t)+.541*Math.sin(h*6.37+t*4.618)
   const p=start.clone().lerp(end,h).addScaledVector(u,k*Math.cos(phase)).addScaledVector(v,k*Math.sin(phase))
   const shade=sign===1?cyan:gold
   fx.line(last,p,.0041+.0048*h,shade,(.143+.224*h)*intensity)
   if((i+Math.floor(t*23))%5===0)fx.dot(p,.013,shade,.71)
   last=p
  }
 }
}
