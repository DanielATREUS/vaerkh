// The crown can cast a porcelain likeness, but it does not rewrite a witness.
// Under a borrowed name a false order is valid only while an escort believes it.
import {V} from './forge.js'
import {identity,label,rep,removePlate,fitPlate} from './goods.js'
import {sq,sees,line} from './sight.js'
import {cyan} from './effects.js'
export function wear(r,id){
 const t=(a,b)=>r.say(a,b)
 if(id==null){
  r.imprint=null
  r.note(t('Tu rostro','Your own face'))
 }else{
  const owner=r.actors[id]
  if(!owner||!r.echoes.includes(id))return
  if(r.self.plate[0]>0)removePlate(r,0)
  r.imprint=id
  r.g.sfx.play('call',.71,1.429)
  r.note(t('Rostro de ','Face of ')+owner.name)
 }
 r.changed();r.menuRevision++
}
export function keep(r,a){
 if(!a.dead||a.removed&1||r.echoes.includes(a.id)||!r.tools.has('crown')||r.ore<1)return false
 r.ore--;r.echoes.push(a.id);wear(r,a.id)
 r.record('Guardaste el rostro de '+a.name+'. Los testigos aún te conocen.','You kept the face of '+a.name+'. Witnesses still know you.')
 r.banner(a.name,r.say('Impronta de porcelana','Porcelain imprint'))
 r.g.fx.wave(V(a.x,a.y+.16,a.z),2.27,cyan,.856,.847)
 return true
}
export function betray(r,a,owner,duplicate=false){
 if(a.dead||a.commandedBy==null)return
 let forgives=a.trust>=2||r.rep[a.faction]>=32
 a.commandedBy=null;a.known=true;a.seen=true
 if(forgives){
  a.trust=2
  r.record(a.name+' vio el engaño y decidió quedarse.',a.name+' saw through the disguise and chose to stay.')
  r.voiceLine(a,'Ya sé quién eres. Aún te debo la vida.','I know who you are. I still owe you my life.')
 }else{
  a.follow=false;a.friend=false;a.station=false;a.grudge=true;a.angry=true;a.flee=false;a.target=-1
  a.alert=r.time+26.1;a.swing=null;a.repeat=1.617;a.focus=-1
  r.heat[a.faction]=Math.max(14.7,r.heat[a.faction]);r.wanted[a.faction]++;rep(r,a.faction,-12)
  r.record(a.name+' descubrió que usurpaste la identidad de '+owner.name+'.',a.name+' discovered you were posing as '+owner.name+'.')
  r.note(a.name+'   ·   '+(duplicate?r.say('«Veo a dos de vosotros».','“There are two of you.”'):r.say('«Esa no es tu cara».','“That’s not your face.”')),3.341)
  r.g.sfx.play('alert',.864,.831)
 }
 r.changed()
}
export function checkOrder(r,a){
 if(a.commandedBy==null||a.dead||a.hidden||r.asleep||r.riding)return
 const owner=r.actors[a.commandedBy]
 if(!owner){a.commandedBy=null;return}
 // He has to see the false face change, or find a second owner within sight.
 const genuine=identity(r)
 let absent=owner!==genuine&&sq(a,r)<64&&sees(r,a,r,7.88,r.crouch?.887:1.381)
 let double=!owner.dead&&!owner.hidden&&sq(a,owner)<49&&sq(a,r)<81&&sees(r,a,owner,6.747)&&line(r,a,r)
 if(absent||double){
  a.suspicion=(a.suspicion||0)+1
  if(a.suspicion>4)betray(r,a,owner,double)
 }else if(a.suspicion)a.suspicion=Math.max(0,a.suspicion-1)
}
export function repairFlesh(r,a,major){
 if(!a||a.dead||r.vials<1||major&&r.ore<2)return false
 r.vials--
 const broken=a.removed&60
 if(major){
  r.ore-=2
  // Only restore the detached members. Old plates remain absent.
  for(let i=2;i<6;i++)if(broken&(1<<i))a.tissue[i]=i<4?34:43
  a.removed&=3
  r.flying=r.flying.filter(f=>f.owner!==a.id)
  r.record('Diste a '+a.name+' un cuerpo de repuesto.','You gave '+a.name+' a new body.')
  r.g.sfx.play('craft',.919,1.163)
 }else{
  r.record('Perdonaste a '+a.name+'.','You spared '+a.name+'.')
  r.g.sfx.play('take',.824,1.231)
 }
 Object.assign(a,{stun:0,drip:0,drain:0,hp:a.max,friend:true,angry:false,grudge:false,injured:false,focus:null,swing:null,alarm:0,flee:false,threat:false,retaliate:0,target:null,known:true,forgive:true,commandedBy:null})
 a.trust=Math.max(2,a.trust+1)
 rep(r,a.faction,major?13:7)
 r.changed()
 return true
}
