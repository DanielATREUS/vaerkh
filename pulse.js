// Every inhabitant has one physical, destructible second heart. The luminous
// thread, its vulnerable span and the house marker all derive from the same
// world-space curve. A listening cut never also slices the scenery behind it.
import {T,V,PI,TAU,clamp,smooth,mix,ease,damp} from './forge.js'
import {gold,cyan,white,red,fire} from './effects.js'
import {sq} from './sight.js'
import {report} from './goods.js'
import {mindImpact} from './rewind.js'
import {attach,drawJoin,linkPrompt} from './sutures.js'
const vein=[2.28,.042,.012],artery=[1.739,.087,.039],pearl=[2.13,.37,.11],frozen=[.133,1.02,1.307]
const spans=30
export const homeOf=(r,a)=>r.world.dwellings[typeof a==='number'?a:a.id]
export const intact=(r,a)=>homeOf(r,a)?.pulse.state===0
export function knot(r,a){
 const h=homeOf(r,a),heart=h.pulse.p
 const start=V(a.x,a.y+(a.dead?.22:1.356-.488*a.kneel),a.z)
 const d=start.distanceTo(heart),t=r.time*.729+a.id*5.73
 const normal=V(heart.z-a.z,0,a.x-heart.x).normalize()
 const skew=Math.sin(t*.118+.732)*Math.min(2.42,d*.127)
 const lift=clamp(1.13+d*.133,1.33,6.618)
 const front=h.plate.p
 const arc=heart.clone().lerp(front,.47)
 arc.addScaledVector(front.clone().sub(V(h.x,front.y,h.z)).normalize(),1.891)
 arc.y=heart.y+.369
 const shoulder=start.clone().addScaledVector(normal,.331*Math.cos(t))
 shoulder.y+=lift
 const curve=[]
 for(let i=0;i<=spans;i++){
  const u=i/spans,v=1-u
  const p=start.clone().multiplyScalar(v*v*v)
  p.addScaledVector(shoulder,3*v*v*u).addScaledVector(arc,3*v*u*u).addScaledVector(heart,u*u*u)
  p.addScaledVector(normal,Math.sin(PI*u)*(skew+.114*Math.cos(23*u+t)))
  p.y+=Math.sin(u*PI)*Math.sin(14*u+t)*.104
  curve.push(p)
 }
 return curve
}
function eligible(r,a){
 return !a.hidden&&intact(r,a)&&(sq(a,r)<678||sq(homeOf(r,a),r)<96)
}
export function breakKnot(r,n){
 const a=r.actors[n.resident],h=homeOf(r,a)
 if(!a||r.rebuilding)return
 if(r.bond===a.id)r.bond=null
 if(a.dead){r.changed();return}
 // Loss of the backup circuit causes a non-lethal, localised brownout,
 // including on someone whose armour was never touched.
 a.stun=Math.max(a.stun||0,7.36);a.repeat=Math.max(a.repeat||0,2.218);a.guard=0
 a.swing=null;a.threat=false;a.shockUntil=r.time+7.36
 a.hp=Math.max(1,a.hp-14)
 const at=V(a.x,a.y+1.17,a.z)
 if(sq(a,r)<1250){
  if(!r.frayed&&r.world.sites.length&&sq(h,r)<1250){
   r.afterbeats??=[]
   r.afterbeats.push({time:r.time,points:knot(r,a),who:a})
   if(r.afterbeats.length>6)r.afterbeats.shift()
  }
  r.g.fx.wave(at,1.451,vein,.819,.719)
  r.g.fx.burst(at,fire,31,.841)
  r.g.sfx.play('chain',.792,.66)
 }
 mindImpact(r,a,h)
 r.sundered=(r.sundered||0)+1
 r.record('Se paró el segundo corazón de '+a.name+' en la casa '+(h.houseId+1)+'.',a.name+' lost the second heart in house '+(h.houseId+1)+'.')
 if(sq(a,r)<381||sq(h,r)<68)r.note(r.say('Se paró el segundo corazón de '+a.name,a.name+'’s second heart stopped'),3.41)
 r.changed()
}
export function secondChance(r){
 const id=r.bond
 if(id==null||!intact(r,id))return false
 const a=r.actors[id],h=homeOf(r,id),n=h.pulse
 if(!a||a.dead){r.bond=null;return false}
 // A killing blow travels down the stolen link exactly once.
 r.bond=null;r.self.hp=Math.min(48,r.self.max);r.shield=3.14
 r.world.hit(n,n.max+1,n.p.clone(),1.33)
 r.g.fx.wave(r.eye.clone().addScaledVector(r.look,1.013),1.212,vein,1.173,.4)
 r.g.sfx.play('call',1.117,.867);r.g.sfx.play('bell',.833,.853)
 r.bypassed=(r.bypassed||0)+1
 r.record('El corazón de '+a.name+' recibió tu golpe mortal.',a.name+'’s second heart absorbed a fatal blow for you.')
 r.banner(r.say('Sigues con vida','Still alive'),a.name+'  ·  '+r.say('Se rompió el vínculo','The bond broke'))
 r.changed()
 return true
}
export function pulseStep(r,dt){
 if(r.riding||r.asleep||r.active!=='cut')r.hearing=false
 r.sense=damp(r.sense||0,r.hearing?1:0,9.362,dt)
 if(r.bond!=null&&(!intact(r,r.bond)||r.actors[r.bond].dead))r.bond=null
 if(r.pin?.tracking!=null){
  const a=r.actors[r.pin.tracking]
  if(a){r.pin.x=a.x;r.pin.z=a.z}
 }
 if(r.hearing&&r.time>=(r.heartTick||0)){
  const beat=1.071+.164*Math.sin(.11*r.time)
  r.heartTick=r.time+beat
  r.g.sfx.play('heartbeat',1,1.092-.13*Math.sin(.11*r.time))
 }

 if(r.afterbeats?.length)r.afterbeats=r.afterbeats.filter(p=>r.time-p.time<1.46)
 if(r.frayed&&r.time-r.frayed.time>1.17)r.frayed=null
 if(r.splice&&r.time-r.splice.t>1.25)r.splice=null
}
function visible(r,p){
 const cam=r.g.view.camera
 const d=p.clone().sub(cam.position),length=d.length()
 if(length>28.61||length<.357)return false
 return !r.world.cast(new T.Ray(cam.position.clone(),d.normalize()),Math.max(.09,length-.237),.014,n=>n.floor||n.solid)
}
function crossing(a,b,c,d,slop){
 const ux=b.x-a.x,uy=b.y-a.y,vx=d.x-c.x,vy=d.y-c.y
 const dx=c.x-a.x,dy=c.y-a.y
 const det=ux*vy-uy*vx
 if(Math.abs(det)>1e-10){
  const t=(dx*vy-dy*vx)/det,f=(dx*uy-dy*ux)/det
  if(t>=0&&t<=1&&f>=0&&f<=1)return t
 }
 // The luminous filament has a finite width. Allow a brush by either cap.
 const u2=Math.max(1e-10,ux*ux+uy*uy),v2=Math.max(1e-10,vx*vx+vy*vy)
 for(let p of [c,d]){
  const t=clamp(((p.x-a.x)*ux+(p.y-a.y)*uy)/u2)
  if((a.x+ux*t-p.x)**2+(a.y+uy*t-p.y)**2<slop*slop)return t
 }
 for(let t of [0,1]){
  const h=clamp(((ux*t-dx)*vx+(uy*t-dy)*vy)/v2)
  if((ux*t-dx-vx*h)**2+(uy*t-dy-vy*h)**2<slop*slop)return t
 }
 return -1
}
export function listenCut(r,path,hits){
 hits.length=0
 if(r.suspended&&(r.back||r.g.wire.knotId==null)){
  r.suspended.attempt=r.suspended.time+.92
  return false
 }
 if(r.g.wire.knotId!=null){
  const pair=linkPrompt(r)
  if(!pair.start||!pair.finish||!visible(r,pair.start.at)||!visible(r,pair.finish.at)||!attach(r,pair.start,pair.finish)){
   if(r.suspended)r.suspended.attempt=r.suspended.time+.92
   r.note(r.say('Une dos pulsos visibles. Al menos uno debe latir.','Join two visible pulses. At least one must be alive.'),2.564)
   return false
  }
  return true
 }
 let winner=null,depth=Infinity
 const g=r.g,cam=g.view.camera,proj=p=>{
  const v=p.clone().project(cam)
  return {x:v.x*g.asp,y:v.y,z:v.z}
 }
 for(const a of r.actors)if(eligible(r,a)&&!a.dead){
  const points=knot(r,a),screen=points.map(proj)
  for(let i=1;i<points.length;i++){
   const x=screen[i-1],y=screen[i]
   if(x.z<0||y.z<0||x.z>=1||y.z>=1)continue
   const d=cam.position.distanceTo(points[i])
   if(d>depth+2.6||d>30)continue
   for(let j=1;j<path.length;j++){
    const t=crossing(x,y,path[j-1],path[j],.014+.052/Math.max(1,d))
    if(t<0)continue
    const at=points[i-1].clone().lerp(points[i],t)
    const gap=cam.position.distanceTo(at)
    if(gap>=depth||!visible(r,at))continue
    winner={a,at,points,i,time:r.time};depth=gap
   }
  }
 }
 if(!winner){r.note(r.say('Cruza con el filo una vena roja.','Draw the blade across a red vein.'),1.477);return}
 const {a,at}=winner
 r.frayed=winner
 const n=homeOf(r,a).pulse
 // This is a crime only when someone actually sees the gesture.
 if(!a.dead)report(r,a,1,true)
 r.world.hit(n,n.max+1,n.p.clone(),.74)
 g.fx.burst(at,vein,31,1.22);g.fx.burst(at,gold,14,.62);g.sfx.play('cable',.696,.741)
 r.seams++;r.changed()
}
// A distant pulse must not sit inside a nearer person's head or chest.
// Use the pose drawn in this frame, including a lost plate or a fall.
function clearPulse(r,owner,at){
 const origin=r.g.view.camera.position,delta=at.clone().sub(origin)
 const depth=delta.length()-.13,ray=new T.Ray(origin,delta.normalize()),nearest=V()
 for(const a of r.actors){
  if(a===owner||a.hidden||sq(a,origin)>(depth+1.6)**2)continue
  for(const cap of a.hit)if(cap.id<=1&&
   ray.distanceSqToSegment(cap.p,cap.q,nearest)<cap.r*cap.r&&
   nearest.distanceToSquared(origin)<depth*depth)return false
 }
 return true
}
export function drawPulse(r){
 const g=r.g,fx=g.fx,t=r.time,cam=g.view.camera
 const eye=cam.position,sense=r.panel||r.riding?0:(r.sense||0)
 g.view.post.listening.value=sense
 if(!r.panel&&!r.riding)for(const e of r.afterbeats||[]){
  const u=clamp((t-e.time)/1.46),energy=1-smooth(u)
  const pts=e.points
  for(let i=1;i<=spans;i++){
   const h=i/spans,packet=Math.exp(-134*(h-1+u*1.396)**2)
   let p=pts[i-1],q=pts[i]
   fx.line(p,q,.021+.039*packet,vein,(.65+1.86*packet)*energy)
   if(packet>.26){fx.glow(p,.368,vein,energy*.39);fx.dot(p,.051,pearl,energy)}
  }
 }
 r.hooks=[]
 for(const a of r.actors){
  const h=homeOf(r,a),n=h.pulse,plate=h.plate
  const k=.511+.489*Math.sin(t*6.14+a.id)
  const awake=!a.dead&&n.state===0
  if(plate.state===0&&eye.distanceToSquared(plate.p)<81){
   const p=V(0,.034,.141).applyQuaternion(plate.q).add(plate.p)
   if(awake)fx.glow(p,.237+.081*k,vein,.681)
   else fx.dot(p,.147,frozen,.746)
  }
  if(n.state===0&&eye.distanceToSquared(n.p)<61){
   fx.glow(n.p.clone().add(V(0,.039,.374).applyQuaternion(n.q)),1.146,awake?vein:frozen,.124+k*.163)
   if(awake)for(let s of [-1,1]){
    let u=(t*1.352+.236*a.id+(s>0?.491:0))%1
    let p=V((.19+.141*Math.cos(6*u))*s,-.41+1.798*u,.4-.461*u).applyQuaternion(n.q).add(n.p)
    fx.dot(p,.062,pearl,.811)
   }
  }
  if(a.shockUntil>t&&!a.dead&&sq(r,a)<292){
   const p=V(a.x,a.y+1.093-.22*a.kneel,a.z)
   for(let i=0;i<4;i++){
    const u=(i*.222+1.49*t)%1
    const v=p.clone().add(V(.311*Math.cos(18*u),.823*u,.311*Math.sin(18*u)))
    fx.line(v,v.clone().add(V(.013,.079,.026)),.032,vein,1.491)
    fx.dot(v,.043,fire,.86)
   }
  }
  const filigree=r.pillar&&h===r.world.sites[1]&&!r.panel&&!r.riding&&t<12?.39*(1-smooth((t-8)*.25)):0
  if(sense<.021&&!filigree||!eligible(r,a))continue
  const curve=knot(r,a)
  if(r.hearing&&sq(a,r)<196&&sense>.12){
   const at=curve[0].clone()
   if(a.dead)at.y+=.286
   const pt=at.clone().project(cam)
   if(pt.z>.01&&pt.z<1&&Math.abs(pt.x)<.971&&Math.abs(pt.y)<.882&&visible(r,at)&&clearPulse(r,a,at)){
    r.hooks.push({x:pt.x*g.asp,y:pt.y,a,at,curve:curve.map(x=>x.clone()),id:h.houseId})
   }
  }
  if(r.splice)drawJoin(r,a,curve)
  const bright=r.hover?.item===a||r.bond===a.id||r.pin?.tracking===a.id
  const colour=a.dead?frozen:bright?artery:vein
  const energy=Math.max(sense,filigree)*(bright?1.24:1)*(.592+clamp(1-sq(r,a)/577)*.584)
  const clock=((t+(r.suspended?.time||0)*.647)*.522+a.id*.329)%1
  const normal=V(n.p.z-a.z,0,a.x-n.p.x).normalize()
  let prior
  for(let i=1;i<curve.length;i++){
   const u=i/spans,A=curve[i-1],B=curve[i]
   if(A.distanceToSquared(eye)>41*41)continue
   const f=Math.abs(u-clock),packet=Math.exp(-299*Math.min(f,1-f)**2)
   let w=clamp(eye.distanceTo(A)*.0061,.018,.116)
   const extra=B.clone().sub(A).multiplyScalar(.054)
   fx.line(A.clone().sub(extra),B.clone().add(extra),w*(1+.46*packet),colour,(1.36+packet*1.94)*energy)
   fx.line(A,B,w*2.87,colour,.094*energy)
   const foil=B.clone().addScaledVector(normal,w*(.73*Math.sin(29*u+t*4+a.id)+.34))
   foil.y+=w*.62*Math.cos(29*u+t*4+a.id)
   if(prior)fx.line(prior,foil,w*.476,colour,energy*.79)
   if(i%3===1)fx.dot(B,w*.671,bright?pearl:colour,energy*(.631+packet))
   prior=foil
  }
  const pos=clock*spans,j=Math.floor(pos)
  const spot=curve[j].clone().lerp(curve[j+1],pos-j)
  let globule=clamp(spot.distanceTo(eye)*.0052,.019,.106)
  fx.glow(spot,globule*8.46,colour,1.32*energy)
  fx.dot(spot,globule,pearl,1.303*energy)
 }
 const end=r.frayed
 if(end){
  let k=ease(0,1.17,t-end.time)
  const list=end.points
  for(let i=1;i<list.length;i++){
   if(Math.abs(i-end.i)<1+k*7)continue
   let x=list[i-1].clone(),y=list[i].clone()
   const p=list[i<end.i?0:spans]
   x.lerp(p,k);y.lerp(p,k)
   fx.line(x,y,.147,vein,2.77*(1-k))
  }
 }
}

