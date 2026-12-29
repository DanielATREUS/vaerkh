import {caseOpen} from './secondfall.js'
import {beatDial,dialHTML,timeHint} from './beatDial.js'
import {bladeWarning} from './duel.js'
import {pillarHint} from './pillar.js'
export function updateStreet(ui){
 const g=ui.g,r=g.realm
 if(r.panel||g.photo||g.paused||ui.modal||!el('bloodline'))return
 const t=(s,l)=>r.say(s,l),now=r.time,player=r.self
 el('bloodline').style.transform='scaleX('+clamp(player.hp/player.max)+')'
 el('stamina').style.transform='scaleX('+(r.riding?1-r.air.heat:r.wind/100)+')'
 const plates=player.plate
 for(let i=0;i<6;i++)el('piece'+i).style.opacity=plates[i]>0?.32+.68*plates[i]/armourMax[i]:.13
 const disguise=identity(r)
 const spared=r.bond!=null?'   ♡ '+r.actors[r.bond].name:''
 write('identityTag',r.riding?'Elia':(disguise?disguise.name:r.vials?'♦ '+r.vials:'')+spared)
 const joining=r.hearing?preview(r):''
 const banner=!joining&&r.bannerTime>now&&!r.asleep,toast=!!joining||r.toastEnd>now&&!r.asleep&&!banner
 show('great',banner);show('rumour',toast)
 if(banner){write('newType',r.bannerSub||'');write('newThing',r.bannerName||'')}
 if(toast)write('rumour',joining||r.toast)
 const whisper=r.whisperTime>now&&!r.asleep&&!r.whisperer?.dead&&(r.wireVoice||!r.whisperer?.angry)&&(r.whisperer?sq(r,r.whisperer)<(r.wireVoice?361:64):true)&&r.attackTime<.11&&!banner&&!r.riding
 show('whisper',whisper)
 if(whisper){write('whose',r.whisperer?.name||'');write('what','“'+r.whisper+'”')}
 const zone=r.zoneTTL>now&&!r.asleep&&!banner&&!toast&&!r.danger
 show('where',zone);if(zone)write('where',zoneName(r,r.zone||1))
 beatDial(ui)
 const hint=r.suspended||r.take?timeHint(ui):activeHint(ui,r)
 show('cityHint',!!hint&&!r.asleep&&!whisper&&!(g.asp<1.126&&banner));if(hint)write('cityHint',hint)
 const active=r.riding?label(r,'fire'):r.hearing?label(r,'listen'):r.active==='strike'?(r.weapon?label(r,r.weapon===2?'falx':'blade'):''):label(r,r.active)
 write('inHand',active);show('inHand',!!active&&(!ui.touch||r.active!=='build')&&!r.asleep)
 show('deadFade',r.asleep);show('mobExtra',r.active==='build'&&!r.riding)
 context(r,ui)
 const last=ui.town.display||''
 const warning=!r.holdGuard&&!(r.guardTime>0)&&!!bladeWarning(r)
 const state=[r.riding,r.active,ui.touch,r.asleep,g.wire.drawing,!!r.holdGuard||r.guardTime>0,warning].join()
 if(state!==last){
  ui.town.display=state
  ui.ui.classList.toggle('warnSteel',warning)
  ui.ui.classList.toggle('mounted',r.riding)
  ui.ui.classList.toggle('sketch',g.wire.drawing)
  ui.ui.classList.toggle('riposte',!!r.holdGuard||r.guardTime>0)
 }
}
export function streetInk(ui){
 const g=ui.g,j=ui.pen,u=ui.scale,w=g.w,h=g.h,r=g.realm
 if(r.asleep||r.panel||ui.modal||g.paused||g.photo||r.back)return
 j.save();j.translate(w*.5,h*.5);j.scale(u,u)
 j.lineWidth=1.145;j.lineCap='round';j.shadowColor='#080a0b';j.shadowBlur=4
 const a=r.hot?.a,range=r.riding?10:5.72
 const e=r.detour||r.pin
 let colour=r.active==='build'?r.preview?.ok&&r.preview?.afford?'#aaf4e5':'#e36942':r.active==='cut'?'#9aeff7':a?.angry?'#ff8b68':'#ffedcd'
 if(!g.wire.drawing&&(!ui.town.freeWire||ui.town.locked)){
  j.strokeStyle=j.fillStyle=colour
  const spread=range+Math.min(1,r.charge*3.57)*6.13+r.viewKick*74.73
  j.beginPath();j.arc(0,0,r.riding?1.77:1.291,0,TAU);j.fill()
  j.save();j.rotate(.7854)
  for(let i=0;i<4;i++){
   j.beginPath();j.moveTo(spread-1.771,-1.712);j.lineTo(spread,0);j.lineTo(spread-1.771,1.712);j.stroke()
   j.rotate(PI*.5)
  }
  j.restore()
  const guarding=r.holdGuard||r.guardTime>0
  if(r.charge>.023||g.wire.cd>.01||guarding){
   const ratio=guarding?clamp(1-r.blockAge/.318):r.charge?clamp(r.charge/.341):clamp(1-g.wire.cd/.764)
   j.strokeStyle=guarding?'#ace5f1':ratio>=.99?'#fb7953':colour
   j.lineWidth=1.61;j.beginPath();j.arc(0,0,16,-PI*.5,-PI*.5+TAU*ratio);j.stroke()
  }
  if(r.hitStop>0){
   j.strokeStyle=colour;j.lineWidth=2
   for(let h of [-1,1])for(let s of [-1,1]){
    j.beginPath();j.moveTo(6*s,6*h);j.lineTo(13*s,13*h);j.stroke()
   }
  }
 }
 if(r.from&&r.damageKick>.025){
  j.save()
  const a=angle(Math.atan2(r.from.x-r.x,-(r.from.z-r.z))-r.yaw)
  j.rotate(a);j.globalAlpha=clamp(r.damageKick*2.7)
  j.strokeStyle='#ff5833';j.lineWidth=4
  j.beginPath();j.arc(0,0,84,-1.938,-1.208);j.stroke();j.restore()
 }
 j.restore()
 j.save();j.shadowColor='#05050b';j.shadowBlur=7
 stitchMarks(ui)
 if(r.pillar?.cutHere&&!g.wire.drawing){
  const n=r.world.sites[1].feet[3],pos=g.project(V(n.cx,2.51,n.cz))
  if(pos.z>0&&pos.z<1&&Math.abs(pos.x)<.96&&Math.abs(pos.y)<.8){
   j.save()
   const x=(1+pos.x)*w*.5,y=(1-pos.y)*h*.5
   j.translate(x,y)
   const k=Math.max(.811,u)
   j.globalAlpha=.91;j.strokeStyle='#ffde9e';j.lineWidth=1.621*k
   j.beginPath()
   for(let s of [-1,1]){j.moveTo(s*16*k,0);j.lineTo(s*37*k,0)}
   j.stroke();j.rotate(PI*.25);j.strokeRect(-6*k,-6*k,12*k,12*k);j.restore()
  }
 }
 const mark=r.gripped&&r.prediction
 if(mark?.at||mark?.postHere){
  const pt=mark.postHere||mark.at,z=g.project(pt)
  const open=mark.postHere&&!mark.post
  if(z.z<1||open){
   let x=clamp((1+z.x)*w*.5,27,w-27),y=clamp((1-z.y)*h*.5,54,h-53)
   if(z.z>=1)x=angle(Math.atan2(pt.x-r.x,r.z-pt.z)-r.yaw)<0?27:w-27
   const c=mark.post?'#b6faff':mark.hit?'#ff8e69':mark.broken&&!open?'#ffcf89':'#f1dab9'
   j.save();j.translate(x,y);j.rotate(PI*.25)
   const k=Math.max(.84,u)*(open?11:mark.post?10.3:6.4)
   j.strokeStyle=c;j.lineWidth=Math.max(1.62,1.79*u)
   for(let i=0;i<4;i++){
    const gap=open?.47*k:0
    j.beginPath();j.moveTo(gap,-k);j.lineTo(k,-k);j.lineTo(k,-gap);j.stroke()
    j.rotate(PI*.5)
   }
   j.restore()
  }
 }
 // A quiet brace replaces flashing feedback in reduced motion mode.
 const imminent=bladeWarning(r)
 if(imminent&&!r.holdGuard&&!(r.guardTime>0)&&!r.swing){
  j.save();j.translate(w*.5,h*.5)
  const k=Math.max(.94,u),hot=imminent.swing.heavy
  j.scale(k,k);j.lineCap='round';j.lineWidth=1.77
  j.strokeStyle=hot?'#ffcd85':'#b0efff'
  const extra=g.reduced?0:Math.max(0,imminent.swing.at-imminent.swing.age-.065)*32
  for(let side of [-1,1]){
   j.beginPath();j.moveTo(side*(21+extra),-7);j.lineTo(side*(15+extra),0);j.lineTo(side*(21+extra),7);j.stroke()
  }
  j.restore()
 }
 // Enemy attack cue over the attacker's head.
 for(let actor of r.actors)if(actor.threat&&!actor.dead&&actor.swing?.age<actor.swing?.at&&sq(actor,r)<32){
  let s=actor.swing,t=clamp(s.age/s.at),pt=g.project(V(actor.x,actor.y+(actor.kneel?1.64:2.22),actor.z))
  if(pt.z>=1||Math.abs(pt.x)>1.24)continue
  let x=clamp((1+pt.x)*w*.5,19,w-19),y=clamp((1-pt.y)*h*.5,31,h-19),a=(15-7*t)*u
  j.save();j.translate(x,y)
  j.strokeStyle=s.at-s.age<.298?'#f0e2b2':'#df7e54'
  j.lineWidth=1.98*u;j.beginPath();j.moveTo(-a*1.52,-a);j.lineTo(0,a*.6);j.lineTo(a*1.52,-a);j.stroke();j.restore()
 }
 if(e){
  const at=Math.atan2(e.x-r.x,r.z-e.z),offset=clamp(angle(at-r.yaw)/1.346,-1,1)
  const x=w*.5+offset*(w*.371),y=41*u
  j.save();j.translate(x,y);j.strokeStyle='#c2eceb';j.fillStyle='#cef7f3';j.lineWidth=1.413*u
  j.rotate(.7854);j.strokeRect(-5*u,-5*u,10*u,10*u);j.rotate(-.7854)
  j.font='600 '+Math.max(14*u,12)+'px Barlow';j.textAlign='center'
  j.fillText(e.title+'   '+Math.round(dist(r,e))+' m',0,26*u);j.restore()
 }
 j.restore()
}


// In-world choices and the street overlay. Never show an unavailable power as a task.
import {V,T,PI,TAU,clamp,smooth,mix} from './forge.js'
import {ico} from './icons.js'
import {titleOf} from './kin.js'
import {label,armourMax,factionName,zoneName,partName,identity} from './goods.js'
import {angle,sq,direction,dist,sees,faces} from './sight.js'
import {cartography,chronicle,sites,escape} from './cartography.js'
import {stitchMarks,preview} from './sutures.js'
import {plans,findHouse} from './civic.js'
const el=k=>document.getElementById(k)
const write=(k,s)=>{let item=el(k);if(item&&item.textContent!==s)item.textContent=s}
const show=(k,b)=>{let item=el(k);if(item&&item.hidden===!!b)item.hidden=!b}
const key=k=>`<kbd>${k}</kbd>`
const ctl=(act,text,attr='')=>`<button data-r="${act}" ${attr}>${text}</button>`
const tnode=(id,cls=id)=>`<div id="${id}" class="${cls}"></div>`
export function guides(ui){
 const t=(s,l)=>ui.lang==='es'?s:l
 const list=ui.touch?[
  [t('Pulgar izquierdo para moverte. Arrastra la vista con el derecho.','Move with your left thumb. Drag with your right to look.'),'orbit'],
  [t('Acércate y toca el nombre. Si te agachas, puedes robar.','Approach and tap a name. Crouch to steal.'),'armour'],
  [t('Mantén el filo para el golpe fuerte. Desvía cuando el arma empiece a caer.','Hold the blade to strike hard. Parry as their weapon falls.'),'shear']
 ]:[
  [t('Moverte y mirar','Move and look'),'WASD · '+t('Ratón','Mouse')],
  [t('Hablar, usar o saquear','Talk, use or loot'),'E'],
  [t('Agacharte y robar','Crouch and steal'),'C + E'],
  [t('Golpear o cargar','Strike or charge'),t('Clic izq.','Left click')],
  [t('Cubrirte o desviar','Block or parry'),t('Clic der.','Right click')],
  [t('Esquivar en combate','Dodge in combat'),t('Doble A, D o S','Double A, D or S')],
  [t('Correr y saltar','Sprint and jump'),'Shift · '+t('Espacio','Space')],
  [t('Herramientas y equipo','Tools and gear'),'Q · I'],
  [t('Plano y recuerdos','Map and ledger'),'M · J'],
  [t('Cambiar vista y foto','View and photo'),'V · P'],
  [t('Usar sangre','Use blood'),'H'],
  [t('Rebobinar un lanzamiento','Rewind a throw'),'6']
 ]
 return `<p class="streetProse">${t('Puedes ayudar a Iria, negociar con Orso o perderte por los canales. Un yelmo robado engaña a quienes no vieron el robo.','Help Iria, bargain with Orso or vanish into the canals. A stolen helm fools anyone who missed the theft.')}</p>
 <div class="cityKeys ${ui.touch?'keyTouch':''}">${list.map(([text,k])=>`<div><span>${text}</span>${ui.touch?ico(k):key(k)}</div>`).join('')}</div>
 <p class="streetFoot">${ui.touch?t('Con el hilo, abre Acciones y elige «Oír la sangre». Arrastra de una marca a otra para intercambiar heridas, incluso la muerte. Toca «Trazar un corte» para romper los tensores de Elia.','With the wire, open Actions and choose “Listen to blood”. Drag between two marks to trade wounds, even death. Select “Trace a cut” to break Elia’s locks.'):t('Pulsa 5 para soltar el cursor. Arrastra entre dos marcas para intercambiar heridas, incluso la muerte. Mira con las flechas. Clic derecho para salir. Con 2 corta los tensores de Elia.','Press 5 to free the cursor. Drag between two marks to trade wounds, even death. Turn with the arrow keys. Right click to exit. Press 2 to cut Elia’s locks.')}</p>`
}
function panelHead(r){
 const a=r.subject,t=(s,l)=>r.say(s,l)
 const personal=['corpse','talk','trade','lift'].includes(r.panel)
 let tag=personal?label(r,factionName(a.faction))+'  /  '+titleOf(r,a):zoneName(r,r.zone||1)
 let title=a?.name||'',msg=r.actionLine
 switch(r.panel){
  case 'tools':title=t('Herramientas','Tools');msg=!r.tools.size?t('Acércate para hablar. Agáchate para robar. Si te ven, un yelmo robado ya no engañará a esos testigos.','Approach to talk. Crouch to steal. A stolen helm can’t fool a witness.'):'';break
  case 'forge':title=t('La fragua','The forge');break
  case 'faces':title=t('Mercado de rostros','Face market')
   msg=t('Hasta los vivos venden su rostro. Los desconocidos te tomarán por su dueño. Los testigos recordarán tus manos.','Even the living sell their faces. Strangers will take you for the owner. Witnesses will remember your hands.')
   break
  case 'phials':title=t('Botica de sangre','Blood dispensary')
   msg=t('Se paga por la sangre que todavía está caliente.','We pay for blood while it is still warm.');break
  case 'pulse':case 'plateDoor':{
   const who=r.actors[a.resident],b=r.world.dwellings[who.id],gone=!!b.pulse.state
   title=(r.panel==='pulse'?t('Corazón de ','Heart of '):t('Casa de ','Home of '))+who.name
   tag=t('Casa ','House ')+(b.houseId+1)+'   /   '+label(r,factionName(who.faction))
   msg=gone?t('El corazón se ha roto. Un molde y cinco piezas de chatarra pueden devolverle el pulso.','The heart is broken. A mould and five scrap will bring back its pulse.'):
    r.panel==='plateDoor'?t('En la última planta late su segundo corazón. Corta su vena y caerá de rodillas. Si muere, podrás reanimarle aquí.','Their second heart beats on the top floor. Cut its vein to bring them to their knees. If they die, you can revive them here.'):
    who.dead?t('El cuerpo está frío. Su casa aún se acuerda de cómo hacerlo latir.','Their body is cold. The house remembers how to make it beat.'):
    t('Esta casa respira por dos. Si tomas prestado el latido, este corazón se romperá en lugar del tuyo.','This house breathes for two. Borrow its pulse and this heart will break in place of yours.')
   break
  }
  case 'lift':tag=t('Robo','Theft')+'  /  '+tag
   msg=(msg?msg+'  ·  ':'')+(r.theftAlert?t(r.eyeWitness+' te está viendo.',r.eyeWitness+' can see you.'):t('Nadie mira. Tienes tiempo para una sola pieza.','Nobody is watching. You have time for one piece.'))
   break
  case 'corpse':tag=t('Sin pulso','No pulse')+'  /  '+tag;break
  case 'trade':tag=t('Intercambio','Trade')+'  /  '+tag;break
  case 'bag':{
   let mask=identity(r)
   title=t('Tu equipo','Your gear')
   tag=mask?t('Llevas el rostro de ','You wear the face of ')+mask.name:t('Sin máscara','No disguise')
   msg=r.spares.length?t('Retira una pieza con − o equípala con +.','Remove a plate with − or equip one with +.'):t('Una placa rota solo sirve como chatarra.','Broken armour is only good for scrap.')
   break
  }
  case 'rose':title=t('El ojo de la aguja','The eye of the spire')
   msg=r.exposed?t('Bajo la rueda hay una pupila de carne. La última cadena aún tira de ella.','Beneath the wheel is a living pupil. The last chain still pulls at it.'):t('Dos tensores rojos sujetan cada torre. Mientras una siga erguida, el ojo seguirá cerrado.','Two red locks carry each tower. The eye stays shut while either tower stands.')
   break
 }
 return {tag,title,msg}
}
function resource(r){
 return `<div class="coins"><span><i>◈</i> ${r.coins} ${label(r,'coin')}</span><span><i>⬡</i> ${r.ore} ${label(r,'ore')}</span><span><i>♦</i> ${r.vials} ${r.say('Sangre','Blood')}</span></div>`
}
export function screens(ui){
 const g=ui.g,r=g.realm,t=(es,en)=>r.say(es,en),q=r.panel
 const close=ctl('leave',ico('close'),`class="iBtn leave" aria-label="${t('Volver','Back')}"`)
 if(q==='map'||q==='journal')return `<div class="book" data-sheet="${q}">${q==='map'?cartography(r):chronicle(r)}${close}</div>`
 if(!q)return hud(ui,r)
 const actions=r.choices(),{tag,title,msg}=panelHead(r)
 ui.town.rows=actions
 const showCash=['trade','forge','corpse','bag','tools','lift','pulse','faces','phials','plateDoor'].includes(q)
 return `<div class="converse ${['tools','rose','corpse','forge'].includes(q)?'still':''} sheet-${q}">${close}
    <article class="speak">
     <header><small>${escape(tag)}</small>
     <h2>${escape(title)}</h2>
     ${msg?`<p>${escape(msg)}</p>`:''}
     ${showCash?resource(r):''}</header>
     <div class="decisions" role="group" aria-label="${t('Opciones','Choices')}">${actions.length?actions.map((x,i)=>`<button class="decision ${x.hot}" data-r="choice" data-i="${i}" ${x.disabled?'disabled':''}>
       <b>${!ui.touch?(q==='tools'?(/^[1-5GHM]$/.test(x.tag)?x.tag:'◇'):i<9?i+1:'◇'):'◇'}</b><span>${escape(x.title)}</span><i>${q==='tools'&&/^[1-5GHM]$/.test(x.tag)?'':escape(x.tag)}</i></button>`).join(''):`<p>${t('No queda nada.','There is nothing left.')}</p>`}</div>
     <footer>${ctl('leave',ico('exit')+' '+t('Volver','Back'))}
      ${q==='bag'?ctl('tools',t('Herramientas','Tools')):q==='tools'?ctl('bag',t('Equipo','Gear')):''}
     </footer>
    </article>
   </div>`
}
function hud(ui,r){
 const t=(s,l)=>r.say(s,l),nav=ui.touch?'':`<div class="folio desktop" id="folio">
   ${ctl('tools',key('Q')+t('Acciones','Actions'))}${ctl('bag',key('I')+t('Equipo','Gear'))}${ctl('map',key('M')+t('Plano','Map'))}
  </div>`
 const touch=ui.touch?`<div class="analog" id="townStick"><i id="townKnob"></i></div>
  <div class="thumb">${ctl('primary',ico('shear'),'class="strikeT" aria-label="'+t('Golpe','Strike')+'"')}
   ${ctl('defend',ico('armour'),'class="parryT" aria-label="'+t('Cubrirse','Block')+'"')}
   ${ctl('jump','↑','class="jumpT" aria-label="'+t('Saltar','Jump')+'"')}
   ${ctl('sneak','↓','class="sneakT" aria-label="'+t('Agacharse','Crouch')+'"')}
   ${ctl('tools',ico('lab'),'class="toolsT" aria-label="'+t('Acciones','Actions')+'"')}</div>
  <div class="mobileTop">${ctl('view',ico('orbit'))}${ctl('map',ico('scope'))}${ctl('bag',ico('armour'))}${ui.icon('pause','pause')}</div>
  <div class="mobileExtra" id="mobExtra">${ctl('cycle',ico('rotate'))}${ctl('turn','↱')}</div>`:
  `<div class="streetTop">${ui.icon(ui.g.sfx.active?'sound':'muted','sound','sound','audio')}${ui.icon('pause','pause')}</div>`
 return `<div class="cityFade"></div>
  <div class="pulseBars">
   <div class="sigil">${ico('armour')}</div>
   <div class="healthBar"><i id="bloodline"></i></div>
   <div class="windBar"><i id="stamina"></i></div>
   <div class="metalBar">${[0,1,2,3,4,5].map(i=>`<i id="piece${i}"></i>`).join('')}</div>
   <div id="identityTag"></div>
  </div>
  ${dialHTML()}${tnode('where')}${tnode('rumour')}
  <div class="great" id="great"><small id="newType"></small><b id="newThing"></b></div>
  <div class="whisper" id="whisper"><small id="whose"></small><span id="what"></span></div>
  <div class="touchNear" id="nearThing">
   <div id="focusName"></div>
   <button data-r="use" id="useBtn">${ui.touch?'':key('E')}<span id="useLabel"></span></button>
   <span id="zoneHint"></span>
  </div>
  ${tnode('cityHint')}${tnode('inHand')}${nav}${touch}
  <div class="deadFade" id="deadFade" hidden><span>${t('El pulso se apaga','Your pulse fades')}</span><small>${t('La ciudad recuerda.','The city remembers.')}</small></div>`
}
function context(r,ui){
 const {item:n,kind}=r.hover||{}
 const t=(s,l)=>r.say(s,l)
 let name='',use='',line='',colour=''
 if(r.riding){use=t('Aterrizar','Land')}
 else if(kind==='talk'||kind==='corpse'){
  const dead=n.dead,a=r.hot?.a===n?r.hot:null
  name=n.name;colour=dead?'cold':n.angry?'hostile':n.friend?'friend':''
  use=dead?t('Saquear','Loot'):n.stun>.097||r.crouch?t('Robar','Steal'):n.angry?t('Negociar','Parley'):t('Hablar','Talk')
  if(a&&(!dead||r.weapon>0)&&(n.angry||r.attackTime>.01||r.holdStrike||r.weapon!==0||r.crouch)){
   const id=a.id,arm=n.plate[id],f=arm?Math.ceil(arm*100/armourMax[id]):0
   line=partName(r,id)+'  ·  '+(arm?label(r,'plate')+' '+f+'%':t('Expuesto','Exposed'))
  }else if(n.angry)line=t('Hostil','Hostile')
  if(!dead&&n.stun>.097){
   use=t('Desarmar o perdonar','Disarm or spare')
   if(r.reversal?.victim===n.id&&a){
     const gesture=ui.touch?t('Toca','Tap'):t('Clic','Click')
     line=gesture+'  ·  '+(n.plate[a.id]>0?t('Arrancar ','Strip ')+label(r,a.id).toLowerCase():t('Contraatacar','Riposte'))
    }
    if(n.shockUntil>r.time)line=t('Aturdido','Stunned')+'  ·  '+Math.ceil(n.shockUntil-r.time)+' s'
  }
 }else if(kind==='pulse'||kind==='plateDoor'){
  const person=r.actors[n.resident]
  name=(kind==='pulse'?t('Corazón de ','Heart of '):t('Casa de ','Home of '))+person.name
  use=kind==='pulse'?t('Escuchar','Listen'):t('Leer la placa','Read plaque')
  if(person.dead)line=t('Sin pulso','Dead')
 }else if(kind==='faces'||kind==='phials'){
  name=label(r,kind);use=t('Examinar','Examine')
 }else if(kind==='cache'){
  name=label(r,n.loot);use=n.protected?t('Robar','Steal'):t('Abrir','Open')
 }else if(kind==='forge'){
  name=label(r,'forge');use=t('Forjar','Forge')
 }else if(kind==='drop'){
  name=label(r,n.type)+(n.qty>1?' ×'+n.qty:'');use=t('Recoger','Take')
 }else if(kind==='boiler'){
  name=label(r,'boiler');use=n.fuse>r.time?t('Apagar mecha','Douse fuse'):t('Prender mecha','Light fuse')
 }else if(kind==='rose'){
  name=label(r,'heart');use=t('Examinar','Examine')
 }
 if(!name&&r.under&&r.active==='strike'&&r.attackTime>0&&!r.riding){
  name=label(r,r.under.kind);line=Math.max(0,Math.ceil(r.under.hp*100/r.under.max))+'%'
 }
 if(r.active==='build'&&!r.riding){name=label(r,plans[r.plan].id)+'  ·  '+plans[r.plan].cost;use='';line=r.ore+' '+label(r,'ore')}
 write('focusName',name);write('useLabel',use);write('zoneHint',line)
 show('nearThing',!!(name||use)&&!r.asleep&&!r.g.wire.drawing&&(!ui.town.freeWire||ui.touch||ui.town.locked))
 show('useBtn',!!use)
 show('zoneHint',!!line)
 const e=el('nearThing');if(e&&e.dataset.mood!==colour)e.dataset.mood=colour
}
function activeHint(ui,r){
 const t=(es,en)=>r.say(es,en),touch=ui.touch
 if(r.deeds.secondFall&&caseOpen(r)&&r.hover?.item===r.actors[0]&&!r.hearing&&!r.held&&!r.gripped&&!r.crouch&&r.time-r.deeds.secondFall.at<21&&!r.actors[0].angry){
  const x=r.deeds.secondFall
  if(x.hearing&&x.replyBy&&x.replyBy-r.time<4.8)
   return touch?t('Habla con Iria antes de que Orso ataque.','Speak to Iria before Orso attacks.'):t('E  ·  Habla con Iria antes de que Orso ataque.','E  ·  Speak to Iria before Orso attacks.')
  return touch?t('Habla con Iria. Recuerda los dos derrumbes.','Speak to Iria. She remembers both collapses.'):t('E  ·  Iria recuerda los dos derrumbes.','E  ·  Iria remembers both collapses.')
 }
 let msg=''
 if(r.riding)msg=touch?t('↑ ↓  altura   ·   Mantén el filo para quemar','↑ ↓  height   ·   Hold blade to breathe fire'):t('WASD  Vuelo     Espacio / Shift  Altura     Clic  Fuego','WASD  Fly     Space / Shift  Height     Click  Fire')
 else if(r.free&&r.time-r.air.release<21&&!r.air.landed)msg=touch?t('Abre Acciones para llamar a Elia.','Open Actions to call Elia.'):t('G    Llamar a Elia    ·    Q    Acciones','G    Call Elia    ·    Q    Actions')
 else if(r.exposed&&!r.free&&r.active!=='build')msg=t('El ojo está abierto. Golpea el rosetón o examínalo.','The eye is open. Hit or examine the rose window.')
 else if(r.active==='build')msg=touch?t('Gira, cambia de pieza y toca el filo.','Turn, cycle and tap the blade.'):t('Rueda  Pieza     R  Girar     Clic  Construir     Der.  Salir','Wheel  Piece     R  Rotate     Click  Build     Right  Exit')
 else if(r.hearing){
  if(r.g.wire.knotId!=null)msg=t('Suelta fuera para cancelar','Release away to cancel')
  else if(r.firstThread>0&&r.hooks?.some(h=>h.a.id===0)&&r.hooks.some(h=>h.a.id===1))msg=t('Arrastra de Iria a Orso para pasarle sus heridas.','Drag from Iria to Orso to give him her wounds.')
  else if(touch)msg=t('Une dos marcas para intercambiar heridas. Dos dedos para mirar.','Join two marks to swap wounds. Look with two fingers.')
  else msg=t('Une dos marcas para intercambiar heridas. Corta una vena para aturdir.   ·   Clic der.  Salir','Join two marks to swap wounds. Cut a vein to stun.   ·   Right click  Exit')
 }
 else if(r.active==='cut')msg=touch?t('Traza el corte. Dos dedos para mirar.','Draw a cut. Two fingers to look.'):t('Arrastra para cortar    ·    5  Oír la sangre    ·    Clic der.  Salir','Drag to cut    ·    5  Listen to blood    ·    Right click  Exit')
 else if(r.active==='lift'){
  if(r.gripped||r.held)msg=touch?t('Toca el filo para lanzar. Cambia de herramienta para soltar.','Tap the blade to throw. Switch tools to let go.'):t('Clic  Lanzar     ·     Botón derecho  Soltar','Click  Throw     ·     Right click  Let go')
  else if(r.ironAim)msg=t('Atraer por la coraza','Pull by the breastplate')+'   ·   '+r.ironAim.name
  else msg=t('Apunta a una coraza, un muro o los escombros. Pulsa para atraer.','Aim at a breastplate, wall or rubble. Press to pull.')
 }
 else if(r.crouch)msg=t('Agachado    ·    Roba sin testigos','Crouched    ·    Steal unseen')

 else if(r.reversal)msg=t('Apunta a una placa y da un golpe rápido para ponértela.','Aim at a plate and tap attack to wear it.')
 else if(r.active==='strike'&&r.actors.some(a=>a.swing?.target===-1&&!a.swing.fired&&!a.dead&&!a.hidden))msg=touch?t('Desvía al ver el reflejo. Mueve dos veces la palanca para esquivar.','Parry on the glint. Flick the stick twice to dodge.'):t('Desvía al ver el reflejo   ·   A, D o S dos veces para esquivar','Parry on the glint   ·   Double-tap A, D or S to dodge')
 else if(r.attackTime>0||r.danger>0)msg=touch?t('Mantén el filo para cargar el golpe','Hold the blade to charge a strike'):t('Mantén para cargar     ·     Botón derecho para desviar','Hold to charge     ·     Right click to parry')
 else if(r.tools.has('wire')&&r.g.wire.strokes===0&&r.time-r.bannerTime<17)msg=touch?t('En Acciones, elige «Oír la sangre» para unir dos pulsos.','Choose “Listen to blood” in Actions to join two pulses.'):t('5   Oír la sangre     ·     2   Cortar     ·     Q   Acciones','5   Listen to blood     ·     2   Cut     ·     Q   Actions')
 else if(r.time<19)msg=touch?t('Pulgar izquierdo para moverte. Arrastra para mirar.','Move with your left thumb. Drag to look.'):t('WASD  Moverte     ·     Ratón  Mirar     ·     Clic  Golpear','WASD  Move     ·     Mouse  Look     ·     Click  Strike')
 if(!touch&&!ui.town.locked&&ui.town.fallback&&r.active==='strike')msg=t('Arrastra para mirar     ·     Clic o F para golpear','Drag to look     ·     Click or F to strike')
 if(r.pillar&&!r.riding)msg=pillarHint(r,touch)||msg
 if(r.saveFailed)msg=t('Guardado local no disponible','Local saving unavailable')
 return msg
}

