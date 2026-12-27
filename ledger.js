// The ledger stores changes, not GPU buffers. A fresh copy of the exact district
// is generated first, then support changes, people and belongings are reapplied.
import {V,PI,TAU,clamp} from './forge.js'
import {FIXED,FALL,SEEK,HOME,GONE} from './ruin.js'
import {defineBuild} from './civic.js'
import {safeFoot} from './population.js'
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
fields.push('bond','sundered','bypassed','sutured','exchanged')
bodyFields.push('shockUntil','stun')
const actor=a=>props(a,bodyFields)
export function previous(id=selectedCity()){ 
 try{
  let str=localStorage.getItem(branchKey(id))
  if(!str)return null
  let data=JSON.parse(str)
  return data&&data.v===3&&data.hero&&data.actors?.length===40&&Number.isFinite(data.area?.x)&&Array.isArray(data.changes)?data:null
 }catch{return null}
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
  mods.push([n.id,n.state===0?0:n.pane>=0?HOME:GONE,n.hp,n.opened?1:0])
 }
 return {
  v:3,n:r.initialSize,age:Date.now(),random:r.r.state(),
  owners:r.world.sites.map(b=>b.owner),
  area:props(r,fields),hero:actor(r.self),tools:[...r.tools],actors:r.actors.map(actor),
  changes:mods,builds:r.builds.map(n=>[n.x,n.y,n.z,n.yaw,n.plan,n.parents]),
  loot:r.loot.filter(n=>!n.gone).map(n=>({...n,p:n.p.toArray()})),
  blood:r.blood.slice(-70),riding:r.riding,air:r.air.p.toArray(),cursor:r.active,playerHome:r.asleep,
  veil:r.world.fallen,blueprint:r.plan,score:r.g.wire.strokes,
  fuses:r.fuses.filter(n=>!n.detonated&&!n.defused).map(n=>[n.id,Math.max(.714,n.fuse-r.time)])
 }
}
export function saveCity(r,explicit=false){
 if(r.rebuilding)return false
 try{
  localStorage.setItem(branchKey(r.slot??0),JSON.stringify(archive(r)))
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
   if(a.dead)a.fallAge=1.5
   if(a.angry)a.repeat=1.121
   actorPose(a,r.time)
  })
  r.blood=data.blood||[]
  r.loot=data.loot.map(x=>({...x,p:V(...x.p)}))
  w.elapsed=r.time
  for(const [id,state,hp,opened] of data.changes){
   const n=w.nodes[id]
   if(!n)continue
   n.state=state;n.hp=hp;n.opened=!!opened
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

