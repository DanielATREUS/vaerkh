import {selectedCity,previous,enterCity,emptyLife,canKeep,keepLife} from './ledger.js'
const numerals=['I','II','III']
const pref=(ui,es,en)=>ui.lang==='es'?es:en
const current=ui=>ui.g.realm?.slot??selectedCity()
const clock=t=>Math.floor(t/60)+'′ '+String(Math.floor(t%60)).padStart(2,'0')+'″'
function chapter(ui,s){
 const v=s.actors[0],o=s.actors[1],x=s.area
 const t=(a,b)=>pref(ui,a,b)
 if(v.dead&&o.dead)return t('Silencio en la calle','Silence on the street')
 if(v.dead)return t('La muerte de Iria','The death of Iria')
 if(o.dead)return t('El último diezmo','The last tithe')
 if(x.deeds.secondFall?.outcome==='blood')return t('El juramento de Orso','Orso’s oath')
 if(x.deeds.secondFall?.outcome==='iron')return t('La coraza robada','The stolen breastplate')
 if(x.deeds.exchange)return t('Las heridas de Orso','Orso’s wounds')
 if(x.deeds.collect)return t('Al servicio del Coro','In the Choir’s service')
 if(x.deeds.aid)return t('La sangre compartida','Blood freely given')
 if(x.deeds.taxEnded)return t('La deuda saldada','A debt settled')
 if(v.stolen)return t('El hilo robado','The stolen wire')
 if(x.free)return t('Elia en libertad','Elia unbound')
 return t('La calle de la Sal','Salt Street')
}
export function futures(ui){
 const t=(a,b)=>pref(ui,a,b),id=current(ui),playing=ui.g.realm
 const label=t('La vida activa se guarda sola. Duplícala antes de elegir otro camino. Cada vida conserva su propia ciudad en este navegador.','The active life saves automatically. Copy it before choosing another path. Each life keeps its own city in this browser.')
 const button=(act,slot,title,clas='')=>`<button data-do="${act}" data-val="${slot}" class="${clas}">${title}</button>`
 const rows=numerals.map((n,k)=>{
  const s=previous(k),here=k===id
  const tag=here?t('Activa','Active'):''
  const title=s?chapter(ui,s):t('Sin escribir','Unwritten')
  let note=t('Espacio libre','Empty slot')
  if(s){
   const alive=s.actors.filter(a=>!a.dead).length
   const repaired=s.area.free?'  ·  '+t('Elia libre','Elia free'):''
   note=clock(s.area.time)+'   ·   '+alive+' '+t('con vida','alive')+'   ·   '+(+s.area.toppled||0)+' '+(s.area.toppled===1?t('derrumbe','collapse'):t('derrumbes','collapses'))+repaired
  }
  const ops=s?button('visit',k,here&&playing?t('Volver','Return'):t('Jugar','Play'))+button('resetSlot',k,t('Reiniciar','Reset'),'danger'):button('fork',k,t('Duplicar activa','Copy active'))+button('freshSlot',k,t('Empezar de cero','New life'),'minor')
  return `<article class="life ${here?'now':''}"><strong>${n}</strong>
    <div><h3>${title}</h3><span>${note}</span></div>
    <div class="nextLife">${ops}</div>
    ${here?`<small>${tag}</small>`:''}</article>`
 }).join('')
 return ui.box('futures',`<p class="streetProse">${label}</p><div class="lives">${rows}</div>${ui.cannotSave?`<p role="alert" class="denied">${t('No se pudo guardar. La partida actual sigue abierta.','Could not save. Your current game is still open.')}</p>`:''}`)
}
export function confirmation(ui){
 const s=previous(ui.resetSlot)
 const name=numerals[ui.resetSlot]+'   ·   '+(s?chapter(ui,s):'')
 return ui.box('newWorld',`<p class="streetProse"><b>${name}</b><br>${ui.text('newWarning')}</p>`,ui.primary('wipe','createCity')+ui.btn('back','back','exit'))
}
export function visit(ui,action,k){
 const r=ui.g.realm,origin=current(ui)
 if(action==='resetSlot'){ui.resetSlot=k;ui.modal='newWorld';ui.draw();return}
 if(action==='visit'&&r&&origin===k){ui.modal='';ui.pause(false);return}
 // Refuse to overwrite an occupied destination if a tab saved there after
 // this panel opened. Only the explicit Reset confirmation replaces it.
 if(action==='freshSlot'&&previous(k)||action==='visit'&&!previous(k)||r&&!r.save()||!enterCity(k,action==='fork'?origin:null)){
  ui.cannotSave=true;ui.modal='futures';ui.draw();return
 }
 const changed=action==='fork'||action==='visit'
 ui.cannotSave=false;ui.enter('realm',changed)
 const next=ui.g.realm
 next.save()
 const notice=action==='fork'?pref(ui,'La otra vida sigue guardada.','Your other life is still saved.'):pref(ui,'Vida activa','Active life')
 next.banner(numerals[k]+'    ·    '+(changed&&previous(k)?chapter(ui,previous(k)):pref(ui,'La calle de la Sal','Salt Street')),notice)
}

export function destination(ui){
 const t=(es,en)=>pref(ui,es,en),r=ui.g.realm
 const iron=r.deeds.secondFall.outcome==='iron'
 const title=iron?t('La coraza robada','The stolen breastplate'):t('El juramento de Orso','Orso’s oath')
 const free=numerals.map((_,k)=>emptyLife(k))
 const story=iron?t('Te llevaste la coraza de Orso. Él conoce su sonido.','You took Orso’s breastplate. He knows its sound.'):
   t('Le diste tu sangre a Orso. Él te ofreció su espada.','You gave Orso your blood. He offered his sword.')
 const rows=numerals.map((num,k)=>{
  const state=previous(k),blank=free[k],locked=t('Reservada','Reserved')
  const name=blank?t('Espacio libre','Empty slot'):state?chapter(ui,state):locked
  const label=blank?'':t('Se conserva','Protected')
  const button=blank?'<button data-do="keepLife" data-val="'+k+'" aria-label="'+t('Guardar en ','Save in ')+num+'">'+t('Guardar en ','Save in ')+num+'</button>':''
  return '<article class="life '+(blank?'openLife':'heldLife')+'"><strong>'+num+'</strong><div><h3>'+name+'</h3><span>'+label+'</span></div><div class="nextLife">'+button+'</div></article>'
 }).join('')
 const status=free.includes(true)?
  t('Elige un espacio libre para seguir en esta ciudad con guardado automático.','Choose an empty slot to stay in this city with autosave.'):
  t('No hay espacios libres disponibles. Puedes seguir jugando sin guardar.','No empty slots available. You can keep playing without saving.')
 const changed=ui.cannotSave?t('No se pudo guardar. El recuerdo sigue abierto.','Could not save. This memory stays open.'):''
 return ui.box('adoptLife','<p class="streetProse"><b>'+title+'</b><br>'+story+' '+status+'</p><div class="lives targets">'+rows+'</div>'+(changed?'<p role="alert" class="denied">'+changed+'</p>':''))
}
export function settle(ui,k){
 const r=ui.g.realm
 if(ui.modal!=='destiny'||!ui.g.paused||!canKeep(r))return
 if(!keepLife(r,k)){ui.cannotSave=true;ui.draw();return}
 ui.cannotSave=false;ui.modal=''
 r.toastEnd=0
 const saved=previous(k)
 r.banner(numerals[k]+'    ·    '+(saved?chapter(ui,saved):ui.text('futures')),pref(ui,'Guardada en este navegador','Saved in this browser'))
 ui.pause(false)
}
