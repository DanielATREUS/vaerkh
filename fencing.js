// Body coordinates in model units. +Z is forward, -X is the sword hand.
// All directions below feed both the drawn weapon and its live cutting edge.
import {V,Q,M,Y,Z,PI,clamp,smooth,mix,ease,rot,place,damp} from './forge.js'

export const steelLength=type=>type===2?1.98:type===1?1.425:0
export const pathName=(weapon,heavy,seq,counter=false)=>{
 if(counter)return weapon?'point':'wrench'
 if(heavy)return weapon?'hew':'hook'
 if(!weapon)return seq%2?'jab':'cross'
 return ['cut','return','point'][seq%3]
}
export function motion(s,charging=0){
 const pre=s?.loaded||charging
 if(!s)return {move:charging?'hew':'idle',wind:pre,hit:0,finish:0,effort:pre,live:0,kick:0,reach:0,turn:0,lead:-1,drive:0,raising:pre}
 const move=s.move||(s.heavy?'hew':'cut')
 const u=s.age,at=s.at,L=s.length,v=u-at,back=move==='return',push=move==='point'||move==='wrench'
 const launch=Math.max(0,at-(s.heavy?.182:push?.113:.148))
 // Slow initial transfer, quick straightening. Full extension at the time of contact.
 const cock=pre+(1-pre)*ease(0,Math.max(at*.49,launch+.016),u)
 let drive=ease(launch,at+.013,u)
 const roll=s.blockedAt
 const recoil=roll!=null?ease(roll,roll+.051,u)*(1-ease(roll+.051,L,u)):0
 const follow=ease(at-.004,at+(push?.101:.146),u)
 const release=1-ease(at+(push?.074:.12),L,u)
 let wind=cock*(1-drive)
 let hit=drive*(1-follow)*release
 let finish=follow*release
 if(recoil>0){
  wind+=recoil*.35
  hit*=1-.56*recoil;finish*=1-.88*recoil
 }
 const turn=back?-1:1,lead=move==='jab'?1:-1
 const effort=Math.max(0,wind+hit+finish)
 const live=ease(launch,at-.025,u)*(1-ease(at+.022,at+.14,u))
 return {move,wind,hit,finish,live,effort,kick:recoil,drive,raising:cock,lead,turn,
  reach:ease(launch-.043,at+.011,u)*(1-ease(at+.077,L,u))*(1-recoil*.44)}
}

// Feet are stored in street coordinates until the next toe-off. Looking around
// does not drag planted boots. Step height is sampled on the walkable surface.
export function footwork(r,a,dt){
 if(!a||a.hidden||a.dead||a.removed&48||a.kneel>.5||Math.abs(a.vy||0)>1.1){a.soles=null;return}
 const {x,y,z,scale:s,yaw:angle}=a
 const sn=Math.sin(angle),cs=Math.cos(angle)
 let k=a.soles
 const rest=j=>{let side=j===0?-1:1
  const sideStep=side*(a.threat?.382:.294)*s
  const front=-side*(a.threat?.397:.151)*s
  return V(x+sideStep*cs+front*sn,y,z-sideStep*sn+front*cs)
 }
 if(!k||Math.hypot(x-k.x,z-k.z)>1.2||Math.abs(y-k.y)>.671){
  a.soles={x,y,z,feet:[rest(0),rest(1)],lift:-1,last:a.id%2===0?0:1,roll:[0,0],pace:0}
  return
 }
 const dx=x-k.x,dz=z-k.z,d=Math.hypot(dx,dz),speed=Math.min(6.7,d/dt)
 if(d>1e-5){
  k.tx=dx/d;k.tz=dz/d
  a.crossStep=k.tx*cs-k.tz*sn
  a.forwardStep=k.tx*sn+k.tz*cs
 }
 k.x=x;k.y=y;k.z=z
 k.pace=damp(k.pace,speed,19,dt)
 const still=speed<.053,limit=still?.134:Math.min(.24,.084+.039*speed)
 if(k.lift<0){
  const u=rest(0),v=rest(1)
  let d0=k.feet[0].distanceTo(u),d1=k.feet[1].distanceTo(v)
  const i=still&&Math.abs(d0-d1)>.075?(d0>d1?0:1):1-k.last
  if(Math.max(d0,d1)<limit||(still&&[d0,d1][i]<limit*.77&&[d1,d0][i]<.196))return
  k.lift=i;k.last=i;k.age=0;k.from=k.feet[i].clone()
  k.duration=still?.19:clamp(.416/(.909+speed*.522),.109,.343)
 }
 const j=k.lift
 k.age+=dt
 const f=clamp(k.age/k.duration),travel=rest(j)
 if(!still){
  const aim=Math.min(.457,speed*k.duration*(1.405-f))
  travel.x+=k.tx*aim;travel.z+=k.tz*aim
 }
 const g=r.footing(travel.x,travel.z,y,.046)
 travel.y=clamp(g,y-.196,y+.31)
 // Once a heel is planted the whole limb solves against that ground point.
 const arch=Math.sin(PI*f)
 const foot=k.feet[j].copy(k.from).lerp(travel,smooth(f))
 foot.y+=arch*(.046+Math.min(.097,k.pace*.024)+.078*Math.max(0,travel.y-k.from.y))
 k.roll[j]=arch*(.21+.068*k.pace)*Math.cos(PI*f)
 if(f>=1){k.lift=-1;k.roll[j]=0}
}
export function sole(a,j,ordinary){
 const f=a.soles?.feet[j]
 if(!f||a.dead||a.kneel>.5||a.removed&48)return ordinary
 const x=f.x-a.x,z=f.z-a.z,u=Math.sin(a.yaw),v=Math.cos(a.yaw),s=a.scale
 if(x*x+z*z>.97)return ordinary
 return V(clamp((x*v-z*u)/s,-1.272,1.272),.14+clamp((f.y-a.y)/s,-.431,.813),clamp((x*u+z*v)/s,-1.32,1.32))
}
export function playerBody(r){
 const a=r.self
 Object.assign(a,{x:r.x,y:r.y,z:r.z,stride:r.stride,yaw:PI-r.yaw,speed:r.walk,kneel:r.lower/.553,tilt:-r.pitch*.75,
  weapon:r.weapon,swing:r.swing,guard:r.defend||0,threat:r.attackTime>0||r.defend>.01,load:r.holdStrike?ease(0,.387,r.charge):0,vy:r.vy})
 return a
}
export function aimEdge(forward,edge){
 // Re-orthogonalise the cutting edge against the blade axis.
 const y=forward.clone().normalize(),z=V().crossVectors(edge,y)
 if(z.lengthSq()<.0001)return Q().setFromUnitVectors(Y,y)
 z.normalize()
 const x=V().crossVectors(y,z).normalize()
 return Q().setFromRotationMatrix(M().makeBasis(x,y,z))
}
const cone=(a,b,t)=>a.multiplyScalar(1-t).addScaledVector(b,t).normalize()
export function cutArm(a,arm,shoulder,ready,hip,m,t,guard){
 const {wind:w,hit:h,finish:f,move,effort,lead:side}=m,sign=arm*2-1
 const s=a.swing,armed=sign===-1&&!!a.weapon,mercy=move==='wrench'
 const main=sign===((a.removed&4)?1:(a.removed&8)?-1:side)
 const awake=a.alertness??(a.threat?1:0)
 const swordRest=V(-.505,-.703,.533).lerp(V(-.422,.397,.818),awake).normalize()
 swordRest.y+=.058*Math.sin(t*2.176+a.id)
 let axis=swordRest.normalize(),edge=V(-.894,.146,-.149)
 let grip=ready
 if(guard>.001&&armed){
  axis=cone(axis,V(.781,.603,.162),guard);edge.lerp(V(-.295,.284,.808),guard)
 }
 if((s||a.load)&&!a.dead){
  let high=move==='hew'||move==='hook'||!s,back=move==='return',point=move==='point'||mercy
  const aimY=clamp(s?.aimY??-.21,-1.42,.66),aimX=clamp(s?.aimX||0,-.55,.55)
  const target=V(aimX,aimY,1).normalize()
  const scaleEff=clamp(effort)
  if(main){
   let raise,follow,from,to,leading
   if(high){
    raise=V(-.571,1.934,.126);follow=V(.376,-.116,1.311)
    from=V(-.339,.814,-.458);to=V(.372,-.992,.129);leading=V(.232,-1,-.114)
   }else if(point){
    raise=V(-.827,.641,-.101);follow=V(-.113,.692,1.921)
    from=V(.517,.234,.896);to=V(.136,.071,.953);leading=V(-.73,.14,.319)
   }else if(back){
    raise=V(.537,.573,.873);follow=V(-1.48,1.214,.694)
    from=V(.964,-.371,.077);to=V(-.931,.611,-.041);leading=V(-.874,.525,.216)
   }else{
    raise=V(-1.441,1.535,.218);follow=V(.873,.538,1.021)
    from=V(-.981,.418,-.171);to=V(.939,-.489,-.091);leading=V(.871,-.548,.147)
   }
   if(sign===1){raise.x*=-1;follow.x*=-1}
   const impact=V(aimX*.817+sign*(point?.092:.162),1.012+aimY*.793,1.955)
   if(!armed&&move!=='hook'&&!mercy){
    raise.set(sign*.732,.947,.261);follow.set(sign*.08,.973,1.249)
   }
   const centre=hip.clone().addScaledVector(raise,w).addScaledVector(impact,h).addScaledVector(follow,f)
   // Convert weighted offsets to the same space without double-translating the hip.
   grip.lerp(hip,scaleEff).add(centre.sub(hip))
   if(armed){
    axis.multiplyScalar(1-scaleEff).addScaledVector(from,w).addScaledVector(target,h).addScaledVector(to,f)
    if(axis.lengthSq()<.02)axis.copy(target)
    axis.normalize();edge.lerp(leading,scaleEff)
   }
  }else{
   // The free hand provides a counterweight, or protects the jaw on a thrust.
   const load=V(sign*.527,1.172,.847),reach=point?V(sign*.431,1.042,.413):V(sign*1.013,.32,-.292)
   const end=V(sign*.866,.377,.249)
   grip.lerp(hip,scaleEff).addScaledVector(load,w).addScaledVector(reach,h).addScaledVector(end,f)
  }
 }
 if(!a.dead){
  const reach=grip.clone().sub(shoulder)
  const max=armed?1.238:1.291
  if(reach.lengthSq()>max*max)grip.copy(shoulder).add(reach.setLength(max))
 }
 return {grip,blade:aimEdge(axis,edge)}
}
export function edgeSegment(a,pose){
 const i=(a.removed&4)?1:(a.removed&8)?0:pose.action.lead===1?1:0
 const arm=pose.limbs[i]
 const grip=pose.at(arm.grip)
 if(!arm.sword){
  const dir=grip.clone().sub(pose.at(arm.elbow)).normalize()
  return {from:grip.clone().addScaledVector(dir,-.08),to:grip.clone().addScaledVector(dir,.11),grip,breadth:.105}
 }
 const q=pose.frame.clone().multiply(arm.blade)
 const d=Y.clone().applyQuaternion(q)
 return {from:grip.clone().addScaledVector(d,.083),to:grip.clone().addScaledVector(d,steelLength(a.weapon)*a.scale),grip,breadth:a.weapon===2?.069:.052}
}


// Distance between two finite segments. Also covers a fist coincident with an
// endpoint and parallel blades. No allocation inside the closest-point loop.
const e=V(),l=V(),delta=V(),tip=V(),close=V()
export function contact(edge,body,skin=0){
 const {from,to,breadth}=edge
 e.subVectors(to,from)
 const E=e.lengthSq()
 let score=Infinity,out=null
 for(const c of body.hit){
  delta.subVectors(from,c.p);l.subVectors(c.q,c.p)
  const L=l.lengthSq(),B=e.dot(l),C=e.dot(delta),F=l.dot(delta),D=E*L-B*B
  let u=D>1e-10?clamp((B*F-C*L)/D):0
  let v=L>1e-10?(B*u+F)/L:0
  if(v<0||L<1e-10){v=0;u=E>1e-10?clamp(-C/E):0}
  if(v>1){v=1;u=E>1e-10?clamp((B-C)/E):0}
  tip.copy(from).addScaledVector(e,u);close.copy(c.p).addScaledVector(l,v)
  const gap=tip.distanceTo(close)-(breadth+c.r)
  if(gap>skin||gap>=score)continue
  score=gap
  out={id:c.id,p:tip.clone().lerp(close,.13),depth:gap}
 }
 return out
}
export function sweep(s,edge,body,skin=0){
 let result
 const prior=s.prior
 if(prior){
  const n=Math.min(6,Math.ceil(prior.to.distanceTo(edge.to)/.084))
  for(let i=1;i<n;i++){
   const k=i/n
   result=contact({from:prior.from.clone().lerp(edge.from,k),to:prior.to.clone().lerp(edge.to,k),breadth:edge.breadth},body,skin)
   if(result)break
  }
 }
 s.prior=edge
 return result||contact(edge,body,skin)
}
// Directional response shared by lost plate, wounds and hits taken on guard.
export function recoil(a,id,dir,power,plate=false){
 const u=Math.sin(a.yaw),v=Math.cos(a.yaw)
 a.shockX=clamp(dir.x*v-dir.z*u,-1,1)
 a.shockY=clamp(dir.y,-1,1)
 a.impactSize=clamp(power/(plate?41:29),.39,1.26)
 a.flinchId=id;a.flinch=.311
 const k=clamp(power*(plate?.025:.039),.17,2.14)
 a.reelX=dir.x*k;a.reelZ=dir.z*k
}
export function recoverFooting(r,a,dt){
 if(a.dead||a.hidden)return
 if(a.reject>0)a.reject=Math.max(0,a.reject-dt)
 if(!a.reelX&&!a.reelZ)return
 const x=a.x+a.reelX*dt,z=a.z+a.reelZ*dt
 const fade=Math.exp(-dt*8.46)
 if(!r.blocked(x,a.z,a.y,.281,1.65))a.x=x
 if(!r.blocked(a.x,z,a.y,.281,1.65))a.z=z
 a.reelX*=fade;a.reelZ*=fade
 if(Math.abs(a.reelX)+Math.abs(a.reelZ)<.042){a.reelX=a.reelZ=0}
}
export function clash(r,p,dir,power=1,guard=false){
 const fx=r.g.fx,rand=fx.r
 const glint=guard?[1.32,1.56,1.74]:[1.82,.81,.259]
 const n=Math.floor((r.g.q===0?9:17)*power)
 fx.flash(p,(guard?.112:.158)*power,glint,.097,r.g.reduced?.29:.74)
 const aim=dir.clone().normalize(),cross=V().crossVectors(aim,Y).normalize()
 for(let j=0;j<n;j++){
  const t=(rand()-.5)*2
  const v=V(0,.15+rand()*2.68,0).addScaledVector(cross,t*(2.347+rand()*3.24)).addScaledVector(aim,-.312-rand()*1.129)
  if(j%5===1)v.y*=1.53
  fx.event('spark',p,null,j%4?[1.913,.691,.131]:glint,.118+.311*rand(),.004+.013*rand(),.76+.74*rand(),v,10.97)
 }
 if(power>1)fx.event('dust',p,null,[.303,.249,.18],.467,.392,.236,V(0,.614,0))
}


// Separate near-camera projection of the same phases. The arm is foreshortened
// so the cutting edge passes the reticle without crossing the camera plane.
export function firstPerson(r){
 const s=r.swing,m=motion(s,r.holdStrike?ease(0,.387,r.charge):0)
 if(!s&&!r.weapon&&r.holdStrike)m.move='hook'
 const {wind:w,hit:h,finish:f,move,effort}=m
 const heavy=move==='hew'||move==='hook',back=move==='return',jab=move==='jab'
 const thrust=move==='point',steal=move==='wrench'
 let cock,through,impact,bladeStart,bladeEnd,edge
 const salute=clamp(r.defend+(r.blockRecoil||0)*.781)
 if(heavy){
  cock=V(.339,-.024,-.426);impact=V(.189,-.151,-.601);through=V(-.108,-.239,-.494)
  bladeStart=V(.391,.911,-.135);bladeEnd=V(-.281,-.794,-.528);edge=V(-.41,-.911,-.03)
 }else if(back){
  cock=V(-.137,-.139,-.407);impact=V(.079,-.139,-.649);through=V(.456,.011,-.424)
  bladeStart=V(-.931,.138,-.371);bladeEnd=V(.861,.317,-.331);edge=V(.861,.463,-.087)
 }else if(thrust||steal){
  cock=V(.229,-.185,-.331);impact=V(.057,-.073,-.726);through=V(.099,-.164,-.568)
  bladeStart=V(-.633,.282,-.751);bladeEnd=V(-.147,.188,-.973);edge=V(.612,.717,.149)
 }else{
  cock=V(.41,-.059,-.423);impact=V(.171,-.153,-.614);through=V(-.184,-.117,-.47)
  bladeStart=V(.633,.619,-.417);bladeEnd=V(-.911,-.207,-.387);edge=V(-.849,-.444,-.171)
 }
 const extent=r.weapon===2?.921:.697,axis=V(-.039,.591+.043*Math.sin(r.time*1.336),-.798).normalize()
 if(!r.weapon&&!steal){
  cock=heavy?V(.367,-.11,-.333):V(.294,-.138,-.344)
  impact=V(.021,-.021,-.748)
  through=heavy?V(-.128,-.133,-.473):V(.127,-.127,-.563)
 }
 const tip=V((-impact.x+.029)/extent,(-impact.y-.017)/extent,-.947).normalize()
 const present=V(.986,.147,.027)
 axis.lerp(V(-.884,.311,-.328),salute)
 present.lerp(V(-.341,-.942,.029),salute)
 axis.multiplyScalar(1-clamp(effort)).addScaledVector(bladeStart,w).addScaledVector(tip,h).addScaledVector(bladeEnd,f).normalize()
 present.lerp(edge,clamp(effort))
 const blade=aimEdge(axis,present)
 const shift=(grip,sign)=>{
  const main=steal||jab?sign<0:sign>0
  if(main){
   const lean=sign<0?-1:1
   const c=cock.clone(),k=impact.clone(),end=through.clone()
   c.x*=lean;k.x*=lean;end.x*=lean
   grip.multiplyScalar(1-clamp(effort)).addScaledVector(c,w).addScaledVector(k,h).addScaledVector(end,f)
  }else if(steal)grip.lerp(V(.384,-.34,-.404),clamp(effort))
  else{
   const across=sign<0?1:-1
   grip.multiplyScalar(1-clamp(effort)).addScaledVector(V(-.158*across,-.119,-.566),w)
   .addScaledVector(V(-.322*across,-.274,-.396),h).addScaledVector(V(-.203*across,-.168,-.53),f)
  }
  return grip
 }
 return {shift,blade,axis,weight:m.reach*(steal?.421:1),wind:w,live:m.live,heavy,back,thrust,steal,jab,guard:salute,hand:m.lead}
}
export function wrist(dir,axis=null,side=1,guard=0){
 if(axis){
  const x=axis.clone().normalize(),z=V().crossVectors(x,V(1,.08+.29*guard,.14-.657*guard)).normalize()
  if(z.lengthSq()<.001)z.copy(dir).normalize()
  return Q().setFromRotationMatrix(M().makeBasis(x,V().crossVectors(z,x).normalize(),z))
 }
 const z=dir.clone().normalize(),x=V().crossVectors(Y,z).normalize()
 return Q().setFromRotationMatrix(M().makeBasis(x,V().crossVectors(z,x).normalize(),z)).multiply(rot(-.071,0,side*(.486+.53*guard)))
}

