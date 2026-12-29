// An optional playable memory. Only the initial placement is staged.
// Controls, support failure, testimony and the consequences of changing
// someone's second heart use the same city simulation as a normal life.
import {V} from './forge.js'
import {actorPose} from './actors.js'
import {grant} from './goods.js'
import {direction,focus} from './sight.js'
export function lastPillar(r,tool){
 const house=r.world.dwellings[0],post=house.feet[3]
 const [iria,orso,nes]=r.actors
 const c=Math.cos(house.angle),s=Math.sin(house.angle)
 const lot=(x,z)=>({x:house.x+c*x+s*z,z:house.z-s*x+c*z})
 r.pillar={tool,wait:tool==='strike'?1.54:tool==='listen'?10.37:6.71,started:false}
 r.slot=null;r.hasSave=false
 Object.assign(r.deeds,{arrival:true,collector:true,taxEnded:true})
 for(const k of ['blade','wire','fist','core'])grant(r,k,1,true)
 grant(r,'ore',12,true)
 for(const n of house.feet)if(n!==post)r.world.hit(n,n.hp+1,n.p,1)
 // Let the first three breaks settle while choosing the first view. All
 // fallen fragments remain in the same debris bed for later extraction.
 for(let i=0;i<176;i++)r.world.step(1/90)
 Object.assign(r,lot(5.3,12.41))
 r.home=[r.x,0,r.z]
 const narrow=Math.max(0,Math.min(1,(1.02-r.g.asp)*2.17))
 // The safe side of the street is the same on every device. Narrow
 // screens tuck her closer to the player, never inside the collapse alarm.
 const cover=tool==='lift'?lot(5.84-.457*narrow,9.55+.257*narrow):lot(5.861-.381*narrow,9.429-.119*narrow)
 Object.assign(iria,cover,{station:true,alarm:0,danger:null})
 Object.assign(nes,lot(9.498,9.309),{alarm:0,danger:null})
 const from=V(r.x,0,r.z),at=post.origin.clone().setY(0)
 const p=from.clone().lerp(at,(tool==='strike'?3.316:4.16)/at.distanceTo(from))
 Object.assign(orso,{x:p.x,z:p.z,y:0,station:true,angry:true,grudge:true,focus:-1,alert:54,repeat:.69,alarm:0,danger:null,wait:0})
 for(let a of [iria,orso]){
  a.yaw=direction(a,r);a.tilt=0;a.look=0
  actorPose(a,r.time)
 }
 const target=orso.hit.find(cap=>cap.id===1)
 const aim=target.p.clone().lerp(target.q,.639)
 if(tool==='listen')aim.lerp(V(iria.x,1.173,iria.z),.431)
 const forward=tool==='lift'?at.clone().sub(from).normalize():aim.sub(from.clone().setY(1.635)).normalize()
 r.yaw=Math.atan2(forward.x,-forward.z);r.pitch=tool==='lift'?-.054:Math.asin(forward.y)
 r.switch(tool);r.delight=.038
 if(tool==='listen')r.firstThread=8.24
 r.toastEnd=0;r.bannerTime=0;r.unsaved=false;r.camera()
 r.hover=focus(r)
}
// One audible intake of breath on the first threat in Steel. This only
// stretches the cue before the first input. No invulnerability or auto-aim.
export function readSteel(r,dt){
 const h=r.pillar
 if(h.tool!=='strike'||h.clashed)return dt
 const s=r.actors[1].swing
 if(!s||s.target!==-1||s.fired||s.at-s.age>.298){
  if(h.sawBlade)h.clashed=true
  return dt
 }
 if(!h.sawBlade){
  h.sawBlade=true
  r.g.sfx.play('heartbeat',.811,.832)
 }
 if(r.active!=='strike'||r.dodge||r.swing||r.holdGuard||r.guardTime>0||r.holdStrike||r.asleep||s.at-s.age<.056){
  h.clashed=true
  return dt
 }
 return dt*.377
}
export function stepPillar(r){
 const x=r.pillar,b=r.world.sites[1]
 if(r.toppled&&!x.down){x.down=r.time;r.bannerTime=Math.min(r.bannerTime,r.time)}
 if(r.repaired&&!x.mending)x.mending=r.time
 if(r.sutured&&b.owner===1&&!x.swapped){
  x.swapped=r.time
  r.bannerTime=Math.min(r.bannerTime,r.time+1.723)
 }
 x.cutHere=x.swapped&&b.owner===1&&!b.feet[3].state&&!x.mending&&r.time-x.swapped<18&&r.active==='cut'&&!r.hearing
 if(x.started)return
 const g=r.actors[1]
 if(r.time>=x.wait||g.iron||g.dead||g.flinch>0||g.stun>0||r.toppled||r.sutured||r.held||r.swing||r.walk>.29){
  x.started=true;g.station=false
  if(!g.dead&&!g.iron&&g.angry)g.repeat=Math.max(.269,g.repeat)
 }
}
export function pillarHint(r,touch){
 const t=(es,en)=>r.say(es,en),h=r.pillar,a=r.actors[1]
 if(r.gripped===a&&!r.deeds.thrown&&r.prediction&&!r.prediction.post&&r.prediction.postHere)
  return t('Apunta al rombo del pilar hasta que se cierre.','Aim at the diamond on the pillar until it closes.')
 if(r.gripped===a&&!r.deeds.thrown)return touch?t('Toca otra vez para lanzar a Orso contra el pilar.','Tap again to hurl Orso into the pillar.'):t('Clic para lanzar a Orso contra el pilar. Botón derecho para soltarlo.','Click to hurl Orso into the pillar. Right click to let go.')
 if(!r.gripped&&!r.held&&!r.g.wire.drawing){
  const last=r.deeds.secondFall
  if(last?.outcome&&r.time-last.done>5.72&&r.time-last.done<18.7&&!a.swing&&!r.reversal&&!r.holdStrike&&!(r.attackTime>0)&&!(r.danger>0)){
   return touch?t('Pausa  ·  Conservar esta vida para seguir en la ciudad.','Pause  ·  Keep this life to continue in the city.'):t('K  ·  Conservar esta vida y seguir en la ciudad.','K  ·  Keep this life and continue in the city.')
  }
  if(h.down&&!h.mending&&r.time-h.down>1.91&&r.time-h.down<14.1&&r.ore>=5&&r.world.sites[1].top.state&&
    (r.x-r.world.sites[1].x)**2+(r.z-r.world.sites[1].z)**2<196&&!a.swing){
   return touch?t('Abre Acciones y elige «Reconstruir casa 2» para recuperar el corazón.','Open Actions and choose “Restore house 2” to bring the heart back.'):t('Q  ·  Reconstruir casa 2 devuelve el corazón a su dueño.','Q  ·  Restore house 2 to bring its owner’s heart back.')
  }
  if(h.mending&&r.time-h.mending<5.78)return t('Cada pieza busca su lugar en la casa.','Each piece finds its place in the house.')
  if(h.cutHere)return t('Traza un corte horizontal por el rombo del pilar.','Draw a horizontal cut through the diamond on the pillar.')
  if(h.swapped&&!h.down&&r.hearing&&r.time-h.swapped<16&&r.world.sites[1].owner===1){
   return touch?t('La casa es de Orso. Abre Acciones y elige «Trazar un corte».','Orso owns the house now. Open Actions and choose “Trace a cut”.'):t('La casa es de Orso. Pulsa 2 para cortar su último pilar.','The house belongs to Orso. Press 2 to cut the last pillar.')
  }
  if(r.reversal?.victim===1)return touch?t('Apunta al yelmo y toca el botón rojo para arrancárselo.','Aim at his helm and tap the red button to take it.'):t('Apunta al yelmo y haz clic para arrancárselo.','Aim at his helm and click to take it.')
 }
 if(h.tool==='strike'&&!h.clashed&&r.active==='strike'&&a.swing?.target===-1){
  if(h.sawBlade)return touch?t('Toca el escudo ahora.','Tap the shield now.'):t('Botón derecho para desviar.','Right click to parry.')
  return touch?t('Toca el escudo cuando brille.','Tap the shield when it lights up.'):t('Botón derecho al ver el reflejo.','Right click on the glint.')
 }
 if(!h.started&&!r.toppled&&!a.dead){
  if(r.active==='lift'&&r.ironAim===a)return touch?t('Toca el botón rojo para atraer a Orso.','Tap the red button to pull Orso closer.'):t('Clic para atraer a Orso por la coraza.','Click to pull Orso by his breastplate.')
  if(r.active==='strike')return touch?t('Escudo al ver el destello. Luego apunta al yelmo y toca el botón rojo.','Tap the shield on the glint. Aim at his helm and tap the red button.'):t('Botón derecho al ver el reflejo. Después, clic en el yelmo.','Right click on the glint. Then click his helm.')
 }
 return ''
}
