// A playable close-up, pre-rolled with exactly the same inputs as the
// magnet route. No stored outcome and no scripted impact or auto-rewind.
import {lastPillar} from './pillar.js'
import {wordmark,runes,ico} from './icons.js'
export const dialSign=`<svg aria-hidden="true" class="icon escapement" viewBox="0 0 36 36" fill="none" stroke="currentColor">
 <circle cx="18" cy="18" r="15" stroke-width="2.57" stroke-dasharray="1 3.712" />
 <path d="M7.4 12.6A12 12 0 1 1 6 19M6 6.1l.6 8.3 7.7-2.7M18 10v8l5 3" stroke-width="1.85"/><circle cx="18" cy="18" r="1.39" fill="currentColor"/>
 </svg>`
export function prepareThrow(r){
 lastPillar(r,'lift')
 const wait=n=>{for(let k=0;k<n;k++)r.tick(1/90)}
 wait(89);r.primary();wait(99)
 if(r.gripped!==r.actors[1])return false
 r.pillar.prelude=true;r.ready=true;r.toastEnd=r.zoneTTL=0
 return true
}
export function introduction(ui){
 const t=(a,b)=>ui.lang==='es'?a:b
 return `<section class="heldMoment" aria-label="${ui.text('hourglass')}">
   <div class="momentTop"><button data-do="home" type="button" aria-label="${ui.text('home')}" class="homeMark">${wordmark}</button>
   <div>${ui.icon(ui.g.sfx.active?'sound':'muted','sound','sound')}${ui.icon('close','home','home')}</div></div>
   <article><div class="pocket">${dialSign}<span>${t('Recuerdo jugable','Playable memory')}</span></div>
   <h1>${ui.text('hourglass')}</h1>
   <p>${t('El segundo corazón de Iria late en esa casa. Orso ha venido a cobrárselo.','Iria’s second heart beats in that house. Orso has come to collect it.')}</p>
   <div class="throwNow">
   <button type="button" class="primary" data-do="hurl">${runes}<span>${t('Lanzar a Orso','Hurl Orso')}</span></button>
   <small>${t('Tendrás ocho segundos para rebobinar.','You’ll have eight seconds to rewind.')}</small></div>
   </article>
   <div class="momentFoot"><button class="link" data-do="home">${ico('exit')}${ui.text('home')}</button>
   <span>${t('Tu partida se conserva','Your saves stay intact')}</span></div>
  </section>`
}
