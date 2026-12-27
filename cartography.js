import {PI,TAU,clamp,V,random} from './forge.js'
import {label,zoneName,factionName} from './goods.js'
export const escape=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const two=n=>Number(n.toFixed(2))
export function sites(r){
 let t=(s,l)=>r.say(s,l)
 const data=[
  [0,18.75,t('La Sal','The Salt'),'a'],
  [-44,7.44,t('Fragua oeste','West forge'),'f'],
  [43.1,31.2,t('Guardia negra','Black Guard'),'f'],
  [-44,-19.12,t('Los Ascua','The Embers'),'a'],
  [0,-38.41,t('El testigo','The Witness'),'f'],
  [44.7,-12.8,t('El dique','The dock'),'w'],
  [0,56.31,t('El Coro Mudo','Silent Choir'),'w'],
  [0,-10.51,'Elia','d']
 ]
 return data
}
export function cartography(r){
 const rng=random(124815),data=sites(r)
 const t=(s,l)=>r.say(s,l)
 const w=r.world
 let svg=`<svg role="img" aria-label="${t('Plano de la ciudad','City plan')}" viewBox="-81 -81 162 162" id="wardMap" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <pattern id="grid" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M7 0H0V7" stroke="#907456" stroke-opacity=".27" stroke-width=".087" fill="none"/></pattern>
   <pattern id="channelHatch" width="2.67" height="2.67" patternUnits="userSpaceOnUse"><path d="M-.2 1.33q.7-.64 1.47 0t1.5 0" fill="none" stroke="#84aeae" stroke-width=".14"/></pattern>
   <pattern id="hatch" width=".98" height=".98" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M0 0V1" stroke="#d3a776" stroke-width=".23" opacity=".7"/></pattern>
   <radialGradient id="smoke"><stop stop-color="#33434a" stop-opacity=".83"/><stop offset="1" stop-color="#10181e" stop-opacity=".97"/></radialGradient>
  </defs>
  <rect x="-76" y="-76" width="152" height="152" fill="url(#smoke)" stroke="#d1ac7d" stroke-width=".19"/>
  <rect x="-74" y="-74" width="148" height="148" fill="url(#grid)" stroke="#b48b5d" stroke-width=".136"/>
  <g fill="none" stroke="#c7a77b" opacity=".31" stroke-width=".117">
   <circle r="19"/><circle r="42"/><circle r="66"/>
   <path d="M-74 0H74M0-74V74M-74-74 74 74M74-74-74 74"/>
  </g>`
 for(let s of [-1,1]){
  const x=s*21.5
  svg+=`<rect x="${x-3.5}" y="-74" width="7" height="148" fill="#144352" stroke="#579393" stroke-width=".23"/><rect x="${x-3.5}" y="-74" width="7" height="148" fill="url(#channelHatch)"/>`
 }
 for(let n of w.nodes){
  if(n.state!==0)continue
  if(n.kind==='bridge'||n.kind==='keep'||n.built!==undefined&&n.solid){
   const keep=n.kind==='keep'
   svg+=`<rect x="${two(n.cx-n.rx)}" y="${two(n.cz-n.rz)}" width="${two(n.rx*2)}" height="${two(n.rz*2)}" fill="${n.built!==undefined?'#90d6c1':keep?'#4b4134':'#ac8960'}" stroke="#e0b77e" stroke-width=".11"/>`
  }
  if(n.kind==='boiler')svg+=`<circle cx="${two(n.p.x)}" cy="${two(n.p.z)}" r=".984" fill="#bd653e" opacity=".79"/>`
 }
 for(let b of w.sites){
  let x=two(b.x),z=two(b.z),alive=b.top.state===0
  svg+=`<g transform="translate(${x} ${z}) rotate(${-b.angle*180/PI})"><path d="M-3.3 3.3V-3.3H3.3V3.3H-3.3Z" fill="${alive?'#6a5741':'#4c2825'}"/>
   <rect x="-3.3" y="-3.3" width="6.6" height="6.6" stroke="${alive?'#c5a77d':'#cc5641'}" fill="url(#hatch)" stroke-width=".226"/>
   <path d="${alive?'M-3-3-1 0-3 3M3-3 1 0 3 3M-1 0H1M-2.67 3.4H-.3':'M-3-3 3 3M-3 3 3-3'}" fill="none" stroke="${alive?'#dec09a':'#d35840'}" stroke-width=".223"/></g>`
 }
 for(let j=0;j<2;j++){
  const x=(j*2-1)*9.34
  svg+=`<rect x="${x-3.3}" y="-13.7" width="6.6" height="5.6" fill="${w.fallen[j]?'#522b28':'#936c4e'}" stroke="#d5aa80" stroke-width=".31"/>
   <circle cx="${x}" cy="-10.9" r="2.2" fill="#342b25" stroke="#c39168" stroke-width=".15"/>`
 }
 for(let a of r.actors){
  if(a.dead||a.hidden)continue
  svg+=`<circle cx="${two(a.x)}" cy="${two(a.z)}" r="${a.follow?.92:.583}" fill="${a.angry?'#fe6841':a.friend?'#acffff':'#e0c49f'}"/>`
 }
 for(let i=0;i<data.length;i++){
  const [x,z,title,k]=data[i]
  let align=x>25?-1:1,open=k==='f'?w.workshops.some(o=>o.state===0&&(o.p.x-x)**2+(o.p.z-z)**2<1):true
  svg+=`<g class="mapSpot" data-spot="${i}" transform="translate(${x} ${z})">
   <circle r="6" fill="transparent"/>
   <path d="M0-3.2 2.45 0 0 3.2-2.45 0Z" fill="#13171c" stroke="${open?'#ecc58c':'#a8563b'}" stroke-width=".369"/>
   <circle r="1.095" fill="${k==='d'?'#ff8e4d':open?'#ffd89c':'#a64431'}"/>
   <text x="${align*3.23}" y="-2.7" text-anchor="${align<0?'end':'start'}">${escape(title)}</text></g>`
 }
 if(r.pin)svg+=`<circle r="4.3" fill="none" stroke="#97f2e3" stroke-width=".421" cx="${r.pin.x}" cy="${r.pin.z}"/>`
 for(let i=0;i<48;i++){
  const a=i/48*TAU
  svg+=`<path d="M0 -77.2v-${i%4?.69:1.518}" fill="none" stroke="#d4ae80" transform="rotate(${i*7.5})" stroke-width=".137"/>`
 }
 svg+=`<text x="0" y="-78.17" text-anchor="middle" fill="#f3d9ac" font-size="3.1">N</text>
 <g transform="translate(${two(r.x)} ${two(r.z)}) rotate(${r.yaw*180/PI})"><circle r="3.147" fill="none" stroke="#cef5f6" stroke-width=".211"/><path d="M0-4.1 2.01 2.4 0 1.26-2.01 2.4Z" fill="#abfff7" stroke="#06272e" stroke-width=".339"/></g></svg>`
 const color=n=>n<0?'bad':n>0?'good':''
 return `<article class="chart">
  <div class="paper">${svg}</div>
  <section class="atlas"><small>${t('Carta de los siete barrios','Chart of the seven wards')}</small>
   <h2>${zoneName(r,r.zone||1)}</h2>
   <p class="atlasHint">${t('Pulsa un lugar para marcarlo.','Choose a place to mark it.')}</p>
   <div class="atlasList">${data.map(([x,z,title,k],i)=>`<button data-r="spot" data-i="${i}"><span>${title}</span><b>${Math.round(Math.hypot(x-r.x,z-r.z))} m</b></button>`).join('')}</div>
   <div class="allegiance">${r.rep.map((n,i)=>`<div><span>${label(r,factionName(i))}</span><b class="${color(n)}">${n>0?'+':''}${n}</b></div>`).join('')}</div>
   <div class="atlasBtns"><button data-r="journal">${t('Recuerdos','Memories')}</button>${r.pin?`<button data-r="unpin">${t('Borrar marca','Clear pin')}</button>`:''}</div>
  </section></article>`
}
export function chronicle(r){
 const t=(a,b)=>r.say(a,b),lines=r.log
 return `<article class="chronicle">
  <section><small>${t('Códice de sangre','The blood ledger')}</small><h2>${t('Recuerdos','Memories')}</h2>
   <ul>${lines.length?lines.map(([s,es,en])=>`<li><b>${Math.floor(s/60)}·${String(s%60).padStart(2,'0')}</b><em>${escape(t(es,en))}</em></li>`).join(''):`<li><em>${t('Nadie ha escrito tu nombre todavía.','No one has written your name yet.')}</em></li>`}</ul>
   <button data-r="map">${t('Ver el plano','View map')}</button>
  </section><section>
   <small>${t('La ciudad','The city')}</small>
   <div class="allegiance">${r.rep.map((n,i)=>`<div><span>${label(r,factionName(i))}</span><b class="${n<0?'bad':'good'}">${n>0?'+':''}${n}</b></div>`).join('')}</div>
   <div class="allegiance">${[[t('Habitantes vivos','Living citizens'),r.actors.filter(a=>!a.dead).length],[t('Viajan contigo','Travelling with you'),r.actors.filter(a=>a.follow&&!a.dead).length],[t('Piezas derribadas','Pieces down'),r.world.broken],[t('Construcciones','Things built'),r.made],[t('Vidrieras','Wing panes'),r.g.recovered+' / 80']].map(([l,x])=>`<div><span>${l}</span><b>${x}</b></div>`).join('')}</div>
  </section></article>`
}

