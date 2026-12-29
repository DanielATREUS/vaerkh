// The last throw can be intercepted exactly once. Rewind restores the city
// at release, before gravity advances even a single step. The gauntlet's
// impulse is already committed. Only a change of hearts can alter the debt.
import {V,clamp,smooth,mix} from './forge.js'
import {keepInstant} from './hourglass.js'
import {remembers} from './secondfall.js'
import {photograph} from './backspin.js'

export const span=8,grace=10
const pulseAt=a=>V(a.x,a.y+1.356-.488*a.kneel,a.z)
export function throwMark(r,a){
 r.take=null
 if(!a?.iron?.flung||a.dead||!r.tools.has('wire')||!r.tools.has('fist')||r.mend.length||r.rebuilding||r.asleep||r.suspended||r.back)return
 r.g.sfx.phrase('cast')
 const resume=keepInstant(r)
 r.take={id:a.id,at:r.time,resume,frames:[],next:r.time,used:0,sparse:1,damage:[],path:[pulseAt(a)]}
 if(r.bank.pieces)photograph(r)
}
export function timeToSpare(r){
 return r.take&&r.time-r.take.at<span&&!r.asleep&&!r.riding&&!r.panel&&r.active==='lift'
}
export function mindImpact(r,a,house){
 if(r.take&&!r.take.damage.some(d=>d.house===house.houseId))
  r.take.damage.push({house:house.houseId,id:a.id})
 const e=r.after
 if(e?.until>r.time&&e.house===house.houseId&&e.paid==null){
  e.paid=a.id
  if(e.was===a.id)return
  const prior=r.actors[e.was]
  if(prior.dead)return
  e.changed=true;r.interventions=(r.interventions||0)+1
  remembers(r,e)
  r.record('La casa '+(house.houseId+1)+' cayó dos veces. Primero se paró el corazón de '+prior.name+'. Esta vez, el de '+a.name+'.',
   'House '+(house.houseId+1)+' fell twice. First it stopped '+prior.name+'’s heart. This time it stopped '+a.name+'’s.')
  r.changed()
 }
}
export function rewind(r){
 if(!timeToSpare(r))return false
 const t=r.take,g=r.g,n=t.frames.length
 const elapsed=r.time-t.at,loss=t.damage.find(b=>b.id!==t.id)||t.damage[0]
 if(elapsed<.26)return false
 g.sfx.hush()
 t.resume()
 r.clear();r.take=null
 r.rewinds=(r.rewinds||0)+1
 r.switch('listen');r.firstThread=0;r.sense=.804
 r.bannerTime=r.toastEnd=r.whisperTime=r.zoneTTL=0
 r.g.wire.cd=r.g.wire.fade=0
 const a=r.actors[t.id],previous=loss?r.actors[loss.id]:null
 r.suspended={id:a.id,before:previous?.id,house:loss?.house,start:r.sutured||0,
   time:0,limit:grace,path:t.path,next:0,attempt:0,from:[r.yaw,r.pitch],priorThird:r.third}
 const freeze=r.suspended
 if(previous?.id===0&&a.id===1&&!r.wanted[1]&&!r.heat[1]){
  freeze.witnesses=r.actors.filter(p=>p.faction===1&&p.id!==1&&!p.dead&&!p.angry&&!p.grudge&&!p.friend&&p.target!==-1).map(p=>p.id)
 }
 // Adjust the view, never the release velocity. A narrow portrait screen
 // needs the midpoint of the two chests rather than the old crosshair.
 if(previous&&previous!==a&&!previous.dead){
  const A=pulseAt(a).sub(r.eye).normalize(),B=pulseAt(previous).sub(r.eye).normalize()
  if(A.dot(B)>.11){
   const f=A.add(B).normalize(),m=Math.atan2(f.x,-f.z)-r.yaw
   freeze.to=[r.yaw+Math.atan2(Math.sin(m),Math.cos(m)),Math.asin(clamp(f.y,-1,1))]
  }
 }
 if(!g.reduced&&n>=3)r.back={frames:t.frames,age:0,length:clamp(.371+.488*elapsed,.47,2.34),i:n-1}
 if(g.reduced&&freeze.to){[r.yaw,r.pitch]=freeze.to}
 r.third=false
 g.sfx.phrase('turn')
 g.sfx.play('windBack',.92,1.061)
 r.changed()
 return true
}
const panTime=.43
function framePair(r,p){
 const k=r.g.reduced?1:smooth(p.time/panTime)
 r.yaw=mix(p.from[0],p.to[0],k);r.pitch=mix(p.from[1],p.to[1],k)
}
export function commitThrow(r){
 const moment=r.suspended
 if(!moment||r.back)return
 const changed=(r.sutured||0)>moment.start
 r.suspended=null;r.third=moment.priorThird
 r.after={id:moment.id,house:moment.house,was:moment.before,witnesses:moment.witnesses,charge:Math.min(2,r.wanted[1]),joined:changed,until:r.time+6.11,at:r.time}
 // Fast keys can join the two marks before the camera reaches them.
 // Ease through the rest of the same pan without changing the impulse.
 if(changed&&moment.to&&!moment.steer&&!r.third&&!r.g.reduced&&moment.time<panTime)
  r.after.pan={from:moment.from,to:moment.to,time:moment.time}
 r.record('Rebobinaste el lanzamiento de '+r.actors[moment.id].name+'.','You rewound the throw of '+r.actors[moment.id].name+'.')
 r.g.wire.cancel();r.switch('lift')
 if(!changed)r.firstThread=0
 r.g.sfx.phrase('land')
 r.g.sfx.play('springLock',.743,1.4)
 r.toastEnd=r.whisperTime=0
 if(changed)r.bannerTime=Math.min(r.bannerTime,r.time+.39)
 r.heartTick=0;r.changed()
}
export function clockStep(r,dt){
 const g=r.g,film=r.back,t=r.take,p=r.suspended
 if(t){
  if(!timeToSpare(r)||r.gripped||r.held){r.take=null}
  else{
   const a=r.actors[t.id]
   if(a.iron?.flung&&t.path.length<96&&t.path.at(-1).distanceToSquared(pulseAt(a))>.021)
    t.path.push(pulseAt(a))
  }
 }
 if(film){
  film.age+=dt
  if(film.age>=film.length||g.reduced){
   r.back=null;g.sfx.play('latch',.992,.784)
  }
  return true
 }
 if(p){
  p.time+=dt
  if(p.time>=p.next){
   p.next=p.time+Math.max(.458,1.27-p.time*.081)
   g.sfx.play('heartbeat',.798,.89+p.time*.027)
  }
  if(p.to&&!p.steer&&p.time<.528)framePair(r,p)
  const x=Number(r.keys.has('ArrowRight'))-Number(r.keys.has('ArrowLeft'))
  const y=Number(r.keys.has('ArrowDown'))-Number(r.keys.has('ArrowUp'))
  if(x||y)r.lookBy(x*dt*1.23,y*dt)
  if(g.wire.drawing)p.steer=true
  r.camera()
  if(p.time>=p.limit&&(!g.wire.down||p.time>p.limit+2.35)||(r.sutured||0)>p.start){
   commitThrow(r)
   r.clockReleased?.()
  }
  return true
 }
 const e=r.after
 if(e){
  if(e.pan){
   e.pan.time+=dt;framePair(r,e.pan)
   if(e.pan.time>=panTime)e.pan=null
  }
  if(r.time>e.until)r.after=null
  else if(e.changed&&!e.told&&r.time-e.at>1.17){
   e.told=true
   const first=r.actors[e.was],last=r.actors[e.paid]
   if(!first.dead&&!last.dead){
    r.banner(r.say(first.name+' sigue en pie',first.name+' is still standing'),
     r.say('El golpe pasó a '+last.name,last.name+' took the shock'))
    if(r.deeds.secondFall&&!r.deeds.secondFall.outcome)r.bannerTime=r.time+1.191
   }
  }
 }
 return false
}

