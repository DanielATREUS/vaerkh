import {V,PI,TAU,rot,clamp,smooth,mix,ease} from './forge.js'
import {otherId} from './kin.js'
import {dist,sq,faces,sees,line} from './sight.js'
import {fire,cyan,gold} from './effects.js'
export const tools=['wire','core','fist','crown']
export const armourMax=[42,77,32,32,38,38]
export const plateModel=['helm','torso','shoulder','shoulder','greave','greave']
export const titles={
 pulse:['Segundo corazón','Second heart'],plateDoor:['Placa de la casa','House plaque'],listen:['Oír la sangre','Listen to blood'],phials:['Botica de sangre','Blood dispensary'],faces:['Mercado de rostros','Face market'],
 salt:['La Sal','The Salt'],guard:['Guardia negra','Black Guard'],cinders:['Los Ascua','The Embers'],
 0:['Casco','Helm'],1:['Coraza','Breastplate'],2:['Brazo derecho','Right arm'],3:['Brazo izquierdo','Left arm'],4:['Pierna derecha','Right leg'],5:['Pierna izquierda','Left leg'],
 head:['Cabeza','Head'],torso:['Pecho','Chest'],
 blade:['Cuchilla de sangrador','Bleeder’s knife'],falx:['Falce de la Guardia','Guard’s falchion'],
 wire:['Hilo monomolecular','Monofilament'],core:['Molde de fundición','Foundry mould'],fist:['Guante magnético','Lodestone gauntlet'],crown:['Corona de ecos','Crown of echoes'],
 heal:['Ampolla de sangre','Blood vial'],coin:['Óbolos','Obols'],ore:['Chatarra','Scrap'],boot:['Grebas','Greaves'],coat:['Coraza','Breastplate'],visor:['Yelmo de guardia','Guard helm'],brace:['Brazales','Vambraces'],
 body:['Cuerpo','Body'],strike:['Cuerpo a cuerpo','Melee'],cut:['Hilo','Wire'],lift:['Imán','Magnet'],build:['Construir','Build'],fire:['Aliento','Breath'],flare:['Pavesas','Cinders'],
 bare:['Puños','Fists'],plate:['Placa','Plate'],rumour:['Rumor','Rumour'],anchor:['Tensor','Tension lock'],
 wall:['Muro','Wall'],glass:['Vidriera','Glass'],bearing:['Pilar','Pillar'],slab:['Forjado','Slab'],bridge:['Puente','Bridge'],chain:['Cadena','Chain'],boiler:['Caldera','Boiler'],case:['Arcón','Chest'],cache:['Arcón','Chest'],forge:['Fragua','Forge'],roof:['Tejado','Roof'],pin:['Cerrojo','Lock'],heart:['Rosetón','Rose window'],mask:['Máscara','Mask'],keep:['Baluarte','Bastion'],ledge:['Balcón','Balcony'],lintel:['Dintel','Lintel'],stone:['Sillar','Masonry'],rail:['Baranda','Railing'],fixture:['Herraje','Fixture'],cloth:['Paño','Banner'],altar:['Altar','Altar'],deck:['Pasarela','Walkway'],ramp:['Peldaño','Tread'],flooring:['Rellano','Landing'],rotor:['Turbina','Turbine'],flue:['Chimenea','Chimney'],drain:['Desagüe','Drain'],quay:['Muelle','Quay'],shelter:['Refugio','Shelter'],post:['Columna','Column'],bomb:['Caldera de asedio','Siege boiler'],pier:['Muelle','Pier'],shrine:['Santuario','Shrine'],gate:['Portón','Gate'],
 tax:['Recaudador','Collector'],medic:['Cirujana de la Sal','Salt surgeon'],mason:['Cantero','Mason'],trader:['Mercader','Trader'],miner:['Chatarrero','Scrapper'],smith:['Forjador','Smith'],runner:['Contrabandista','Smuggler'],pilgrim:['Peregrino','Pilgrim'],priest:['Custodio del coro','Choir keeper'],gaoler:['Carcelero','Gaoler'],oracle:['Testigo','Witness'],captain:['Capitana','Captain'],chief:['Maestra de las fraguas','Mistress of the forges']
}
export const factionName=i=>['salt','guard','cinders'][i]
export const zoneNames=[['',''],['Calle de la Sal','Salt Street'],['Las Fundiciones','The Foundries'],['El Velo','The Veil'],['Las Agujas','The Spires'],['Dársenas de hierro','Iron Docks'],['El Coro Mudo','The Silent Choir'],['Las Murallas','The Ramparts']]
export const zoneName=(r,i)=>r.say(...zoneNames[i])
export function label(r,id){
 return titles[id]?r.say(...titles[id]):String(id??'')
}
export function partName(r,i){return label(r,i===0?'head':i===1?'torso':i)}
export function beginLife(r){
 Object.assign(r,{
  echoes:[],imprint:null,ore:0,coins:3,vials:1,tools:new Set(),weapons:[true,false,false],spares:[],active:'strike',prevActive:'strike',
  rep:[0,0,0],wanted:[0,0,0],heat:[0,0,0],deeds:{},changes:0,crimes:0,slain:0,collateral:0,bled:0,returns:0,saves:0,
  spells:[],allies:[],panel:'',subject:null,actionLine:'',hover:null,hot:null,under:null,drawback:false,
  guardTime:0,shield:0,parries:0,binds:0,intercepts:0,defend:0,charge:0,cool:0,hitStop:0,damageKick:0,wind:100,attackTime:0,blockAge:1,
  danger:0,lockTime:0,healTime:0,stagger:0,bullet:0,dialogueTime:0,delight:0,viewKick:0,
  bannerTime:0,bannerName:'',whisper:'',whisperTime:0,whisperer:null,tintTime:0,
  level:0,selected:0,savedAt:0,voice:0,signs:[],injury:0,returnClock:0,talkCount:0,resting:0,canAct:true,
  bagSelect:0,shopTab:0,bagPage:0,ashen:0,panelPage:0,due:null,focusAge:0,recordDue:0,
  made:0,repaired:0,pledge:null,pin:null,home:[0,0,20.411],seal:false,evac:false
 })
}
export function grant(r,type,qty=1,silent=false){
 let a=r.self,learnt=false
 if(type==='ore')r.ore+=qty
 else if(type==='coin')r.coins+=qty
 else if(type==='heal')r.vials+=qty
 else if(type==='blade'||type==='falx'){
  let key=type==='blade'?1:2
  if(r.weapons[key])r.ore+=key+1
  else{
   r.weapons[key]=true
   if(r.weapon<key)r.weapon=key
   r.active='strike'
   learnt=true
  }
 }else if(type==='boot'||type==='coat'||type==='brace'||type==='visor'){
  for(let id of type==='boot'?[4,5]:type==='coat'?[1]:type==='brace'?[2,3]:[0])fitPlate(r,{slot:id,hp:armourMax[id],from:-1},true)
 }else if(tools.includes(type)){
  if(r.tools.has(type))r.ore+=5
  else{
   r.tools.add(type);learnt=true;r.level++
   if(type==='core')r.ore+=7
   if(type==='crown')r.spells.push('revive')
   const hints={
    wire:['El hilo corta el metal. Si eliges «Oír la sangre», une dos marcas para intercambiar heridas y casas.','Wire cuts metal. Choose “Listen to blood” and join two marks to trade wounds and houses.'],
    core:['Levanta muros, puentes y refugios con chatarra.','Build walls, bridges and shelters out of scrap.'],
    fist:['Atrae una piedra o a alguien con coraza. Pulsa de nuevo para lanzar.','Pull stone or a person in armour. Press again to throw.'],
    crown:['La corona puede devolver el pulso a un muerto o guardar su rostro en tu equipo.','The crown can revive a fallen citizen or keep their face in your gear.']
   }
   r.record(...hints[type])
  }
 }
 if(!silent){
  const suffix=qty>1?' ×'+qty:''
  if(learnt)r.banner(label(r,type),r.say('Adquirido','Acquired'))
  else r.note(label(r,type)+suffix)
  r.g.sfx.play(learnt?'chime':'take',.819,learnt?1.271:.923+r.r()*.218)
 }
 r.changed()
 return learnt
}
export function fitPlate(r,item,auto=false,replace=true){
 const {slot,hp,from}=item,a=r.self
 if(hp<=0)return false
 if(auto&&a.plate[slot]>=hp&&from<0){
  if(r.spares.length<48)r.spares.push(item);else r.ore+=2
  return false
 }
 if(replace&&a.plate[slot])removePlate(r,slot)
 a.plate[slot]=hp;a.source[slot]=from??-1
 if(slot===0)r.imprint=null
 a.faction=(a.source[1]>=0?r.actors[a.source[1]]?.faction:0)||0
 if(slot===1){a.cape=!!a.faction;a.exposed=false}
 if(!auto)r.g.sfx.play('dress',.889,1.027)
 r.changed();return true
}
export function removePlate(r,slot){
 const a=r.self
 if(a.plate[slot]){
  const item={slot,hp:a.plate[slot],from:a.source[slot]}
  if(r.spares.length<48)r.spares.push(item);else r.ore+=2
  a.plate[slot]=0;a.source[slot]=-1
  if(slot===1){a.faction=0;a.cape=false}
  r.changed()
 }
}
export function heal(r){
 if(r.vials<1){r.note(r.say('Sin sangre de reserva','No blood in reserve'));return false}
 if(r.self.hp>=r.self.max){r.note(r.say('Pulso estable','Pulse stable'));return false}
 r.vials--;r.self.hp=Math.min(r.self.max,r.self.hp+47);r.healTime=.937
 r.g.sfx.play('take',.74,.839);r.note(r.say('Sangre repuesta','Blood restored'));r.changed();return true
}
export function identity(r,a=null){
 const hero=r.self,id=hero.plate[0]?hero.source[0]:r.imprint
 if(id==null||id<0||!r.actors[id])return null
 const mask=r.actors[id]
 if(a&&(a.id===id||a.seen||a.known||a.friend&&a.commandedBy!==id))return null
 return mask
}
export function putLoot(r,type,p,qty=1,info=null){
 let at=p.clone()
 at.y=Math.max(at.y,r.floor(at.x,at.z,at.y-.258)+.197)
 if(r.loot.length>180){
  r.loot=r.loot.filter(n=>!n.gone)
  if(r.loot.length>180)r.loot.splice(Math.max(0,r.loot.findIndex(x=>x.type==='ore')),1)
 }
 let old=type==='ore'&&r.loot.find(n=>n.type==='ore'&&!n.gone&&n.p.distanceToSquared(at)<4.579)
 if(old){old.qty+=qty;return old}
 const drop={type,p:at,qty,info,gone:false,birth:r.time,id:++r.lost,phi:r.r()*TAU}
 r.loot.push(drop);return drop
}
export function drawLoot(r){
 for(let item of r.loot){
  if(item.gone||sq(r,item.p)>1276)continue
  let {p,type,qty,info,phi}=item
  const b=r.bank,t=r.time+phi
  let name=info?.slot!==undefined?plateModel[info.slot]:type==='blade'?'sabre':type==='falx'?'falx':type==='heal'?'vial':'scrap'
  const blade=type==='blade'||type==='falx'
  let pos=p.clone();pos.y-=blade?.134:type==='ore'?.064:type==='heal'?.144:0
  b.draw(name,pos,rot(blade?PI*.474:0,phi,blade?.029:.25),blade?.483:info?.slot!==undefined?.425:1)
  let c=tools.includes(type)?cyan:gold
  if(sq(r,p)<61)r.g.fx.glow(p,.317+.099*Math.sin(t*4.181),c,.446)
 }
}
export function rep(r,f,amount){
 const old=r.rep[f]
 r.rep[f]=clamp(r.rep[f]+amount,-100,100)
 r.changed()
}
export function soften(r,f){
 for(let a of r.actors)if(a.faction===f&&!a.dead&&!a.grudge){
  a.angry=false;a.focus=null;a.swing=null;a.alert=0;a.threat=false
 }
 r.wanted[f]=0;r.heat[f]=0
 r.changed()
}
export function report(r,a,serious=1,stealth=false){
 // A witness remembers the wearer's true face. The testimony never changes if
 // the player subsequently puts on a stolen helm.
 const kin=otherId(a.id)
 const f=a.faction,nearby=r.actors.filter(b=>b!==a&&!b.dead&&(!b.friend||b.id===kin&&serious>=2)&&sees(r,b,r,stealth?9.25:14.25,r.crouch?.897:1.381))
 let caught=!stealth||sees(r,a,r,5,r.crouch?.831:1.511)
 if(stealth&&!caught&&!nearby.length){
  r.crimes++;r.changed()
  return false
 }
 r.crimes++;r.wanted[f]+=serious;r.heat[f]=Math.max(r.heat[f],19+serious*8)
 rep(r,f,-(serious===1?9:serious===2?18:31))
 const who=[...nearby];if(caught)who.push(a)
 for(const b of who){
  if(!b||b.dead)continue
  b.seen=true;b.alert=r.time+20+6*serious;b.target=-1
  const blood=b.id===kin&&serious>=2
  if(blood){b.grudge=true;b.commandedBy=null;b.trust=0;r.record(b.name+' te vio atacar a '+a.name+'. Tu alianza con '+b.name+' ya no vale nada.',b.name+' saw you attack '+a.name+'. You have lost their trust.')}
  if(blood||b===a||b.faction===f||b.faction===1&&f!==2){
   b.angry=true;b.friend=false;b.follow=false
   if(b===a&&serious>=2)b.grudge=true
   if(b.faction===1)r.heat[1]=Math.max(r.heat[1],16+7*serious)
   b.flee=b.weapon===0&&!['guard','runner','captain','tax'].includes(b.role)&&(!(b.removed&32)||!(b.removed&16))
  }else if(!b.weapon)b.alarm=r.time+4.41
 }
 r.record((caught?a.name:nearby[0].name)+' te ha reconocido. '+label(r,factionName(f))+' te busca.',
 (caught?a.name:nearby[0].name)+' recognised you. '+label(r,factionName(f))+' is searching for you.')
 r.changed()
 return true
}

