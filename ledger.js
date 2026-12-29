// The ledger stores changes, not GPU buffers. A fresh copy of the exact district
// is generated first, then support changes, people and belongings are reapplied.
import {V,Q,PI,TAU,clamp} from './forge.js'
import {FIXED,FALL,SEEK,HOME,GONE} from './ruin.js'
import {defineBuild} from './civic.js'
import {safeFoot} from './population.js'
import {fold,unfold} from './ragdoll.js'
import {actorPose} from './actors.js'
import {registerHeart} from './pulseMesh.js'
const key='vaerkh.salt.v3'
const branchKey=id=>id===0?key:key+'.city'+id
export function selectedCity(){
 try{
  const c=Number(localStorage.getItem(key+'.active'))
  return c===1||c===2?c:0
 }catch{return 0}
}
export function enterCity(id,copyFrom=null){
 // Bind every live game to the slot that opened it. A switch in another
 // tab must never redirect an autosave to a different city's history.
 if(![0,1,2].includes(id))return false
 try{
  if(copyFrom!=null){
   if(id===copyFrom||localStorage.getItem(branchKey(id))!=null||![0,1,2].includes(copyFrom))return false
   const source=previous(copyFrom)
   if(!source)return false
   source.age=Date.now()
   localStorage.setItem(branchKey(id),JSON.stringify(source))
  }
  localStorage.setItem(key+'.active',String(id))
  return true
 }catch{return false}
}
const fields='echoes imprint x y z yaw pitch crouch third time ore coins vials weapons weapon spares level rep wanted heat deeds changes crimes slain collateral bled returns saves spells allies log home pin seal evac free exposed made repaired pledge toppled lost shatter maxChain seams scorches dismembered parries zone rubble'.split(' ')
const bodyFields='commandedBy formerMask forgive skillUsed suspicion x y z yaw tilt hp plate source removed exposed cape tissue drain drip weapon dead kneel injured stolen angry friend seen trust talked story bag purse known grudge follow station evac alarm home alert target flee hood resurrection given'.split(' ')
const props=(o,keys)=>Object.fromEntries(keys.filter(k=>o[k]!==undefined).map(k=>[k,o[k]]))
fields.push('rewinds','interventions','binds','intercepts','bond','sundered','bypassed','sutured','exchanged')
bodyFields.push('recovery','iron','shockUntil','stun','duckUntil','danger')
const actor=a=>props(a,bodyFields)
export function previous(id=selectedCity()){ 
 try{
  let str=localStorage.getItem(branchKey(id))
  if(!str)return null
  let data=JSON.parse(str)
  return data&&data.v===3&&data.hero&&data.actors?.length===40&&Number.isFinite(data.area?.x)&&Array.isArray(data.changes)?data:null
 }catch{return null}
}
// A lifted shard has left the pile. Keep its exact mesh, pose and momentum
// independently from the structure, even when the owner is already gone.
function packIron(e){
 if(!e)return null
 const chip=e.chip?[e.chip.pool.name,e.chip.s.toArray(),e.chip.size,e.chip.socket]:null
 return [e.id,e.p.toArray(),e.q.toArray(),e.v?.toArray(),!!e.strong,e.elapsed,chip]
}
function unpackIron(r,row,map){
 if(!row)return null
 const [id,p,q,v,strong,elapsed,shape]=row,n=r.world.nodes[map(id)]
 if(!n||n.state!==GONE)return null
 const piece={id:n.id,p:V(...p),q:Q().fromArray(q).normalize(),elapsed,strong}
 if(v)piece.v=V(...v)
 if(shape){
  let pool=r.bank.pools.get(shape[0])
  if(!pool)return null
  piece.chip={n,pool,s:V(...shape[1]),size:shape[2],socket:shape[3]}
 }else n.held=true
 return piece
}
export function archive(r){
 const mods=[]
 const returning=new Set(r.mend.map(x=>x.n))
 for(const n of r.world.nodes){
  if(returning.has(n)){
   if(n.opened)mods.push([n.id,0,n.max,1])
   continue
  }
  if(n.state===0&&n.hp===n.max&&!n.opened)continue
  const row=[n.id,n.state===0?0:n.pane>=0?HOME:GONE,n.hp,n.opened?1:0]
  if(n.scar&&n.state===FIXED)row.push(n.scar.toArray())
  mods.push(row)
 }
 return {
  v:3,n:r.initialSize,age:Date.now(),random:r.r.state(),
  owners:r.world.sites.map(b=>b.owner),
  breath:r.gripped?r.wind:null,
  held:packIron(r.held),thrown:r.flung.map(packIron),
  ruins:r.faults.pack(),area:props(r,fields),hero:actor(r.self),tools:[...r.tools],actors:r.actors.map(a=>a.dead?{...actor(a),rest:fold(a)}:actor(a)),
  changes:mods,builds:r.builds.map(n=>[n.x,n.y,n.z,n.yaw,n.plan,n.parents]),
  loot:r.loot.filter(n=>!n.gone).map(n=>({...n,p:n.p.toArray()})),
  blood:r.blood.slice(-70),riding:r.riding,air:r.air.p.toArray(),cursor:r.active,playerHome:r.asleep,
  veil:r.world.fallen,blueprint:r.plan,score:r.g.wire.strokes,
  fuses:r.fuses.filter(n=>!n.detonated&&!n.defused).map(n=>[n.id,Math.max(.714,n.fuse-r.time)])
 }
}
export function saveCity(r,explicit=false){
 if(r.pillar||r.slot===null){
  if(explicit)r.note(r.say('El recuerdo deja intacta tu partida.','Your saved life is untouched.'))
  return false
 }
 if(r.rebuilding)return false
 try{
  localStorage.setItem(branchKey(r.slot??0),JSON.stringify(archive(r)))
  if(explicit)r.take=null
  r.saveFailed=false;r.savedAt=r.time;r.unsaved=false;r.lastMark=[r.x,r.y,r.z]
  if(explicit)r.note(r.say('Partida guardada en este navegador','Saved in this browser'))
  r.hasSave=true
  return true
 }catch{
  r.saveFailed=true
  if(explicit)r.note(r.say('Este navegador no permite guardar la partida','This browser blocks local saves'),3.567)
  return false
 }
}
export function restoreCity(r,data=previous()){
 if(!data||data.v!==3)return false
 const w=r.world
 // Older ledgers stored the player's buildings immediately after the old
 // district. Translate their ids when a new set of interior pieces is appended.
 const before=data.n,offset=r.initialSize-before
 if(offset<0||before<w.legacySize||!Number.isInteger(offset))return false
 const map=id=>id>=before?id+offset:id
 if(offset){
  data=structuredClone(data)
  for(const entry of data.builds)if(entry[5])entry[5]=entry[5].map(map)
  for(const mod of data.changes)mod[0]=map(mod[0])
  for(const fuse of data.fuses||[])fuse[0]=map(fuse[0])
  for(const piece of data.area.rubble||[])piece[4]=map(piece[4])
 }
 r.rebuilding=true
 try{
  for(const entry of data.builds)defineBuild(r,...entry,true)
  const ids=data.owners
  if(Array.isArray(ids)&&ids.length===w.sites.length&&new Set(ids).size===ids.length&&ids.every(id=>Number.isInteger(id)&&id>=0&&id<ids.length))
   ids.forEach((id,j)=>registerHeart(w,w.sites[j],id))
  const propsArea=props(data.area,fields)
  Object.assign(r,propsArea)
  r.r.restore(data.random);r.tools=new Set(data.tools);r.g.t=r.g.stage=r.g.elapsed=r.time
  r.plan=data.blueprint||0;r.g.wire.strokes=data.score||0
  r.active='strike'
  Object.assign(r.self,actor(data.hero))
  r.self.faction=(r.self.plate[1]&&r.actors[r.self.source[1]]?.faction)||0
  r.actors.forEach((a,i)=>{
   Object.assign(a,actor(data.actors[i]))
   if(a.dead){a.fallAge=1.5;unfold(a,data.actors[i].rest,actorPose(a,r.time))}
   if(a.iron?.held){
    if(!r.gripped&&r.tools.has('fist')&&a.plate[1]>0&&!a.dead&&!data.playerHome&&!data.riding){
     r.gripped=a;r.active='lift'
    }else a.iron.held=false
   }
   if(a.angry)a.repeat=1.121
   actorPose(a,r.time)
  })
  r.blood=data.blood||[]
  r.loot=data.loot.map(x=>({...x,p:V(...x.p)}))
  w.elapsed=r.time
  for(const [id,state,hp,opened,scar] of data.changes){
   const n=w.nodes[id]
   if(!n)continue
   n.state=state;n.hp=hp;n.opened=!!opened
   if(scar)n.scar=V(...scar)
   if(state!==FIXED)w.broken++
   if(state===HOME&&n.pane>=0)w.recovered[n.side]++
  }
  if(offset){
   // Newly introduced fittings must not reappear above an existing ruin.
   let lost=1
   while(lost){
    lost=0
    for(const n of w.nodes)if(n.state===FIXED&&n.support.length&&!n.support.some(p=>p.state===FIXED)){
     n.state=GONE;w.broken++;lost++
    }
   }
  }
  if(r.gripped&&Number.isFinite(data.breath))r.wind=clamp(data.breath,0,100)
  r.faults.unpack(data.ruins,map)
  r.flung=(data.thrown||[]).map(row=>unpackIron(r,row,map)).filter(Boolean)
  if(!data.riding&&!data.playerHome&&r.self.hp>0&&r.tools.has('fist')){
   r.held=unpackIron(r,data.held,map)
   if(r.held)r.active='lift'
  }
  w.fallen=[...data.veil]
  if(r.exposed){w.keystone.shielded=false;w.eye.shielded=false}
  if(data.fuses)for(let [id,left] of data.fuses){
   let n=w.nodes[id];if(n?.state===0){n.fuse=r.time+left;r.fuses.push(n)}
  }
  if(r.free){
   Object.assign(r.air,{mode:'circle',release:r.time-7})
   r.air.p.fromArray(data.air)
  }
  if(r.self.hp<=0||data.playerHome){
   r.self.hp=r.self.max
   ;[r.x,r.y,r.z]=safeFoot(r,r.home[0],r.home[2]);r.shield=4.113;r.heat.fill(0)
  }else if(data.riding&&r.free){
   r.riding=true;r.air.mode='ride';r.air.start=r.time-4
   r.air.from=r.air.p.clone();r.air.yaw=r.yaw;r.air.bank=0
  }else if(r.blocked(r.x,r.z,r.y,.26,1.187)){
   ;[r.x,r.y,r.z]=safeFoot(r,r.x,r.z)
  }
  r.saveFailed=false;r.savedAt=r.time;r.unsaved=false;r.lastMark=[r.x,r.y,r.z];r.hasSave=true
  return true
 }finally{r.rebuilding=false}
}


// Taking a memory into the city is the one explicit exception to its
// no-save rule. Even an unreadable or newer save occupies its slot.
export function emptyLife(k){
 if(!Number.isInteger(k)||k<0||k>2)return false
 try{return localStorage.getItem(branchKey(k))===null}catch{return false}
}
export function canKeep(r){
 const x=r?.deeds?.secondFall
 return !!(r?.pillar&&r.slot===null&&(x?.outcome==='iron'||x?.outcome==='blood')&&!r.rebuilding&&!r.suspended&&!r.back&&!r.ready&&!r.asleep)
}
export function keepLife(r,k){
 if(!canKeep(r)||!emptyLife(k))return false
 const dest=branchKey(k)
 let payload,placed=false
 try{
  payload=JSON.stringify(archive(r))
  // Check again after serialization. A different tab may have continued.
  if(!emptyLife(k))return false
  localStorage.setItem(dest,payload)
  placed=true
  if(localStorage.getItem(dest)!==payload||!previous(k))throw Error('Unreadable life')
  localStorage.setItem(key+'.active',String(k))
 }catch{
  // Never erase a later write by a different tab on quota failure.
  try{if(placed&&localStorage.getItem(dest)===payload)localStorage.removeItem(dest)}catch{}
  return false
 }
 r.pillar=null;r.take=null;r.slot=k;r.hasSave=true
 r.saveFailed=false;r.unsaved=false;r.savedAt=r.time;r.lastMark=[r.x,r.y,r.z]
 return true
}
