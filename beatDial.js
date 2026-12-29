import {span,timeToSpare} from './rewind.js'
import {clamp} from './forge.js'
const el=name=>document.getElementById(name)
const draw=(node,txt)=>{if(node.textContent!==txt)node.textContent=txt}
export const dialHTML=()=>`<div id="beatDial" hidden>
 <button data-r="rewind" id="clockKey" type="button" aria-label="Rewind" aria-keyshortcuts="6">
 <svg viewBox="0 0 42 42" aria-hidden="true" fill="none" stroke="currentColor">
  <circle cx="21" cy="21" r="18" stroke-opacity=".46" stroke-dasharray="1 3.712" stroke-width="2.81"/>
  <circle cx="21" cy="21" r="15" stroke-opacity=".28"/>
  <circle id="secondsArc" cx="21" cy="21" r="15" pathLength="100" stroke-width="1.85" transform="rotate(-90 21 21)" stroke-dasharray="100 100"/>
  <path id="clockHand" d="M21 12v10l6 3.5M14.4 14.7l-4 .2.1-4" stroke-linejoin="round" stroke-width="1.55"/>
  <circle cx="21" cy="21" r="1.77" fill="currentColor"/>
 </svg>
 <span><b id="reversalName"></b><small id="beatSubtitle"></small></span><kbd>6</kbd>
 </button></div>`
export function beatDial(ui){
 const r=ui.g.realm,o=el('beatDial')
 if(!o)return
 const p=r.suspended,back=r.back,t=r.take
 const valid=timeToSpare(r)&&r.time-t.at>=.26
 const active=!!p||!!valid
 ui.ui.classList.toggle('timeFold',!!p)
 ui.ui.classList.toggle('timeRunning',!!valid)
 if(o.hidden===active)o.hidden=!active
 if(!active)return
 const say=(es,en)=>r.say(es,en),button=el('clockKey')
 const remain=back?1-back.age/back.length:p?1-p.time/p.limit:1-(r.time-t.at)/span
 const seconds=Math.max(1,Math.ceil(remain*(p?p.limit:span)))
 const line=back?say('Rebobinando','Rewinding'):p?say('Soltar','Release'):say('Rebobinar','Rewind')
 const sub=back?say('El último lanzamiento','The last throw'):p?say('Sin cambiar nada','Change nothing'):
  t.damage.length?say('Cambia quién cae','Change who falls'):say('Detén el lanzamiento','Stop the throw')
 const title=back?line:line+'   ·   '+seconds+' s'
 draw(el('reversalName'),title)
 draw(el('beatSubtitle'),sub)
 if(button.disabled!==!!back)button.disabled=!!back
 if(button.getAttribute('aria-label')!==line)button.setAttribute('aria-label',line)
 el('secondsArc').setAttribute('stroke-dashoffset',String(100-100*clamp(remain)))
 el('clockHand').setAttribute('transform','rotate('+(ui.g.reduced?0:360*remain)+' 21 21)')
 o.classList.toggle('bid',!!p)
 o.classList.toggle('reading',!!back)
 o.classList.toggle('low',!back&&remain<.26)
}
export function timeHint(ui){
 const r=ui.g.realm,p=r.suspended,say=(es,en)=>r.say(es,en)
 if(r.back)return ''
 if(!p){
  const t=r.take,a=t?.damage[0]
  if(a&&a.id!==t.id){
   const m=r.actors[a.id],n=r.actors[t.id]
   if(!m.dead)return say('Aún puedes pasarle a '+n.name+' la casa de '+m.name+'.','You can still give '+m.name+'’s house to '+n.name+'.')
  }
  return ''
 }
 if(r.g.wire.drawing)return ''
 if(p.mark!=null&&r.hooks?.some(h=>h.a.id===p.mark)){
  const a=r.actors[p.mark].name
  return say(a+'  ·  Toca otro pulso para unirlos.',a+'  ·  Tap a second pulse to join them.')
 }
 if(p.attempt>p.time)return say('También puedes tocar una marca y luego la otra.','You can also tap one pulse and then the other.')
 if(r.hooks?.length<2)return ui.touch?say('Busca otro pulso mirando con dos dedos.','Use two fingers to look for another pulse.'):say('Usa las flechas para buscar otro pulso.','Look for a second pulse with the arrow keys.')
 if(p.before!=null&&p.id!==p.before&&[p.before,p.id].every(id=>r.hooks?.some(h=>h.a.id===id))){
  const a=r.actors[p.before].name,b=r.actors[p.id].name
  if(ui.touch)return say('Arrastra de '+a+' a '+b+' o toca ambos pulsos.','Drag from '+a+' to '+b+' or tap both pulses.')
  const [left,right]=[p.before,p.id].map(id=>r.hooks.find(h=>h.a.id===id))
  if(Math.hypot(left.x-right.x,left.y-right.y)<=1.824)
   return say('Arrastra de '+a+' a '+b+' o pulsa F.','Drag from '+a+' to '+b+' or press F.')
  return say('Acerca los pulsos de '+a+' y '+b+' en la vista.','Bring '+a+' and '+b+' closer in the frame.')
 }
 return say('Une dos pulsos antes del impacto.','Join two pulses before impact.')
}
