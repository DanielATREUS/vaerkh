// All dialogue options operate on the live world. There is no mission order,
// essential citizen or compulsory allegiance.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random,damp} from './forge.js'
import {grant,label,partName,armourMax,factionName,zoneName,fitPlate,removePlate,putLoot,identity,report,rep,soften,heal} from './goods.js'
import {sq,dist,angle,direction,line,sees,focus,faces} from './sight.js'
import {wear,keep,repairFlesh} from './names.js'
import {familyChoices,history,tale,unmask} from './kin.js'
import {testimony,lineFor,makeOffer} from './secondfall.js'
import {homeOf,intact} from './pulse.js'
import {guard,hurt,hurtYou,bleed,kill} from './combat.js'
import {selectTool,plans,prepareFuse,findHouse,restoreHouse} from './civic.js'
import {safeFoot} from './population.js'
import {gold,cyan,white,red,fire,steam} from './effects.js'
const cost={heal:2,blade:3,ore:1,fist:6,core:4,wire:5,boot:4,coat:6,falx:7,crown:9,brace:4,visor:4}
const price={heal:3,blade:3,wire:6,fist:8,crown:12,core:4,falx:7,coat:8,boot:5,brace:4,visor:4}
export function openPanel(r,panel='',who=null,line=''){
 r.g.sfx.hush();r.whisperTime=0;r.poseSince=r.g.wallTime
 r.clear();r.panel=panel;r.subject=who;r.panelPage=0;r.bagSelect=0
 r.actionLine=line;r.menuRevision=(r.menuRevision||0)+1;r.panelChanged?.(panel)
}
export function finishPanel(r,message='',secs=2.607){
 r.changed()
 openPanel(r)
 if(message)r.note(message,secs)
}
function ink(r,es,en){return r.say(es,en)}
export function speak(r,a){
 let message='',cue=''
 const mask=identity(r,a),f=a.faction
 if(a.dead){openPanel(r,'corpse',a);return}
 const discovered=unmask(r,a,mask,rep),past=history(r,a,mask)
 const remembered=lineFor(r,a)
 if(remembered){
  cue=remembered;message=ink(r,...testimony[cue])
  if(a.id===0)r.g.sfx.phrase('confess')
 }else if(a.id===0&&a.injured&&!a.angry){
  cue='needle'
  message=ink(r,'Orso ya se ha cobrado dos veces. Me falta una ampolla para volver a andar. Te daré mi cuchilla y el hilo con el que cosía esta ciudad.','Orso has bled me twice today. One vial will get me back on my feet. Take my knife and the wire I used to stitch this city.')
 }else if(a.stun>.086||a.removed&48&&!a.forgive){
  if(a.id===1)cue='yield'
  message=ink(r,'Basta. Llévate el metal y déjame el pulso.','Enough. Take the metal. Leave me my pulse.')
 }else if(discovered||past&&!a.angry){
  message=past
 }else if(a.role==='tax'&&r.actors[0].dead&&!a.angry){
  if(a.id===1)cue='gone'
  message=ink(r,'Iria está muerta. La sangre de los muertos no paga deudas.','Iria is dead. Dead blood pays no debts.')
 }else if(a.angry){
  if(a.id===1)cue='hands'
  message=ink(r,'Recuerdo tus manos. Ni todas las máscaras del puerto podrían ocultarlas.','I remember those hands. All the masks in the harbour couldn’t hide them.')
 }else if(a.commandedBy!=null){
  message=ink(r,'Voy contigo, '+r.actors[a.commandedBy].name+'. No te quitaré los ojos de encima.','I’ll go with you, '+r.actors[a.commandedBy].name+'. I won’t take my eyes off you.')
 }else if(a.resurrection){
  message=ink(r,'Me acuerdo de la oscuridad. Me acuerdo de tus manos. La próxima vez, pregunta antes de traerme de vuelta.','I remember the dark. I remember your hands. Next time, ask before you bring me back.')
 }else if(mask){
  message=mask.faction===1&&f===1?ink(r,'Oficial '+mask.name+'. Tus órdenes siguen vigentes. ¿A quién llevo conmigo?','Officer '+mask.name+'. Your orders still stand. Who comes with me?'):
   ink(r,'Te reconozco, '+mask.name+'. Hasta tu sangre suena igual.','I know you, '+mask.name+'. Even your blood sounds the same.')
 }else if(a.id===0){
  message=ink(r,'Cada una de esas vidrieras lleva una escama de Elia. Si tiras los dos campanarios, volverán a sus alas. Yo puedo zurcir lo que quede de ti.','Each glass pane holds one of Elia’s scales. Bring down both belfries and her wings will grow back. I can stitch up what’s left of you.')
 }else if(a.id===1&&!r.deeds.taxEnded){
  if(a.id===1)cue='tithe'
  message=ink(r,'Iria le debe sangre al Coro. Cúbrela, cóbrale tú o sigue andando. Siempre queda alguien a quien sangrar.','Iria owes the Choir blood. Pay it, collect it yourself, or keep walking. There is always someone left to bleed.')
 }else if(a.id===2&&!r.deeds.nes){
  message=ink(r,'Guardo una hoja bajo la mesa. Tres óbolos. Si prefieres trabajar, necesito chatarra para hacer un molde.','I keep a blade under the counter. Three obols. If you’d rather work, bring me scrap for a mould.')
 }else if(a.id===3&&!r.deeds.mason){
  message=ink(r,'Mi hermano cayó al canal. Construye un puente y podrás contar conmigo. Empieza por este molde.','My brother fell into the canal. Build a bridge and you can count on me. Start with this mould.')
 }else if(a.role==='chief'){
  message=r.deeds.hollow?ink(r,'Con una cuba menos hemos perdido otro día de trabajo.','One boiler down. Another day of work lost.'):ink(r,'La Guardia funde a los muertos. Este guante roba el hierro que los sujeta. Si sueltas el rostro del dique oriental, acabarás con su diezmo.','The Guard melts down the dead. This gauntlet steals the iron holding them up. Drop the face above the eastern dock to end their tithe.')
 }else if(a.role==='captain'){
  message=ink(r,'Los Ascua han hecho un altar de mis calderas. Haz caer una en la fundición occidental y te abriré la armería.','The Embers made an altar of my boilers. Topple one at the western foundry and I’ll open the armoury for you.')
 }else if(a.talked%2===1&&['oracle','priest'].includes(a.role)){
  message=ink(r,'Un nombre sigue vivo mientras alguien lleve su yelmo. La Corona de ecos puede reunir la carne. No devuelve el perdón.','A name lives on in the helm. The Crown of Echoes can mend flesh. It cannot grant forgiveness.')
 }else if(a.talked%2===1&&['smith','mason'].includes(a.role)){
  message=ink(r,'El metal recuerda su forma. Si se ha venido abajo una casa, acércate con el molde. Cinco de chatarra bastan para levantarla.','Metal remembers its shape. Take a mould to the ruins of a house. Five scrap will raise it again.')
 }else if(a.talked%2===1&&a.role==='runner'){
  message=ink(r,'Agáchate y espera a que aparte la mirada. Puedes quitarle hasta el yelmo. Si hay testigos, reconocerán tu cara.','Crouch and wait for them to turn away. You can lift the very helm from their head. Witnesses will know your face.')
 }else{
  message=tale(r,a)
 }
 if(!a.injured)a.yaw=direction(a,r)
 a.look=0;a.tilt=clamp(-Math.atan2(r.eye.y-(a.y+1.663-.498*a.kneel),Math.max(.776,dist(a,r)))-.212*a.kneel,-.617,.42)
 a.talked++;r.talkCount++;r.whisperTime=0
 openPanel(r,'talk',a,message)
 if(cue)r.g.sfx.speak(cue,a)
}
function rescue(r,a){
 const aut=r.self
 if(r.vials)r.vials--
 else if(aut.hp>31)aut.hp-=26
 else return
 a.injured=false;a.friend=true;a.follow=false;a.hp=a.max;a.trust=2
 a.recovery={at:r.time,rising:true,pain:false}
 r.deeds.aid=true;rep(r,0,24)
 const n=r.actors[1]
 if(n.dead||n.removed&12||r.deeds.taxEnded){r.deeds.taxEnded=true;n.angry=false}
 grant(r,'blade',1,true);grant(r,'wire',1,true);a.bag=a.bag.filter(k=>k!=='wire')
 r.record('Le diste sangre a Iria. Te confió su cuchilla y su hilo.','You shared blood with Iria. She entrusted you with her knife and wire.')
 r.g.sfx.play('take',.979,.827)
 finishPanel(r,ink(r,'Iria  ·  «Corta los soportes rojos bajo las vidrieras».','Iria  ·  “Cut the red locks below the glass.”'),4.711)
 r.banner(ink(r,'Cuchilla e hilo','Knife and wire'),ink(r,'Has salvado a Iria','You saved Iria'))
}
function levy(r,a){
 const iria=r.actors[0]
 if(!iria.dead){
  iria.injured=false;iria.hp=Math.max(9,iria.hp-23);iria.friend=false;iria.seen=true;iria.alarm=r.time+13
  iria.grudge=true;iria.flee=true
  bleed(r,V(iria.x,iria.y+1.1,iria.z),V(-1,-.531,.32),1.07)
 }
 r.deeds.collect=true;r.deeds.taxEnded=true;a.trust+=2;a.friend=true
 rep(r,1,24);rep(r,0,-29);r.coins+=4
 grant(r,'falx',1,true);grant(r,'brace',1,true);r.vials++
 r.record('Cobraste sangre a Iria. Orso te abrió su armería.','You collected Iria’s blood. Orso opened his armoury to you.')
 finishPanel(r,ink(r,'Iria ha huido. Los de la Sal lo recordarán.','Iria fled. The Salt will remember.'),4.12)
 r.banner(ink(r,'Falce y brazales','Falchion and vambraces'),ink(r,'Servicio de la Guardia','Service to the Guard'))
}
function join(r,a){
 a.friend=true;a.follow=true;a.station=false;a.grudge=false;a.angry=false;a.target=null;a.flee=false;a.evac=false
 if(!a.weapon&&r.weapons[1]&&!a.removed)a.weapon=1
 r.record(a.name+' viaja contigo.',a.name+' travels with you.')
 finishPanel(r,a.name+'  ·  '+ink(r,'Te sigo.','I’m with you.'))
}
export function openLoot(r,a,force=false){
 if(a.dead){openPanel(r,'corpse',a);return}
 if(!(r.crouch||a.stun>.017||a.removed&48||force)){
  r.note(ink(r,'Agáchate o desvía su golpe','Crouch or parry their blow'));return
 }
 const seen=sees(r,a,r,5,r.crouch?.831:1.511)
 const others=r.actors.filter(b=>b!==a&&!b.dead&&!b.friend&&sees(r,b,r,9.25,r.crouch?.897:1.381))
 r.theftAlert=seen||others.length>0;r.eyeWitness=seen?a.name:others[0]?.name||''
 openPanel(r,'lift',a)
 if(a.id===1&&a.stun>0){
  const memory=lineFor(r,a)
  r.actionLine=memory?ink(r,...testimony[memory]):ink(r,'Basta. Llévate el metal y déjame el pulso.','Enough. Take the metal. Leave me my pulse.')
  r.g.sfx.speak(memory||'yield',a)
 }
}
function steal(r,a,fn,msg){
 fn()
 const caught=!a.dead&&report(r,a,1,true)
 r.g.sfx.play(caught?'alert':'steal',.891,1.121)
 if(!a.dead){
  r.record('Le robaste a '+a.name+'.','You stole from '+a.name+'.')
  finishPanel(r,msg+(caught?ink(r,'  ·  ¡Te han visto!','  ·  Spotted!'):ink(r,'  ·  Sin testigos','  ·  Unseen')),2.69)
  if(caught)r.deeds.caught=true
 }else{
  r.actionLine=msg;r.menuRevision++
  r.changed()
 }
}
function takeAll(r,a){
 let count=0
 for(let id=0;id<6;id++)if(a.plate[id]>0){
  fitPlate(r,{slot:id,hp:a.plate[id],from:a.id},true)
  a.plate[id]=0;a.source[id]=-1
  if(id===1)a.exposed=true
  count++
 }
 if(a.weapon){grant(r,a.weapon===2?'falx':'blade',1,true);a.weapon=0;count++}
 for(let k of a.bag){grant(r,k,k==='ore'?3:1,true);count++}
 r.coins+=a.purse;a.purse=0;a.bag=[];a.cape=false
 r.g.sfx.play('dress',.922,1)
 finishPanel(r,ink(r,'Equipo recuperado','Gear recovered')+'   ×'+count)
}
export function revive(r,a,byHouse=false){
 if(!a.dead||(!r.tools.has('crown')&&!(byHouse&&intact(r,a)))||r.vials<1||r.ore<3)return
 r.vials--;r.ore-=3;r.saves++
 Object.assign(a,{dead:false,fall:null,fallAge:0,drain:0,drip:0,removed:0,tissue:[29,100,34,34,43,43],hp:a.max,stun:0,pace:1,angry:false,injured:false,kneel:0,swing:null,focus:null,target:null,retaliate:0,alarm:0,flee:false,repeat:1,grudge:false,known:true,friend:true})
 a.resurrection++;a.trust=1;a.shockUntil=0
 a.y=r.floor(a.x,a.z,.054);r.flying=r.flying.filter(f=>f.owner!==a.id)
 rep(r,a.faction,14)
 r.g.sfx.play('call',1.07,.811)
 r.g.fx.wave(V(a.x,a.y+.54,a.z),3.22,cyan,1.061,.841)
 r.record(a.name+' volvió con tu sangre. Recuerda su muerte.',a.name+' returned with your blood. They remember dying.')
 finishPanel(r,a.name+'  ·  '+ink(r,'«Yo estaba allí cuando morí».','“I was there when I died.”'),3.862)
}
export function loseWanted(r,n){
 r.coins-=n
 for(let j=0;j<3;j++)soften(r,j)
 finishPanel(r,ink(r,'La deuda queda saldada.','Your debt is settled.'))
}
function trade(r,a){
 openPanel(r,'trade',a,ink(r,'Aquí aún valen los óbolos y la chatarra.','We still take obols and scrap here.'))
}
function usePlate(r,a,id){
 let hp=a.plate[id]
 if(hp<=0)return
 a.plate[id]=0;a.source[id]=-1
 if(id===1){a.exposed=true;a.cape=false}
 if(id===0){a.hood=false}
 fitPlate(r,{slot:id,hp,from:a.id})
}
function canTrade(a,r){return ['trader','runner','smith','chief','medic','oracle','miner','mason'].includes(a.role)||a.friend||a.trust>1||a.role==='captain'}
function cover(r,a){
 r.coins-=3;rep(r,0,14);rep(r,1,9);a.trust++;r.deeds.taxEnded=true
 r.record('Pagaste la deuda de Iria. Orso dejó libre la calle.','You paid Iria’s debt. Orso cleared the street.')
 a.home=[8.211,-4.531];a.goal={x:8.211,z:-4.531};a.pace=1.311
 grant(r,'blade',1,true)
 finishPanel(r);r.voiceLine(a,'Quédate la hoja. Ya no hará falta.','Keep the blade. I won’t need it.',3.83,'sword')
}
export function challenge(r,a){
 finishPanel(r);report(r,a,1);a.flee=false
 a.stun=.446;a.threat=true
}


export function actions(r){
 const es=r.g.lang==='es',t=(a,b)=>es?a:b,out=[],a=r.subject
 const mark=(id,es,en,fn,tag='',disabled=false,hot='')=>out.push({id,title:t(es,en),fn,tag,disabled,hot})
 const close=()=>finishPanel(r)
 const plot=(x,z,title)=>{
  r.pin={x,z,title}
  finishPanel(r,t('Lugar marcado','Location marked')+'  ·  '+title)
 }
 const mail=(k,q=1)=>grant(r,k,q,true)
 const locate=person=>{
  const b=homeOf(r,person)
  const title=t('Casa de ','Home of ')+person.name
  plot(b.door.x,b.door.z,title);r.pin.hearth=person.id
  r.note((intact(r,person)?t('El segundo corazón cuelga en la última planta.','The second heart hangs on the top floor.'):t('El corazón está roto. Usa un molde para reparar la casa.','Broken heart. Use a mould to rebuild the house.')),3.813)
 }
 const acquire=(who,fee=0)=>{
  if(!r.echoes.includes(who.id)){r.coins-=fee;r.echoes.push(who.id)}
  wear(r,who.id);close()
  r.record('Adoptaste el rostro de '+who.name+'.','You put on '+who.name+'’s face.')
  r.banner(who.name,t('Rostro de porcelana','Porcelain face'))
 }
 const pack=r.self
 const wounded=a&&!a.dead&&!a.injured&&(a.stun>.065||a.removed&60)
 if(wounded&&['talk','lift'].includes(r.panel)){
  if(a.removed&60&&(r.tools.has('wire')||r.tools.has('core')||r.tools.has('crown'))){
   mark('mendflesh','Reconstruir extremidades','Rebuild limbs',()=>{
    if(repairFlesh(r,a,true))finishPanel(r,t('Volvió a sentir los cables.','They can feel the wires again.'))
   },t('−1 sangre · −2 chatarra','−1 blood · −2 scrap'),r.vials<1||r.ore<2)
  }
  if(!a.forgive&&(!a.friend||a.drip>0))mark('spare','Darle sangre y perdonarle','Give blood and spare them',()=>{
   if(repairFlesh(r,a,false))finishPanel(r,t('Te debe la vida.','They owe you their life.'))
  },t('−1 sangre','−1 blood'),r.vials<1)
 }
 if(r.panel==='talk'){
  makeOffer(r,a,mark,{finishPanel,restoreHouse,usePlate})
  const mask=identity(r,a)
  if(a.stun>0||a.removed&48&&!a.forgive){
   mark('take','Desarmar y registrar','Disarm and search',()=>openLoot(r,a,true))
  }else if(a.angry){
   mark('debt','Pagar por mi vida','Pay for my life',()=>{a.grudge=false;loseWanted(r,4)},'−4 '+label(r,'coin'),r.coins<4)
   mark('back','Retroceder','Back away',close)
  }else{
   if(a.id===0&&a.injured){
    mark('save',r.vials?'Darle mi ampolla':'Darle mi sangre',r.vials?'Give her my vial':'Share my blood',()=>rescue(r,a),r.vials?t('−1 ampolla','−1 vial'):t('−26 de vida','−26 health'),!r.vials&&r.self.hp<=31)
    mark('learn','¿Qué le han hecho al dragón?','What happened to the dragon?',()=>{
     r.g.sfx.hush()
     r.actionLine=t('Separaron sus alas en ochenta piezas y las vendieron como vidrieras. Rompe los cuatro tensores rojos. Las piezas conocen el camino.','They cut her wings into eighty pieces and sold them as windows. Break all four red locks. The pieces know their way back.')
     r.menuRevision++
    })
    if(!r.deeds.aid&&!a.stolen)mark('bag','Quitarle el hilo','Steal her wire',()=>{
     if(!r.tools.has('wire')&&!r.sutured)r.firstThread=9
     a.stolen=true;a.bag=a.bag.filter(k=>k!=='wire')
     mail('wire');report(r,a,1,true)
     finishPanel(r,t('Tienes el hilo. Con «Oír la sangre» puedes pasarle sus heridas a Orso.','You have the wire. Use “Listen to blood” to give Orso her wounds.'),4.633)
    },t('Robo','Theft'),false,'crime')
   }else if(a.id===1&&!r.deeds.taxEnded&&!r.actors[0].dead){
    mark('cover','Cubrir la deuda de Iria','Settle Iria’s debt',()=>cover(r,a),'−3 '+label(r,'coin'),r.coins<3)
    if(!r.actors[0].dead&&!r.actors[0].angry)mark('levy','Cobrarle la sangre para la Guardia','Take her blood for the Guard',()=>levy(r,a),t('Guardia +','Guard +'),false,'crime')
    mark('duel','Desafiar a Orso','Challenge Orso',()=>challenge(r,a),t('Combate','Combat'),false,'crime')
   }else if(a.id===2&&!r.deeds.nes){
    mark('job','Intercambiar chatarra por el molde','Trade scrap for a mould',()=>{
     r.ore-=3;r.deeds.nes=true;mail('core');rep(r,0,9);finishPanel(r);r.banner(label(r,'core'),t('Construcción','Construction'))
    },'−3 '+label(r,'ore'),r.ore<3)
   }else if(a.id===3&&!r.deeds.mason){
    mark('mould','Aceptar el molde y el hierro','Take the mould and iron',()=>{
     r.deeds.mason=true;mail('core');r.ore+=4;r.record('Bruna te pidió un puente.','Bruna asked for a bridge.')
     finishPanel(r);r.banner(label(r,'core'),t('Construcción','Construction'))
    })
   }else if(a.id===3&&r.deeds.mason&&!r.deeds.crossing&&r.builds.some(o=>o.plan===3&&Math.abs(Math.abs(o.x)-21.5)<.2&&o.items.some(i=>r.world.nodes[i].kind==='bridge'&&!r.world.nodes[i].state))){
    mark('crossed','Contarle que hay paso','Tell her the crossing is open',()=>{
     r.deeds.crossing=true;rep(r,0,21);mail('fist');join(r,a);r.banner(label(r,'fist'),a.name)
    })
   }
   familyChoices(r,a,mask,mark,{label,grant,rep,close,join})
   if(a.id===0&&!a.injured&&a.friend&&r.self.hp<r.self.max)mark('heal','Pedirle que me cure','Ask her to heal me',()=>{r.self.hp=r.self.max;r.healTime=1;finishPanel(r);r.g.sfx.play('take');r.voiceLine(a,'Yo puedo zurcir lo que quede de ti.','I can stitch up what’s left of you.',3.731,'stitch')})
   if(mask&&mask.faction===1&&a.faction===1){
    if(!a.follow)mark('orders','Ordenar que me escolte','Order an escort',()=>{
     a.commandedBy=mask.id;a.suspicion=0
     r.record(a.name+' cree que eres '+mask.name+'. Si ve al original o te descubre sin el yelmo, podrá volverse contra ti.',a.name+' thinks you are '+mask.name+'. Seeing the original or catching you unmasked can turn them against you.')
     join(r,a)
    },mask.name)
    if(!a.given&&a.plate[1])mark('donate','Requisar la coraza','Requisition the breastplate',()=>{
     usePlate(r,a,1);a.given=true;finishPanel(r,t('Ha obedecido.','Order obeyed.'))
    },mask.name)
   }
   if(mask&&mask.faction===a.faction&&!a.given&&a.faction!==1){
    const value=a.faction===0?'heal':'ore'
    mark('claim',a.faction===0?'Reclamar su ración de sangre':'Retirar su hierro',a.faction===0?'Claim their blood ration':'Collect their iron',()=>{
     a.given=true;mail(value,a.faction===0?1:4)
     r.record(a.name+' te entregó la ración de '+mask.name+'.',a.name+' gave you '+mask.name+'’s ration.')
     finishPanel(r,label(r,value)+'   ·   '+mask.name)
    },mask.name)
   }
   if(a.role==='chief'){
    if(!r.deeds.gauntlet)mark('takefist','Aliarme con los Ascua','Pledge myself to the Embers',()=>{
     r.deeds.gauntlet=true;r.pledge=2;rep(r,2,29);rep(r,1,-17);mail('fist');finishPanel(r)
     r.banner(label(r,'fist'),label(r,'cinders'))
    })
    if(r.deeds.dock&&!r.deeds.deliverDock)mark('victory','El rostro del dique ha caído','The dock face is down',()=>{
     r.deeds.deliverDock=true;rep(r,2,27);mail('crown');join(r,a);r.banner(label(r,'crown'),label(r,'cinders'))
    })
    else mark('dock','Señala la cabeza del dique','Mark the head above the dock',()=>plot(44.7,-12.8,t('El rostro','The face')))
   }
   if(a.role==='captain'){
    if(r.deeds.hollow&&!r.deeds.captain)mark('victory','Calderas destruidas','Boilers destroyed',()=>{
     r.deeds.captain=true;r.pledge=1;rep(r,1,29);rep(r,2,-23)
     for(const k of ['visor','brace','coat','boot','falx','wire'])mail(k)
     finishPanel(r);r.banner(t('Armadura de la Guardia','Guard plate'),a.name)
    })
    else mark('forge','Señala las calderas','Mark the boilers',()=>plot(-44,-19.12,t('Calderas','Boilers')))
   }
   if(a.role==='oracle'||a.role==='priest')mark('crown','Buscar la Corona de ecos','Find the Crown of Echoes',()=>plot(0,55.8,label(r,'crown')))
   if(a.role==='gaoler'&&!r.free)mark('locks','Localizar los tensores','Locate the locks',()=>plot(r.world.fallen[0]?9.34:-9.34,-8.417,label(r,'anchor')))
   if(a.role==='runner'&&r.heat.some(n=>n>0))mark('debt','Borrar la deuda','Erase my debt',()=>loseWanted(r,5),'−5 '+label(r,'coin'),r.coins<5)
   if(canTrade(a,r)&&!a.injured)mark('trade','Comerciar','Trade',()=>trade(r,a),r.coins+' '+label(r,'coin'))
   if(a.follow){
    mark('stay','Esperar aquí','Wait here',()=>{a.follow=false;a.station=true;a.goal=null;close()})
    mark('part','Separarnos','Part ways',()=>{a.friend=false;a.station=false;a.follow=false;a.commandedBy=null;a.goal={x:a.home[0],z:a.home[1]};close()})
   }else if(!a.injured&&!mask&&(a.friend||a.trust>0||r.rep[a.faction]>=21)){
    mark('follow','Ven conmigo','Come with me',()=>join(r,a))
   }else if(!a.injured&&!mask&&!a.friend&&a.role!=='tax'&&a.role!=='gaoler'){
    mark('hire','Contratar como escolta','Hire as escort',()=>{r.coins-=5;join(r,a)},'−5 '+label(r,'coin'),r.coins<5)
   }
   if(!a.injured&&r.vials>0&&!a.friend&&a.faction!==1)mark('gift','Compartir una ampolla','Share a vial',()=>{
    r.vials--;a.trust++;rep(r,a.faction,11);a.hp=a.max;a.drip=0;finishPanel(r,a.name+'  ·  '+t('«Te debo una».','“I owe you.”'))
   },'−1 '+label(r,'heal'))
   if(!a.injured)mark('steal','Intentar robar','Attempt theft',()=>openLoot(r,a,true),t('Riesgo','Risk'),false,'crime')
  }
  if(!a.angry)mark('findHome','Localizar su segundo corazón','Find their second heart',()=>locate(a),t('Casa ','House ')+(homeOf(r,a).houseId+1))
 }else if(r.panel==='corpse'||r.panel==='lift'){
  const dead=a.dead,items=a.bag.length+a.plate.filter(p=>p>0).length+(a.weapon?1:0)+(a.purse?1:0)
  if(dead&&items>0)mark('all','Saquear y equipar','Loot and equip',()=>takeAll(r,a),items+' ×')
  if(dead&&r.tools.has('crown')&&!(a.removed&1)&&!r.echoes.includes(a.id)){
   mark('keep','Copiar su rostro','Copy their face',()=>{if(keep(r,a))finishPanel(r)},'−1 '+label(r,'ore'),r.ore<1)
  }
  if(dead&&r.tools.has('crown'))mark('revive','Devolverle la vida','Bring them back',()=>revive(r,a),t('−1 sangre · −3 chatarra','−1 blood · −3 scrap'),r.vials<1||r.ore<3)
  if(dead)mark('fallenHome','Localizar su segundo corazón','Find their second heart',()=>locate(a),intact(r,a)?t('Aún late','Still beating'):t('Roto','Broken'))
  for(let id=0;id<6;id++)if(a.plate[id]>0){
   const hp=Math.ceil(100*a.plate[id]/armourMax[id])
   let title=label(r,id)
   mark('part'+id,title,title,()=>steal(r,a,()=>usePlate(r,a,id),title+'  ·  '+t('Equipado','Equipped')),hp+'%')
  }
  if(a.weapon){
   const name=a.weapon===2?'falx':'blade',title=label(r,name)
   mark('weapon',title,title,()=>steal(r,a,()=>{mail(name);a.weapon=0},title))
  }
  for(let i=0;i<a.bag.length;i++){
   const k=a.bag[i],title=label(r,k)
   mark('pack'+i,title,title,()=>steal(r,a,()=>{a.bag.splice(i,1);mail(k,k==='ore'?3:1)},title))
  }
  if(a.purse)mark('money','Óbolos','Obols',()=>steal(r,a,()=>{r.coins+=a.purse;a.purse=0},label(r,'coin')),'×'+a.purse)
 }else if(r.panel==='trade'||r.panel==='forge'){
  const forging=r.panel==='forge',rates=forging?price:cost,unit=forging?'ore':'coin'
  const inventory=forging?Object.keys(price):[...new Set(['heal','blade','ore',...a.bag.filter(k=>cost[k]),a.role==='trader'?'wire':'core',a.role==='smith'||a.role==='runner'?'fist':'brace',a.role==='oracle'?'crown':'coat'])]
  if(!forging)mark('sell','Vender tres de chatarra','Sell three scrap',()=>{r.ore-=3;r.coins+=2;r.g.sfx.play('take');r.menuRevision++;r.changed()},'+2 '+label(r,'coin'),r.ore<3)
  if(forging){
   mark('repair','Reparar placas equipadas','Repair fitted armour',()=>{
    r.ore-=2
    for(let i=0;i<6;i++)if(pack.plate[i])pack.plate[i]=armourMax[i]
    r.g.sfx.play('craft');r.menuRevision++;r.changed()
   },'−2 '+label(r,'ore'),r.ore<2||!pack.plate.some((x,i)=>x>0&&x<armourMax[i]))
  }
  for(let k of inventory){
   const text=label(r,k)+(k==='ore'?' ×2':'')
   let price=rates[k],have=r.tools.has(k)||k==='blade'&&r.weapons[1]||k==='falx'&&r.weapons[2]
   mark(k,text,text,()=>{
    if(forging)r.ore-=price;else r.coins-=price
    mail(k,k==='ore'?2:1);r.g.sfx.play(forging?'craft':'take');r.menuRevision++;r.actionLine=t('Has conseguido ','Acquired ')+label(r,k)+'.';r.changed()
   },have?'✓':price+' '+label(r,unit),!!have||price>(forging?r.ore:r.coins))
  }
 }else if(r.panel==='tools'){
  mark('strike','Cuerpo a cuerpo','Melee',()=>{selectTool(r,'strike');close()},'1')
  if(r.tools.has('wire'))mark('cut','Trazar un corte','Trace a cut',()=>{selectTool(r,'cut');close()},'2')
  if(r.tools.has('wire'))mark('listen','Oír la sangre','Listen to blood',()=>{selectTool(r,'listen');close()},'5')
  if(r.tools.has('fist'))mark('lift','Arrancar y lanzar','Rip and throw',()=>{selectTool(r,'lift');close()},'3')
  if(r.tools.has('core')){
   mark('build','Construir','Build',()=>{selectTool(r,'build');close()},'4')
   const b=findHouse(r)
   if(b)mark('mend','Reconstruir casa '+(r.world.sites.indexOf(b)+1),'Restore house '+(r.world.sites.indexOf(b)+1),()=>{if(restoreHouse(r,b))close()},'−5 '+label(r,'ore'),r.ore<5)
  }
  if(r.free)mark('ride','Llamar a Elia','Call Elia',()=>{close();r.fly()},'G')
  if(r.vials)mark('heal','Usar una ampolla','Use a blood vial',()=>{close();heal(r)},'H',r.self.hp>=r.self.max)
  if(r.tools.size===0)mark('map','Buscar herramientas','Look for tools',()=>openPanel(r,'map'),'M')
 }else if(r.panel==='bag'){
  if(r.imprint!=null)mark('clearface','Recuperar mi rostro','Restore my face',()=>wear(r,null),r.actors[r.imprint].name)
  for(let i=0;i<3;i++)if(r.weapons[i]){
   let n=label(r,['bare','blade','falx'][i])
   mark('weapon'+i,n,n,()=>{r.weapon=i;selectTool(r,'strike');r.menuRevision++;r.changed()},i===r.weapon?'◆':'')
  }
  for(let i=0;i<6;i++)if(pack.plate[i]){
   let who=r.actors[pack.source[i]],hp=Math.ceil(pack.plate[i]/armourMax[i]*100)
   let n=label(r,i)+(who?' · '+who.name:'')
   mark('off'+i,n,n,()=>{removePlate(r,i);r.menuRevision++;r.g.sfx.play('dress')},hp+'%   −')
  }
  for(const id of r.echoes)if(r.imprint!==id){
   const b=r.actors[id]
   if(b)mark('wear'+id,'Impronta de '+b.name,b.name+'’s imprint',()=>wear(r,id),label(r,factionName(b.faction)))
  }
  for(let i=0;i<r.spares.length;i++){
   const x=r.spares[i],who=r.actors[x.from],n=label(r,x.slot)+(who?' · '+who.name:'')
   mark('on'+i,n,n,()=>{r.spares.splice(i,1);fitPlate(r,x);r.menuRevision++},Math.ceil(100*x.hp/armourMax[x.slot])+'%   +')
  }
  if(r.spares.length)mark('recycle','Fundir placas de reserva','Smelt spare plates',()=>{r.ore+=r.spares.length*2;r.spares.length=0;r.menuRevision++;r.g.sfx.play('craft');r.changed()},'+'+r.spares.length*2+' '+label(r,'ore'))
 }else if(r.panel==='faces'){
  const counter=a
  const stolen=!!r.deeds['lifted'+a.id],pricelist=[[0,3],[1,6],[13,6],[22,9]]
  for(const [id,n] of pricelist){
   const who=r.actors[id],own=r.echoes.includes(id)
   mark('face'+id,(own?'Vestir el rostro de ':'Comprar el rostro de ')+who.name,(own?'Wear the face of ':'Buy the face of ')+who.name,()=>acquire(who,n),own?label(r,factionName(who.faction)):'−'+n+' '+label(r,'coin'),!own&&r.coins<n)
  }
  if(!stolen){
   const id=pricelist.find(([id])=>!r.echoes.includes(id)&&id===1)?.[0]??pricelist.find(([id])=>!r.echoes.includes(id))?.[0]
   if(id!=null)mark('liftMask','Robar el rostro de '+r.actors[id].name,'Steal the face of '+r.actors[id].name,()=>{
    r.deeds['lifted'+counter.id]=true
    const owner=r.actors[2]
    if(!owner.dead)report(r,owner,1,true)
    acquire(r.actors[id])
   },t('Riesgo','Risk'),false,'crime')
  }
 }else if(r.panel==='phials'){
  mark('vial','Comprar una ampolla','Buy a vial',()=>{r.coins-=2;mail('heal');finishPanel(r,t('Has guardado una ampolla.','One vial stored.'))},'−2 '+label(r,'coin'),r.coins<2)
  if(!r.deeds['donor'+a.id])mark('donate','Vender mi sangre','Sell my blood',()=>{
   r.self.hp-=26;r.deeds['donor'+a.id]=true;r.coins+=3;r.g.sfx.play('take',.87,.723)
   finishPanel(r,'+3 '+label(r,'coin'))
  },t('−26 de vida','−26 health'),r.self.hp<=26)
 }else if(r.panel==='pulse'||r.panel==='plateDoor'){
  const who=r.actors[a.resident],h=homeOf(r,who)
  if(r.panel==='pulse'&&intact(r,who)){
   if(who.dead)mark('recall','Reanimar a '+who.name,'Revive '+who.name,()=>revive(r,who,true),t('−1 sangre · −3 chatarra','−1 blood · −3 scrap'),r.vials<1||r.ore<3)
   else{
    const mine=r.bond===who.id
    mark('borrow',mine?'Deshacer el vínculo':'Desviar aquí un golpe mortal',mine?'Unlink my life':'Divert a fatal blow here',()=>{
     r.bond=mine?null:who.id
     r.g.sfx.play('chime',.878,.757)
     finishPanel(r,mine?t('Vínculo deshecho','Link released'):t('El próximo golpe mortal romperá este corazón.','Your next fatal wound will break this heart.'),3.893)
    },mine?'':t('Un solo uso','One use'))
    if(who.removed&60)mark('mendPulse','Rehacer sus extremidades','Restore their limbs',()=>{
     if(repairFlesh(r,who,true))finishPanel(r,t('El cuerpo ha vuelto a crecer.','The body grew back.'))
    },t('−1 sangre · −2 chatarra','−1 blood · −2 scrap'),r.vials<1||r.ore<2)
   }
   if(!r.echoes.includes(who.id))mark('copy','Copiar su rostro','Copy their face',()=>{
    r.vials--;acquire(who)
   },t('−1 sangre','−1 blood'),!r.vials)
   if(!who.dead)mark('rupture','Desconectarlo a distancia','Disable them from here',()=>{
    close();r.impact(h.pulse,h.pulse.p,10,1.121,'pulse')
   },t('Descarga','Shock'),false,'crime')
  }else if(intact(r,who))mark('last','Marcar la entrada','Mark the entrance',()=>locate(who),t('Última planta','Top floor'))
  else if(r.tools.has('core'))mark('fix','Reconstruir la casa','Rebuild the house',()=>{if(restoreHouse(r,h))close()},'−5 '+label(r,'ore'),r.ore<5)
  mark('trace','Rastrear a '+who.name,'Track '+who.name,()=>{
   plot(who.x,who.z,who.name);r.pin.tracking=who.id
  },who.dead?t('Sin pulso','Dead'):t('Con vida','Alive'))
 }else if(r.panel==='rose'){
  if(!r.exposed){
   mark('sing','Llamar a los fragmentos','Call the fragments',()=>{r.world.recall(true);close()})
   mark('locate','Localizar un tensor intacto','Locate a surviving lock',()=>{
    let n=r.world.locks.find(n=>n.kind==='anchor'&&n.state===0)
    if(n)plot(n.p.x,n.p.z,label(r,'anchor'));else close()
   })
  }else{
   mark('break','Liberar a Elia','Release Elia',()=>{
    close();if(r.world.eye.state===0)r.impact(r.world.eye,r.world.eye.p,30,1.321,'seal')
    else r.releaseDragon()
   },t('Vuelo libre','Free flight'))
   if(!r.deeds.sold)mark('sell','Vender la llave a la Guardia','Sell the key to the Guard',()=>{
    r.deeds.sold=true;r.coins+=21;rep(r,1,29);rep(r,2,-17);r.record('Vendiste la llave de Elia. El rosetón aún puede romperse.','You sold Elia’s key. The rose can still be shattered.')
    finishPanel(r,t('La Guardia te ha pagado.','The Guard has paid you.'))
   },'+21 '+label(r,'coin'))
  }
 }
 return out
}
export function interact(r,stealNow=false){
 if(r.panel||r.asleep)return
 if(r.riding){r.land();return}
 let hit=focus(r)
 if(!hit){
  if(r.tools.has('core')&&findHouse(r)){openPanel(r,'tools');return}
  r.note(ink(r,'Acércate y mira lo que quieres tocar','Move closer and look at what you want to touch'),1.911);return
 }
 const a=hit.item
 switch(hit.kind){
 case 'talk':
  if(stealNow||r.crouch||a.stun>.096){openLoot(r,a,true);break}
  speak(r,a);break
 case 'corpse':openPanel(r,'corpse',a);break
 case 'faces':case 'phials':case 'plateDoor':case 'pulse':openPanel(r,hit.kind,a);break
 case 'forge':openPanel(r,'forge',a);break
 case 'cache':
  if(a.opened)break
  a.opened=true
  if(a.protected)r.crime(a)
  grant(r,a.loot,a.loot==='ore'?5:a.loot==='coin'?4:1)
  r.world.hit(a,2.4,a.p.clone(),.367)
  break
 case 'drop':
  if(a.gone)break
  a.gone=true
  if(a.info?.slot!==undefined)fitPlate(r,a.info)
  else grant(r,a.type,a.qty)
  break
 case 'boiler':prepareFuse(r,a);break
 case 'rose':openPanel(r,'rose',a);break
 }
}

