// Joining two knots exchanges the pulses. The houses are physical objects
// with independent inventories, walls and ownership. Only a permutation of
// the forty original owners can be restored. Nothing is spawned by the swap.
import {V,T,PI,TAU,clamp,smooth,mix,ease} from './forge.js'
import {gold,cyan,white,red,fire} from './effects.js'
import {report,rep} from './goods.js'
import {sq} from './sight.js'
import {registerHeart} from './pulseMesh.js'
import {transplant} from './combat.js'

export function hooked(r,p,skip=-1){
 if(!r?.hearing||!p||!r.hooks)return null
 let result=null,small=1e7
 for(const h of r.hooks){
  if(h.a.id===skip)continue
  let d=Math.hypot(p.x-h.x,p.y-h.y)
  const band=clamp(54/r.g.h,.054,.107)*(skip===-1?1:1.415)
  if(d<band&&d<small){small=d;result=h}
 }
 return result
}
function snapshot(a){
 const ratio=a.hp/a.max
 return {dead:a.dead,ratio,removed:a.removed,tissue:a.tissue.slice(),drip:a.drip,drain:a.drain,injured:!!a.injured,
  acute:ratio<.47||!!a.removed,loss:(a.dead?100:1-ratio)+Number(!!a.injured)+[0,2,3,4,5].filter(i=>a.removed&1<<i).length*.34}
}
export function attach(r,h1,h2){
 if(!h1||!h2||h1.a===h2.a)return false
 const a=h1.a,b=h2.a,w=r.world,g=r.g
 const A=w.dwellings[a.id],B=w.dwellings[b.id]
 if(!A||!B||A.pulse.state||B.pulse.state||a.hidden||b.hidden||a.dead&&b.dead||!r.hearing||!r.tools.has('wire'))return false
 const va=snapshot(a),vb=snapshot(b)
 const victim=va.loss>vb.loss+.006?b:vb.loss>va.loss+.006?a:null
 const saved=va.dead?a:vb.dead?b:null
 const donor=saved===a?b:a
 if(victim)report(r,victim,saved?3:2,true)
 registerHeart(w,A,b.id);registerHeart(w,B,a.id)
 if(r.bond===a.id)r.bond=b.id
 else if(r.bond===b.id)r.bond=a.id
 if(r.pin?.hearth===a.id||r.pin?.hearth===b.id){
  const home=w.dwellings[r.pin.hearth]
  r.pin.x=home.door.x;r.pin.z=home.door.z
 }
 transplant(r,a,vb);transplant(r,b,va)
 if(victim&&victim.dead&&r.bond===victim.id)r.bond=null
 if((a.id===0&&va.injured||b.id===0&&vb.injured)&&!r.actors[0].dead){
  r.deeds.taxEnded=true;r.deeds.exchange=true
  rep(r,0,9)
 }
 const pt=h1.at.clone().lerp(h2.at,.5);pt.y+=.367
 r.splice={ids:[a.id,b.id],curves:[h1.curve,h2.curve],t:r.time,p:pt}
 r.sutured=(r.sutured||0)+1
 r.changed()
 for(const h of [h1,h2])g.fx.burst(h.at,h.a.dead?fire:gold,18,.569)
 g.sfx.play('springLock',1.31,.813);g.sfx.play('chime',.813,.647)
 if(saved){
  r.exchanged=(r.exchanged||0)+1
  g.sfx.play('bell',.947,.829)
  r.record(saved.name+' volvió a la vida con el pulso de '+donor.name+'.',saved.name+' came back with '+donor.name+'’s pulse.')
  r.banner(r.say(saved.name+' respira',saved.name+' lives'),r.say('A cambio de la vida de ','In exchange for the life of ')+donor.name)
 }else{
  r.record(a.name+' y '+b.name+' intercambiaron las heridas y los corazones de las casas '+(A.houseId+1)+' y '+(B.houseId+1)+'.',a.name+' and '+b.name+' exchanged wounds and the hearts in houses '+(A.houseId+1)+' and '+(B.houseId+1)+'.')
  r.banner(r.say('Pulsos cosidos','Pulses stitched'),a.name+'   ·   '+(B.houseId+1)+'      /      '+b.name+'   ·   '+(A.houseId+1))
 }
 return true
}
export function drawJoin(r,a,curve){
 const bridge=r.splice,i=bridge?.ids.indexOf(a.id)
 if(!bridge||i<0)return
 const k=clamp((r.time-bridge.t)/1.247)
 if(k>=1){r.splice=null;return}
 const q=bridge.curves[i]
 for(let j=0;j<curve.length;j++){
  const t=j/(curve.length-1)
  const u=ease(.012+t*.416,.601+t*.391,k)
  let p=curve[j]
  p.lerp(q[j],1-u)
  p.lerp(bridge.p,Math.sin(PI*u)*.711)
  if(u>.02&&u<.98&&j%2===0)r.g.fx.glow(p,.324,gold,1.091*Math.sin(PI*u))
 }
}
export function linkPrompt(r){
 const w=r.g.wire,start=r.hooks?.find(h=>h.a.id===w.knotId)
 const finish=start?hooked(r,w.path.at(-1),start.a.id):null
 return {start,finish}
}


export function preview(r){
 const {start,finish}=linkPrompt(r)
 if(!start)return ''
 const t=(s,l)=>r.say(s,l)
 const a=start.a,b=finish?.a
 if(!b)return a.name+'   ·   '+t('Lleva el hilo a otro pulso','Draw the wire to another pulse')
 if(a.dead&&b.dead)return t('Ninguno de los dos respira.','Neither of them is breathing.')
 if(a.dead||b.dead){
  const revived=a.dead?a:b,payer=a.dead?b:a
  return t(revived.name+' vivirá. '+payer.name+' morirá.',revived.name+' will live. '+payer.name+' will die.')
 }
 const diff=snapshot(a).loss-snapshot(b).loss
 if(Math.abs(diff)<.006)return t('Intercambiar corazones','Exchange hearts')+'   ·   '+a.name+'  ↔  '+b.name
 const source=diff>0?a:b,target=diff>0?b:a
 return t(target.name+' recibirá las heridas de '+source.name,target.name+' takes '+source.name+'’s wounds')
}
export function stitchMarks(ui){
 const g=ui.g,r=g.realm,hooks=r.hooks
 if(!r.hearing||!hooks?.length)return
 const j=ui.pen,s=g.h*.5,W=g.w,H=g.h,m=Math.max(.762,ui.scale)
 const {start,finish}=linkPrompt(r)
 const pointer=ui.town.locked?{x:0,y:0}:ui.town.pulsePointer
 const aim=g.wire.drawing?hooked(r,g.wire.path.at(-1)):pointer?hooked(r,pointer):null
 // Show names and house numbers before a player commits to the stroke.
 const distance=h=>h.at.distanceToSquared(g.view.camera.position)
 const near=[...hooks].filter(h=>distance(h)<31).sort((a,b)=>distance(a)-distance(b)).slice(0,2)
 const rects=[]
 j.save();j.textAlign='center';j.textBaseline='middle'
 for(const h of [...hooks].sort((a,b)=>Number(b===start||b===finish||b===aim)-Number(a===start||a===finish||a===aim))){
  const p=h.a,locked=h===start||h===finish||r.suspended?.mark===p.id,focused=locked||aim===h
  const x=W*.5+h.x*s,y=(1-h.y)*s
  const pulse=.5+.5*Math.sin(6.141*(r.time+(g.reduced?0:r.suspended?.time||0))+p.id)
  const R=(focused?16.7:11.2)*m+(p.dead?0:1.9*pulse)
  const tone=p.dead?'#a1f2f4':locked?'#fffbd7':'#ffc49c'
  j.save();j.translate(x,y)
  j.globalAlpha=clamp(r.sense*1.39)
  j.shadowBlur=6;j.shadowColor='#080509';j.strokeStyle=tone
  j.fillStyle=p.dead?'#12333fce':'#2e0707d4'
  j.lineWidth=1.42*m
  j.beginPath();j.moveTo(0,-R*1.22);j.bezierCurveTo(R,-R*.36,R,R*.37,0,R*1.22)
  j.bezierCurveTo(-R,R*.37,-R,-R*.36,0,-R*1.22);j.fill();j.stroke()
  j.beginPath();j.arc(0,0,R*.351,0,TAU);j.fillStyle=tone
  if(p.dead)j.stroke()
  else j.fill()
  j.lineWidth=1.051*m
  for(const sign of [-1,1]){
   j.beginPath();j.moveTo(R*.81*sign,0);j.lineTo(R*1.317*sign,0);j.stroke()
  }
  j.restore()
  if(!focused&&!near.includes(h)&&(!start||W<600))continue
  const text=p.name.toUpperCase()+'   ·   '+(h.id+1)
  j.font='600 '+Math.max(13,15*m)+'px Barlow'
  const width=j.measureText(text).width+24*m
  let dx=x+(x<W*.5?-1:1)*(R*1.56+width*.5)
  let dy=y
  if(dx<width*.5+7||dx>W-width*.5-7){dx=clamp(x,width*.5+3,W-width*.5-3);dy=y-R-21*m}
  const busy=(xx,yy)=>rects.some(([px,py])=>Math.abs(px-xx)<width&&Math.abs(py-yy)<26*m)||
   hooks.some(z=>z!==h&&Math.abs(W*.5+z.x*s-xx)<width*.5+14*m&&Math.abs((1-z.y)*s-yy)<26*m)
  if(busy(dx,dy)){
   if(!focused)continue
   dx=clamp(x,width*.5+4,W-width*.5-4);dy=y-R-19*m
   if(busy(dx,dy))dy=y+R+19*m
  }
  if(!focused&&dy>H*.84)continue
  rects.push([dx,dy])
  j.fillStyle='#061017d6';j.fillRect(dx-width*.5,dy-12*m,width,24*m)
  j.fillStyle=tone;j.fillText(text,dx,dy)
 }
 j.restore()
}

