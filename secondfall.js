// The surgeon remembers her lost pulse. Dialogue, testimony and the cost
// of either promise belong to this life. None of the choices is mandatory.
import {V,PI,clamp,smooth,rot} from './forge.js'
import {gold,cyan,red} from './effects.js'
import {sq} from './sight.js'
import {rep,report} from './goods.js'
export const testimony={
 twice:['He oído caer mi casa... dos veces.','I heard my house fall… twice.',3.43],
 stopped:['La primera vez se me paró el corazón. Ahora oigo el suyo. ¿Lo remendamos o le arrancamos la coraza?',
          'The first time, my heart stopped. Now I can hear his. Do we stitch him up or tear off his breastplate?'],
 pulseLeft:['La primera vez se me paró el corazón. Ahora oigo el suyo.','The first time, my heart stopped. Now I can hear his.'],
 residence:['Esa casa era de ella. ¿Por qué la oigo dentro de mí?','That was her house. Why can I hear it inside me?',3.91],
 run:['Ya está. Corre. Que no te vea la cara.','Done. Run. Don’t let him see your face.',3.96],
 vow:['Me has dado tu sangre. No volveré a cobrar la suya.','You gave me your blood. I’ll never collect hers again.',4.08],
 recognise:['Conozco ese ruido. Llevas mi coraza.','I know that sound. You’re wearing my breastplate.',3.75]
}
function voice(r,a,cue){
 const [es,en,duration]=testimony[cue]
 r.voiceLine(a,es,en,duration,cue)
}
export function remembers(r,e){
 if(e.was!==0||e.paid!==1||e.id!==1||!e.joined||r.deeds.secondFall)return
 r.deeds.secondFall={house:e.house,at:r.time}
 if(e.witnesses?.length&&e.charge&&r.wanted[1]===e.charge){
  const x=r.deeds.secondFall
  // Only bystanders free of earlier claims come to hear the collector.
  // The opening memory lets the recovered collector also hear Iria.
  // New violence, leaving her side or drawing a weapon ends his stay.
  x.watch=e.witnesses;x.charge=e.charge;x.hearing=true
  if(r.pillar?.prelude)x.replyBy=r.time+20
  for(const id of x.watch){
   const guard=r.actors[id]
   if(!guard.grudge&&!guard.dead)standDown(guard)
  }
  r.record('La Guardia espera la palabra de Orso.','The Guard waits for Orso to speak.')
 }
}
function standDown(a){
 a.angry=false;a.threat=false;a.flee=false;a.swing=null;a.target=null
 a.focus=null;a.guard=0;a.alert=0;a.goal=null;a.route=[];a.nextDecision=0
}
export function hearingWitness(r,a){
 const x=r.deeds.secondFall
 if(!x?.hearing||r.wanted[1]!==x.charge)return false
 if(a.id===1)return !!x.replyBy&&r.time<x.replyBy
 return a.faction===1&&!a.grudge&&x.watch.includes(a.id)
}
function pardon(r,x){
 if(!x.watch||x.lapsed||r.wanted[1]!==x.charge||x.crimes!=null&&x.crimes!==r.crimes)return
 r.wanted[1]=0;r.heat[1]=0
 for(const id of x.watch){
  const guard=r.actors[id]
  if(!guard.dead&&!guard.grudge&&(guard.target==null||guard.target===-1))standDown(guard)
 }
 r.record('Orso retiró su acusación ante la Guardia.','Orso withdrew his charge in front of the Guard.')
}
export function caseOpen(r){
 const x=r.deeds.secondFall
 if(!x||x.outcome||r.actors[0].dead||r.actors[1].dead)return false
 return r.world.dwellings[1]?.houseId===x.house
}
export function lineFor(r,a){
 if(a.id>1)return ''
 const x=r.deeds.secondFall
 if(!x)return ''
 if(a.id===1&&x.outcome==='iron'&&r.self.source[1]===1&&r.self.plate[1]>0&&!x.confronted){
  x.confronted=true;x.seen=true
  return 'recognise'
 }
 if(!caseOpen(r))return ''
 if(a.id===0&&!a.injured&&a.stun<=0&&!a.angry){
  x.heard=true
  return r.actors[1].plate[1]>0?'stopped':'pulseLeft'
 }
 if(a.id===1&&!x.confessed){x.confessed=true;return 'residence'}
 return ''
}
export function makeOffer(r,a,mark,{finishPanel,restoreHouse,usePlate}){
 if(a.id!==0||a.angry||a.injured||a.stun>0||!caseOpen(r))return
 const x=r.deeds.secondFall,other=r.actors[1],b=r.world.dwellings[1]
 const cost=b.pulse.state!==0?5:0
 const t=(es,en)=>r.say(es,en),canReach=sq(r,other)<18*18
 const distant=t('Orso está lejos','Orso is too far')
 // Recheck the link at the gesture, not only when drawing the rows.
 const usable=()=>caseOpen(r)&&sq(r,other)<18*18&&!other.iron
 const unavailable=!canReach||!!other.iron
 const wait=canReach?t('En el aire','Airborne'):distant
 mark('returnBlood',cost?'Darle sangre y alzar su casa':'Darle mi sangre a Orso',cost?'Give blood and raise his house':'Give Orso my blood',()=>{
  if(!usable()||r.self.hp<=26||cost&&(r.ore<5||r.mend.length||!restoreHouse(r,b)))return
  r.self.hp-=26;r.healTime=.35
  x.outcome='blood';x.done=r.time;x.reply=true;x.hearing=false
  pardon(r,x)
  Object.assign(other,{hp:other.max,drip:0,drain:0,shockUntil:0,stun:0,friend:true,angry:false,
   grudge:false,injured:false,focus:null,swing:null,alarm:0,flee:false,threat:false,
   retaliate:0,target:null,known:true,forgive:true,commandedBy:null,follow:true,station:false,
   nextDecision:0,route:[],goal:null,wait:0,heading:null,danger:null,duckUntil:0,evac:false})
  other.trust=Math.max(2,other.trust+1)
  a.trust=Math.max(2,a.trust);a.friend=true
  r.deeds.taxEnded=true;r.deeds.covered=true
  rep(r,other.faction,9)
  r.record('Orso te escolta. Puedes pedirle que espere o que se marche.','Orso is escorting you. You can ask him to wait or leave.')
  r.record('Le diste tu sangre a Orso. Juró que nunca volvería a cobrarle a Iria.',
           'You gave Orso your blood. He swore never to collect Iria’s again.')
  r.g.sfx.phrase('blood')
  r.g.sfx.play('take',.934,.84)
  finishPanel(r)
  r.bannerTime=Math.min(r.bannerTime,r.time+1.23)
  r.toastEnd=0
 },unavailable?wait:cost?t('−26 vida · −5 chatarra','−26 health · −5 scrap'):t('−26 vida','−26 health'),
 unavailable||r.self.hp<=26||!!(cost&&(r.ore<5||r.mend.length)))
 if(other.plate[1]>0)mark('tearIron','Arrancarle la coraza','Tear off his breastplate',()=>{
  if(!usable()||other.plate[1]<=0)return
  usePlate(r,other,1)
  x.outcome='iron';x.done=r.time;x.hearing=false
  report(r,other,1,true)
  other.grudge=true;other.angry=true;other.alert=r.time+38;other.focus=-1
  other.friend=false;other.follow=false;other.target=-1;other.commandedBy=null
  r.record('Iria soltó los cierres de Orso a través del hilo. Llevas su coraza.',
           'Iria opened Orso’s clasps through the wire. You took his breastplate.')
  r.g.sfx.phrase('iron')
  r.g.sfx.play('springLock',1.14,.916)
  finishPanel(r)
  r.bannerTime=r.toastEnd=0
  voice(r,a,'run')
 },unavailable?wait:t('Robo · Guardia −','Theft · Guard −'),unavailable,'crime')
}
export function secondStep(r){
 const x=r.deeds.secondFall,[i,o]=r.actors
 if(x.watch&&!x.outcome){
  if(x.crimes==null)x.crimes=r.crimes
  if(x.crimes!==r.crimes||x.charge!==r.wanted[1])x.lapsed=true
  if(x.replyBy&&(r.active!=='lift'||r.held||r.gripped||r.crouch||r.riding||i.angry||sq(r,i)>14.44))x.replyBy=0
  const over=x.replyBy?r.time>=x.replyBy:!o.stun||r.time-x.at>7.5
  if(x.lapsed||over||!caseOpen(r)||r.asleep||sq(r,i)>90)x.hearing=false
 }
 if(r.asleep||r.riding||o.dead||r.suspended||r.take)return
 const quiet=r.whisperTime<=r.time&&r.bannerTime<=r.time&&r.attackTime<.11
 if(!x.outcome){
  if(!x.heard&&quiet&&r.time-x.at>2.31&&r.time-x.at<8.13&&caseOpen(r)&&sq(r,i)<58&&!i.angry&&!i.stun){
   x.heard=true;r.g.sfx.phrase('remember');voice(r,i,'twice')
  }else if(x.hearing&&x.replyBy&&!x.confessed&&!o.stun&&quiet&&r.time-x.at>7.61&&r.time<x.replyBy-4){
   x.confessed=true;voice(r,o,'residence')
  }
 }else if(x.outcome==='blood'){
  if(quiet&&x.reply&&r.time-x.done>=1.241&&sq(r,o)<324&&!o.angry){
   x.reply=false;voice(r,o,'vow')
  }
 }else if(quiet&&!x.seen&&!o.stun&&o.angry&&r.self.plate[1]>0&&r.self.source[1]===1&&sq(r,o)<42){
  x.seen=true;o.seen=true;o.known=true
  voice(r,o,'recognise')
  r.record('Orso te reconoció por el ruido de su coraza.','Orso recognised the sound of his breastplate.')
  r.changed()
 }
}
// A brief visible transfer along two real anchors, even as the bodies move.
export function showPromise(r){
 const x=r.deeds.secondFall
 if(!x?.outcome||r.g.reduced)return
 const theft=x.outcome==='iron',t=clamp((r.time-x.done)/(theft?.869:1.381))
 if(t===1)return
 const o=r.actors[1],fx=r.g.fx
 const v=r.eye.clone().addScaledVector(r.look,.891);v.y-=.411
 const chest=V(o.x,o.y+1.32-.411*o.kneel,o.z)
 const at=u=>{
  const p=theft?chest.clone().lerp(v,u):v.clone().lerp(chest,u)
  p.y+=Math.sin(u*PI)*.911
  const side=Math.sin(u*PI)*.809
  p.x-=side*Math.cos(r.yaw);p.z-=side*Math.sin(r.yaw)
  return p
 }
 const k=smooth(t),p=at(k),fade=Math.sin(t*PI),hue=theft?gold:red
 const v0=at(Math.max(0,k-.239))
 for(let i=1;i<=19;i++){
  const u=Math.max(0,k-.239+i*.239/19),p1=at(u)
  fx.line(v0,p1,.013+.016*i/19,hue,.51*fade*i/19)
  v0.copy(p1)
 }
 fx.glow(p,.511,hue,fade*.931);fx.dot(p,.093,theft?cyan:hue,fade*1.04)
 if(theft&&fade>.001)r.bank.draw('torso',p,rot(-.455+.4*fade,r.yaw+PI*1.211+5*k,1.05-.97*k),.648*clamp(fade*4))
}
