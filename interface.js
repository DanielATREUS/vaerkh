import {T,V,PI,TAU,clamp,smooth,mix,ease} from './forge.js'
import {dialSign,prepareThrow,introduction} from './threshold.js'
import {lastPillar} from './pillar.js'
import {HandsOn} from './handsOn.js'
import {canKeep} from './ledger.js'
import {visit,confirmation,futures,destination,settle} from './futures.js'
import {screens,updateStreet,streetInk,guides} from './streets.js'
import {localize} from './words.js'
import {ico,emblem,fillet,runes,wordmark} from './icons.js'
const pad=n=>String(n).padStart(2,'0')
const time=v=>pad(Math.floor(v/60))+':'+pad(Math.floor(v%60))
const fmt=(n,l='en')=>Number(n).toLocaleString(l==='es'?'es-ES':'en-US')
const settingsKey='vaerkh-v1-'
function read(key,val){
 try{let raw=localStorage.getItem(settingsKey+key);return raw===null?val:JSON.parse(raw)}catch{return val}
}
function save(key,val){try{localStorage.setItem(settingsKey+key,JSON.stringify(val))}catch{}}
const el=id=>document.getElementById(id)
const text=(id,str)=>{let item=el(id);if(item&&item.textContent!==String(str))item.textContent=str}
const show=(id,yes)=>{let item=el(id);if(item)item.hidden=!yes}
const all=(s,fn)=>document.querySelectorAll(s).forEach(fn)
const keycap=a=>`<kbd>${a}</kbd>`
export class Interface{
 constructor(g){
  this.g=g;this.canvas=el('world');this.ui=el('ui');this.ink=el('hud');this.pen=this.ink.getContext('2d')
  const search=new URLSearchParams(location.search),requested=search.get('lang')
  this.lang=g.lang=['es','en'].includes(requested)?requested:read('language',navigator.language?.toLowerCase().startsWith('es')?'es':'en')
  this.text=k=>localize(k,this.lang)
  this.touch='ontouchstart'in window||matchMedia('(pointer:coarse)').matches
  this.performance=read('quality',-1)
  this.autoQuality=this.touch?1:2;this.scale=1
  this.volume=g.sfx.vol=read('volume',.82);this.g.sfx.active=read('audio',true)
  this.hard=read('expert',false);g.reduced=read('reduced',matchMedia('(prefers-reduced-motion: reduce)').matches)
  this.keys=new Set();this.active=null;this.modal='';this.state='';this.clean=false;this.lastZoom=0;this.touchPoints=new Map()
  this.track={x:0,y:0};this.joystick=null;this.finger=null;this.drag=null;this.hiddenUI=false
  this.town=new HandsOn(this);g.gore=read('gore',true)
  if(search.get('duel')==='1'&&g.mode==='menu')this.modal='duel'
  this.resize();this.draw();this.bind()
  if(search.get('rewind')==='1'&&g.mode==='menu')this.enter('realm',false,'prelude')
 }
 get quality(){return this.performance===-1?this.autoQuality:this.performance}
 get stateId(){let g=this.g;return [g.mode,g.phase,g.paused,g.photo,g.ended,g.result,this.modal,this.lang,this.clean,this.touch,g.realm?.panel,g.realm?.menuRevision].join('/')}
 resize(){
  let w=innerWidth,h=innerHeight,ratio=Math.min(2,devicePixelRatio||1)
  this.g.resize(w,h,this.quality,ratio)
  this.ink.width=w*ratio;this.ink.height=h*ratio
  this.pen.setTransform(ratio,0,0,ratio,0,0)
  this.scale=clamp(Math.min(h/760,w/1220),.68,1.52)
  document.documentElement.style.setProperty('--u',this.scale.toFixed(3))
  document.documentElement.style.setProperty('--vh',h+'px')
 }
 icon(name,action,label=name,extra=''){
  return `<button data-do="${action}" class="iBtn ${extra}" aria-label="${this.text(label)}" title="${this.text(label)}">${ico(name)}</button>`
 }
 btn(action,label,icon='',cls=''){
  return `<button type="button" class="link ${cls}" data-do="${action}">${icon?ico(icon):''}<span>${this.text(label)}</span></button>`
 }
 primary(action,label){return `<button class="primary" data-do="${action}">${runes}<span>${this.text(label)}</span></button>`}
 top(menu=false){
  return `<nav class="system">${menu?`<button class="lang" data-do="lang" title="${this.text('language')}">${this.lang==='es'?'EN':'ES'}</button><i></i>`:''}
  ${this.icon(this.g.sfx.active?'sound':'muted','sound','sound','audio')}${menu?this.icon('settings','settings'):this.icon('pause','pause')}
  ${menu?this.icon('full','full','expand','expand'):''}</nav>`
 }
 title(){
  let l=this.text,carry=!!this.town.data
  return `<div class="veil"></div>${this.top(true)}
   <main class="title">
    ${emblem}
    <h1 aria-label="${l('title')}">${wordmark}</h1>
    <p class="premise">${l('premise')}</p>
    <div class="entrance">${this.primary('play',carry?'continueCity':'enterCity')}</div>
    <div class="quick"><button type="button" data-do="prelude">${dialSign}<span>${l('hourglass')}</span></button><i></i><button type="button" data-do="duel">${ico('armour')}<span>${l('duel')}</span></button></div>
    <div class="more">${this.btn('demo','watch','film')}<i></i>${this.btn('echo','echo','echo')}<i></i>${this.btn('lab','archive','lab')}</div>
   </main>
   <div class="menuFooter">${this.btn('help','instructions','scope')}${location.protocol!=='file:'&&document.querySelector('meta[name=vaerkh-studio]')?`<a class="link studio" target="_blank" rel="noopener" href="./making-of/?lang=${this.lang}">${this.lang==='es'?'Cómo se hizo':'Making of'}</a>`:''}${carry?this.btn('futures','futures','rotate'):''}${this.highscore()? `<span class="scoreMini">${l('record')} &ensp; <b>${fmt(this.highscore(),this.lang)}</b></span>`:''}</div>`
 }
 pillarMenu(){
  const es=this.lang==='es',t=(a,b)=>es?a:b
  const paths=[
   ['lift',t('Imán','Magnet'),t('Lanza a Orso contra el pilar. Rebobina para salvar a Iria.','Hurl Orso at the pillar. Rewind to save Iria.')],
   ['strike',t('Acero','Steel'),t('Desvía su espada y arráncale el yelmo.','Parry his blade and wrench off his helm.')],
   ['listen',t('Hilo','Wire'),t('Pasa a Orso las heridas de Iria y el vínculo con su casa.','Give Orso her wounds and bind him to her house.')]
  ]
  return `<div class="shade"><section class="panel pillar" role="dialog" aria-modal="true" aria-label="${this.text('pillarTitle')}">
   ${this.icon('close','back','close','corner')}${fillet}
   <h2>${this.text('pillarTitle')}</h2>
   <p>${t('Un solo pilar sostiene la casa de Iria. Dentro late su segundo corazón.','One pillar holds up Iria’s house. Inside beats her second heart.')}</p>
   <div class="threeWays">${paths.map(([kind,name,why])=>`<button data-do="${'pillar'+kind}"><i></i><strong>${name}</strong><span>${why}</span></button>`).join('')}</div>
   <small>${t('Recuerdo jugable · Tu partida se conserva','Playable memory · Your saves stay intact')}</small>
  </section></div>`
 }
 highscore(){return read(this.hard?'bestExpert':'best',0)}
 how(){
  if(this.g.realm||this.g.mode==='menu')return guides(this)
  const l=this.text
  const lines=this.touch?[['move',l('touchDir')],['pulse',ico('pulse')],['dash',ico('dash')]]:[
   ['move','W A S D'],['aim',l('mouse')],['pulse',l('space')],['dash','Shift'],['autoAim','F'],['photo','P']]
  return `<div class="tips">${['tip1','tip2','tip3'].map((key,j)=>`<p><b>${ico(['bell','wing','pulse'][j])}</b><span>${l(key)}</span></p>`).join('')}</div>
  <div class="bindings">${lines.map(([key,b])=>`<label>${this.touch&&key==='move'?'':l(key)} ${this.touch?b:keycap(b)}</label>`).join('')}</div>`
 }
 options(){
  let f=this.text,g=this.g
  let row=(label,items,id,selected)=>`<div class="op"><label>${f(label)}</label><div class="choices">${items.map(([name,value])=>`<button class="option ${Number(selected)===value?'selected':''}" data-do="${id}" data-val="${value}">${f(name)}</button>`).join('')}</div></div>`
  return `
    ${row('quality',[['auto',-1],['low',0],['medium',1],['high',2],['ultra',3]],'quality',this.performance)}
    ${row('flash',[['off',0],['on',1]],'motion',g.reduced)}
    ${row('bloodFX',[['off',0],['on',1]],'gore',g.gore)}
    <div class="op"><label for="vol">${f('volume')}</label><input id="vol" type="range" min="0" max="100" step="1" value="${Math.round(this.volume*100)}"></div>
    ${g.mode==='game'&&!g.inPlay?row('difficulty',[['std',0],['expert',1]],'diff',this.hard)+'<p class="fine">'+f('difficultyInfo')+'</p>':''}
    <div class="op"><label>Language / Idioma</label><button class="link" data-do="lang">${f('language')}</button></div>`
 }
 box(name,body,more=''){
  return `<div class="shade"><section class="panel" role="dialog" aria-modal="true" aria-label="${this.text(name)}">
   ${this.icon('close','back','close','corner')}${fillet}
   <h2>${this.text(name)}</h2>${body}
   <div class="panelActions">${more||this.btn('back','back','exit')}</div>
  </section></div>`
 }
 sandbox(){
  const g=this.g,e=g.echo,l=this.text
  return `<div class="echoFade"></div>
  <div class="archiveTop">${this.btn('home','home','exit')}<i></i><small>${l('echo')}</small></div>
  <nav class="system">${this.icon('camera','save','save')}${this.icon(g.sfx.active?'sound':'muted','sound','sound','audio')}${this.icon('full','full','expand','expand')}</nav>
  <div class="echoStats"><span>${ico('echo')} <b id="echoN">0</b> / ${g.abbey.nodes.length+g.district.nodes.length}</span><i></i><span>${ico('wing')} <b id="echoW">0</b> / 80</span></div>
  <footer class="echoTray">
   <p id="echoTip"></p>
   <div class="echoHands">${this.btn('shear','shear','shear',e.orbit?'':'lit')}${this.btn('orbit','orbit','orbit',e.orbit?'lit':'')}${this.btn('call','echoRecall','pulse')}</div>
   <div class="echoTrack">
     ${this.icon('exit','rewind','rewind')}${this.icon(e.running?'pause':'play','timeSwitch',e.running?'pause':'playTime')}
     <div class="echoRange"><div class="echoPins" id="echoPins"></div><input id="echoTime" type="range" min="0" max="${e.limit}" value="${e.frame}" aria-label="${l('timeline')}"></div>
     <output id="echoHead"></output>
     <button class="speedBtn" aria-label="${l('echoSpeed')}" data-do="slowdown">${e.slow?'¼×':'1×'}</button>
   </div>
   <div class="echoRight">${this.btn('echo','restart','rotate')}</div>
  </footer>`
 }
 updateEcho(){
  const g=this.g,e=g.echo,l=this.text
  text('echoN',g.abbey.broken+g.district.broken);text('echoW',g.recovered)
  text('echoHead',(e.frame/90).toFixed(2)+' s')
  const s=el('echoTime'),r=el('echoPins')
  if(e.seekTo<0)s.value=e.frame
  const head=e.frame/e.limit*100,len=e.length/e.limit*100
  r.style.background='linear-gradient(to right,#ffe7bc '+head+'%,#a37447 '+head+'%,#a37447 '+len+'%,#73634d88 '+len+'%)'
  const stamp=e.points.join(',')
  if(r.dataset.points!==stamp){
   r.dataset.points=stamp
   r.innerHTML=e.points.map(p=>'<b style="left:'+(100*p/e.limit)+'%"></b>').join('')
  }
  let play=this.ui.querySelector('[data-do=timeSwitch]')
  if(play.dataset.live!==String(e.running)){
   play.dataset.live=e.running;play.innerHTML=ico(e.running?'pause':'play')
   play.title=l(e.running?'pause':'playTime');play.setAttribute('aria-label',play.title)
  }
  const b=this.ui.querySelector('[data-do=call]')
  b.disabled=!g.abbey.panes.some(n=>n.state===1)||e.frame===e.limit
  document.body.classList.toggle('rotating',e.orbit)
  let hint=e.label?l(e.label):e.orbit?l('drag')+'  ·  '+l(this.touch?'touchZoom':'mouseZoom'):
   e.frame===e.limit?l('echoFull'):!e.running&&e.frame<e.length?l('echoBranch'):
   e.count?l(this.touch?'echoTipTouch':'echoTip'):l('echoHint')
  text('echoTip',hint)
 }
 controls(){
  let t=this.text,g=this.g
  if(g.demo)return `<div class="filmMenu">${this.btn('home','skip','exit')}${this.btn('take','takeover','play')}</div>
  <div class="filmTime">${this.icon(g.paused?'play':'pause','pause',g.paused?'resume':'pause')}${this.icon(g.sfx.active?'sound':'muted','sound','sound','audio')}<span id="time">00:00</span></div><div class="filmBar"><i id="filmProg"></i></div>`
  return `<div class="playVignette"></div>
  ${this.top()}
  <div class="stat"><div class="act"><i></i><span id="act"></span></div><div id="mission"></div><div id="meter"></div></div>
  <div class="tally"><span id="points">0</span><i></i><span id="time">00:00</span></div>
  <div id="message" class="message" hidden></div>
  <div class="health"><div id="hearts"></div><div class="count">${ico('wing')}<span id="shards"></span></div></div>
  <div class="abilities">${['dash','pulse'].map((name,i)=>`<button class="skill ${name}" data-do="${name}" aria-label="${t(name)}"><b>${ico(name)}<i id="${name}Fill"></i></b><small>${this.touch?'':keycap(i?t('space'):'Shift')}${t(name)}</small></button>`).join('')}</div>
  <div id="hint" class="prompt"></div>
  ${this.touch?'<div id="stick" class="stick"><i id="knob"></i></div>':`<div class="guide">${keycap('WASD')} ${t('move')} <i></i> ${keycap('F')} ${t('autoAim')} <i></i> ${keycap('P')} ${t('photo')}</div>`}
  <div class="cut" hidden id="cut"></div>`
 }
 result(){
  let l=this.text,g=this.g,win=g.result==='win'
  let title=g.pact?'together':g.demo?'demoEnd':win?'win':'loss'
  let stats=[['elapsed',time(g.elapsed)],['gates',g.cleared+'/3'],['parryCount',g.parries],['damage',g.taken]]
  return `<div class="veil result"></div><div class="final ${win?'won':''}">${emblem}
   <div class="endWord">${l(title)}</div>
   <p class="premise">${l(g.pact?'clemency':win?'finalWin':g.gateLoss&&g.hard?'lossGate':'finalLoss')}</p>
   <div class="resultScore"><b>${win?g.rank:'×'}</b><div><span>${fmt(g.points,this.lang)}</span><small>${l('score')}${!g.demo?' &nbsp; / &nbsp; '+l('record')+' '+fmt(this.highscore(),this.lang):''}</small></div></div>
   <div class="metrics">${stats.map(([a,b])=>`<div><strong>${b}</strong><small>${l(a)}</small></div>`).join('')}</div>
   ${this.primary('play',g.demo?'play':win?'againWin':'again')}
   <div class="more">${this.btn('home','home','exit')}${this.btn('lab','archive','lab')}</div></div>`
 }
 lab(){
  let l=this.text,g=this.g,i=g.inspect,sub=i.subject
  return `<div class="labShade"></div>
  <div class="archiveTop">${this.btn('home','home','exit')}<i></i><small>${l('gallery')}</small></div>
  ${this.top(true)}
  <aside class="archive">
   <small class="sectionNo">0${sub+1} &nbsp; / &nbsp; 05</small>
   <h2>${l('lab'+sub)}</h2><strong>${l('subject'+sub)}</strong>${fillet}
   <p>${l('story'+sub)}</p>
   <div class="labData">${sub===3?`<span>${l('piece')}</span><b id="tag"></b><span>${l('joints')}</span><b>${g.abbey.joints}</b>`:`<span>${l('parts')}</span><b id="pcs">—</b><span>${l('triangles')}</span><b id="tris">—</b>`}</div>
  </aside>
  <div class="index">${[0,1,2,3,4].map((n)=>`<button class="${n===sub?'selected':''}" data-do="model" data-val="${n}"><span>0${n+1}</span> ${l('lab'+n)}</button>`).join('')}</div>
  <div class="labControl">
   <div class="labTools">${this.btn('spin',sub===3?(i.active?'pause':'playTime'):'spin',i.active?'pause':'play','spin')}${this.icon('rotate','reset','reset')}</div>
   <div class="scrub"><label for="spread">${l(sub===3?'timeline':sub===4?'reveal':'spread')} <b id="pc">0%</b></label><input aria-label="${l(sub===3?'timeline':sub===4?'reveal':'spread')}" id="spread" type="range" min="0" max="1000" value="${i.explodeTarget*1000}"></div>
   <div class="manual">${l('drag')} &nbsp; · &nbsp; ${l(this.touch?'touchZoom':'mouseZoom')}</div>
  </div>`
 }
 photo(){
  if(this.clean)return this.icon('camera','clean','toggle','restore')
  let l=this.text
  return `<div class="photoTop">${this.btn('exitPhoto','exitPhoto','exit')}${this.btn('clean','clean','camera')}</div>
   <div class="photoStrip">
    <strong>${l('photo')}</strong>
    <label>${l('exposure')}<input id="exposure" type="range" min="35" max="200" value="${this.g.photoCamera.exposure*100}"></label>
    <label>${l('focus')}<input id="blur" type="range" min="0" max="180" value="${this.g.photoCamera.blur*100}"></label>
    <span>${l('drag')} · ${l(this.touch?'touchZoom':'mouseZoom')}</span>
    ${this.btn('save','save','camera')}
   </div>`
 }
 draw(){
  let g=this.g,ui=this.ui
  this.state=this.stateId
  document.documentElement.lang=this.lang
  document.body.className=[g.mode,this.touch?'touch':'',g.paused?'paused':'',g.ended?'ended':'',g.photo?'photo':'',this.modal?'modal':'',this.clean?'clean':'',g.reduced?'reduce':''].join(' ')
  let content=this.modal==='held'?introduction(this):g.mode==='menu'?this.title():g.mode==='lab'?this.lab():g.echo?this.sandbox():g.realm?(g.photo?this.photo():g.paused?'':screens(this)):g.ended?this.result():g.photo?this.photo():this.controls()
  if(this.modal==='settings')content+=this.box('settingsTitle',this.options())
  else if(this.modal==='duel')content+=this.pillarMenu()
  else if(this.modal==='help')content+=this.box('instructions',this.how())
  else if(this.modal==='newWorld')content+=confirmation(this)
  else if(this.modal==='futures')content+=futures(this)
  else if(this.modal==='destiny')content+=destination(this)
  else if(g.paused&&g.realm?.pillar)content+=this.box(g.realm.pillar.prelude?'hourglass':'pillarTitle',this.how(),this.primary('resume','resume')+(canKeep(g.realm)?this.btn('adoptLife','adoptLife','lab','carryLife'):'')+`<div class="more savedOptions">${this.btn('again','replayPillar','rotate')}${this.btn('duel','anotherPillar','armour')}${this.btn('settings','settings','settings')}${this.btn('home','home','exit')}</div>`)
  else if(g.paused&&g.realm)content+=this.box('paused',this.how(),this.primary('resume','resume')+`<div class="more savedOptions">${this.btn('saveWorld','store','lab')}${this.btn('futures','futures','rotate')}${this.btn('settings','settings','settings')}${this.btn('home','home','exit')}</div>`)
  else if(g.paused&&!g.demo)content+=this.box('paused',this.how(),this.primary('resume','resume')+`<div class="more">${this.btn('restart','restart','rotate')}${this.btn('settings','settings','settings')}${this.btn('home','home','exit')}</div>`)
  ui.innerHTML=content
  if(g.paused||this.modal)ui.querySelector('.panel button')?.focus({preventScroll:true})
 }


 mark(){
  const g=this.g,j=this.pen,u=this.scale,w=g.w,h=g.h,l=this.text
  j.clearRect(0,0,w,h)
  if(g.mode==='lab'&&g.inspect.subject===3&&g.tracked){
   let p=g.project(g.tracked),x=(p.x+1)*w*.5,y=(1-p.y)*h*.5
   j.strokeStyle='#a5eee9';j.fillStyle='#cef7f3';j.lineWidth=1.1*u
   j.beginPath();j.moveTo(x,y-8);j.lineTo(x+31*u,y-52*u);j.lineTo(x+86*u,y-52*u);j.stroke()
   j.font='600 '+Math.max(12,13*u)+'px Barlow';j.textAlign='left';j.fillText(l('piece'),x+34*u,y-58*u)
   return
  }
  if(!g.canAct||g.ended||g.paused||g.photo||this.modal)return
  g.wire.draw(j,u)
  if(g.realm){streetInk(this);return}
  if(g.demo||g.echo)return
  j.save()
  const danger=g.danger.some(d=>d.life-d.age<.772&&d.life>d.age)
  j.shadowColor='rgba(0,0,0,.95)';j.shadowBlur=5
  if(g.canStrike)for(const yoke of g.hunt.tethers)if(!yoke.broken){
   const a=g.project(yoke.lock.p.clone().add(g.hunt.worldOffset))
   j.save();j.translate(w*.5*(1+a.x),h*.5*(1-a.y));j.rotate(PI/4)
   j.strokeStyle='#ffdcac';j.lineWidth=1.77*u
   const r=(13+2.7*Math.sin(g.t*3))*u
   j.strokeRect(-r,-r,r*2,r*2);j.restore()
  }
  for(let n of g.targets){
   let p=g.positionOf(n),s=g.project(p),x=(1+s.x)*.5*w,y=(1-s.y)*.5*h
   if(s.z>1||x<-32||x>w+32||y<0||y>h)continue
   let size=n.kind==='anchor'?1.045:n.kind==='heart'?2.29:n.scale.x*1.117
   let r=clamp(size*h/(2*p.distanceTo(g.view.camera.position)*Math.tan(g.view.camera.fov*PI/360)),14*u,77*u)
   let lock=g.aimHit?.node===n,rise=lock?0:3*u*(1+Math.cos(3.57*g.t))
   j.save();j.translate(x,y)
   j.strokeStyle=lock?'#d4ffff':'#efd4ab';j.lineWidth=(lock?2.36:1.55)*u
   for(let i=0;i<4;i++){
    j.beginPath();j.rotate(PI*.5)
    let rr=r*1.111+3*u+rise
    j.moveTo(-5.3*u,-rr);j.lineTo(0,-rr+3.1*u);j.lineTo(5.3*u,-rr);j.stroke()
   }
   if(n.hp<n.max||lock){
    let rr=r+4.3*u
    j.beginPath();j.arc(0,0,rr,-PI*.5,TAU*n.hp/n.max-PI*.5);j.strokeStyle='#fff0ce';j.lineWidth=2.1*u;j.stroke()
   }
   j.restore()
  }
  if(g.aimHit?.enemy){
   let p=g.project(g.aimHit.enemy.p),x=(1+p.x)*.5*w,y=(1-p.y)*.5*h
   j.beginPath();j.arc(x,y,24*u,0,TAU);j.strokeStyle='#ffcfad';j.lineWidth=1.5*u;j.stroke()
  }
  if(!g.wire.drawing&&((g.input.hasPointer&&!this.touch)||g.input.fire||g.input.snap)){
   let x=w*(1+g.input.x)/2,y=h*(1-g.input.y)/2
   j.strokeStyle=g.aimHit?'#c4f6f1':'#fff1d2';j.fillStyle=j.strokeStyle;j.lineWidth=1.43*u
   j.save();j.translate(x,y);let r=(g.input.fire?6:8)*u
   if(g.wire.cd>0){
    j.beginPath();j.arc(0,0,r+8*u,-PI/2,-PI/2+TAU*(1-g.wire.cd/(g.hard?1.18:.764)))
    j.strokeStyle='#ffae54';j.lineWidth=1.97*u;j.stroke()
   }
   j.beginPath();j.arc(0,0,1.9*u,0,TAU);j.fill()
   for(let i=0;i<4;i++){
    j.rotate(.5*PI)
    j.beginPath();j.moveTo(r,0);j.lineTo(r+6.11*u,0);j.stroke()
    j.beginPath();j.arc(0,0,r,.281,1.29);j.stroke()
   }
   if(g.feedback>0){
    j.rotate(.25*PI);j.strokeStyle='#ffce94';j.lineWidth=2.2*u
    for(let i=0;i<4;i++){j.rotate(.5*PI);j.beginPath();j.moveTo(6*u,0);j.lineTo(13*u,0);j.stroke()}
   }
   j.restore()
  }
  if(danger&&g.shield<=0&&!g.canStrike){
   j.save()
   let x=w*.5,y=h*.754
   j.translate(x,y);j.font='600 '+Math.max(15*u,12)+'px Barlow';j.textAlign='center'
   const msg=l(g.canStrike?'launch':'dodge').toUpperCase(),len=j.measureText(msg).width*.5
   j.fillStyle='#270508e8';j.fillRect(-len-17*u,-18*u,2*len+34*u,28*u)
   j.fillStyle='#ffb8a2';j.fillText(msg,0,1*u);j.restore()
  }
  j.restore()
 }
 update(){
  let g=this.g,l=this.text
  if(g.ended&&!g.demo&&!g.saved){
   g.saved=true
   if(g.result==='win'&&g.points>this.highscore())save(g.hard?'bestExpert':'best',g.points)
  }
  if(this.state!==this.stateId)this.draw()
  this.mark()
  if(g.realm){updateStreet(this);return}
  if(g.echo){this.updateEcho();return}
  if(g.mode==='lab'){
   let i=g.inspect
   text('tag',''+l('tag'+(g.study?.panes?.[6]?.state||0)))
   text('tris',fmt(g.bank.tris,this.lang));text('pcs',fmt(g.bank.pieces,this.lang));text('pc',Math.round(i.explodeTarget*100)+'%')
   if(i.subject===3&&el('spread')){
    el('spread').value=i.explodeTarget*1000
    if(this.lastSpin!==i.active){this.lastSpin=i.active;this.syncSpin()}
   }
   return
  }
  if(g.mode==='menu'||g.ended||g.photo){this.ui.classList.remove('engaged','drawing');return}
  text('time',time(g.elapsed))
  if(g.demo){
   const f=el('filmProg');if(f)f.style.width=clamp(g.elapsed/66.444)*100+'%'
   return
  }
  let f=g.flying,w=g.abbey,targets=g.targets
  this.ui.classList.toggle('engaged',g.elapsed>3.78||g.wire.strokes>0||g.shots>0)
  this.ui.classList.toggle('drawing',g.wire.drawing)
  let cut=g.phase==='emerge'||g.phase==='endflight'||!!g.pact
  el('ui').classList.toggle('cutscene',cut)
  show('cut',cut)
  if(cut){
   text('cut',g.pact?(g.stage>5.47&&g.stage<9.44?l('pair'):''):g.stage>1.3&&g.stage<4.64?l(f?'skin':'lift'):'')
   return
  }
  const foe=g.hunt
  text('act',l(foe?'hunt':f?'objective2':'objective1'))
  text('mission',l(g.volley?'glassStrike':foe?(g.canStrike?'judgement':foe.engaged?'wingsEnemy':'arrival'):f?(g.currentGate?'approach':g.gates.some(gate=>gate.smashed&&!gate.passed)?'flight':'flightWait'):g.locksLeft?'anchors':!g.allRecovered?'wings':'heart'))
  const status=foe?foe.seals.slice(0,2).map(n=>n.state!==0?1:0):f?g.gates.map(k=>k.smashed?1:k.passed?2:0):w.locks.slice(0,4).map(n=>n.state!==0?1:0)
  const meter=el('meter')
  if(meter.dataset.value!==status.join('')){
   meter.dataset.value=status.join('');meter.innerHTML=status.map(x=>`<i class="${x===1?'done':x===2?'spent':''}"></i>`).join('')
  }
  const health=el('hearts')
  if(health.dataset.value!==''+g.hp){
   health.dataset.value=g.hp;health.innerHTML=ico('armour')+Array.from({length:g.maxHP},(_,i)=>`<i class="${i>=g.hp?'spent':''}"></i>`).join('')
  }
  text('shards',f?l('gates')+'  '+g.cleared+' / 3':l('glass')+'  '+g.recovered+' / 80')
  text('points',fmt(g.points,this.lang))
  for(let value of ['pulse','dash']){
   let n=g[value+'CD'],p=el(value+'Fill')
   if(p){p.style.transform='scaleY('+clamp(n/(value==='dash'?1.012:g.hard?3.689:2.739))+')';p.parentElement.parentElement.classList.toggle('waiting',n>0)}
  }
  show('message',g.t<g.noticeUntil&&!g.wire.drawing&&!g.volley)
  if(g.t<g.noticeUntil){
   let message=l(g.notice)+(g.notice==='recalling'?'   +'+g.noticeArg:'')
   text('message',message)
   el('message').className='message '+(['hit','crash','shielded'].includes(g.notice)?'bad':'')
  }
  let prompt=g.wire.drawing?l('loose'):f?l('screenFlight'):l('screenHint')
  if((g.canStrike||(!f&&!g.locksLeft&&!g.allRecovered))&&!g.wire.drawing)prompt=this.touch?l('pulse'):l('space')+'  ·  '+l('pulse')
  if(g.canStrike&&!g.wire.drawing)prompt=l('choice')
  document.querySelector('.skill.pulse')?.classList.toggle('destiny',!!g.canStrike)
  show('hint',!g.paused&&(g.wire.drawing||g.canStrike||(f&&g.currentGate&&g.stage<7.545)||(!f&&g.locksLeft&&g.shots<3&&g.wire.strokes<1&&g.stage<12.5)||(!f&&!g.locksLeft&&!g.allRecovered&&w.panes.some(n=>n.state===1))))
  text('hint',prompt)
 }
 clear(){
  this.town.clear()
  this.g.wire.cancel();this.keys.clear();this.finger=null;this.joystick=null;this.drag=null;this.touchPoints.clear()
  this.g.input.snap=false;this.g.input.fire=this.g.input.tap=this.g.input.pulse=this.g.input.dash=false
  this.g.input.turn=this.g.input.lift=0;this.g.input.focus=0
  if(el('knob'))el('knob').style.transform=''
 }
 enter(mode,resume=false,tool=null){
  if(this.g.realm){this.town.unlock();if(mode!=='realm')this.g.realm.save()}
  this.clear();this.modal='';this.clean=false;this.ui.classList.remove('cutscene');this.g.saved=false
  this.g.start(mode,mode==='realm'?resume:this.hard&&mode==='game')
  if(mode==='lab')this.g.chooseModel(0)
  if(mode==='realm'){
   if(tool==='prelude'){
    if(prepareThrow(this.g.realm))this.modal='held'
   }else if(tool)lastPillar(this.g.realm,tool)
   this.town.attach()
  }
  this.draw();this.g.render()
 }
 pause(force=null){
  let g=this.g
  if(g.echo){this.clear();g.echo.running=false;return}
  if(!g.inPlay||g.ended||g.photo||this.modal==='held')return
  g.paused=force===null?!g.paused:force;this.clear()
  g.sfx.suspend(g.paused)
  if(g.realm){this.town.refresh();if(g.paused)g.realm.save()}
  this.draw()
 }
 go(action,val){
  let g=this.g,s=g.sfx
  if(action!=='sound')s.unlock()
  if(action!=='sound'&&action!=='pulse'&&action!=='dash'&&action!=='pause')s.play('tick',.66,1.14)
  switch(action){
   case 'back':if(this.modal==='held'){this.enter('menu');return}
     if(this.modal)this.modal=this.modal==='newWorld'?'futures':'';else this.pause(false);break
   case 'home':this.enter('menu');return
   case 'play':this.enter('realm',true);return
   case 'prelude':if(g.mode==='menu')this.enter('realm',false,'prelude');return
   case 'hurl':
    if(this.modal!=='held'||!g.realm?.ready)return
    this.modal='';g.realm.ready=false;this.town.fallback=true
    g.realm.camera();g.realm.primary();this.draw();g.render();return
   case 'duel':if(g.mode==='menu'||g.realm?.pillar&&g.paused)this.modal='duel';break
   case 'again':if(g.realm?.pillar&&g.paused)this.enter('realm',false,g.realm.pillar.prelude?'prelude':g.realm.pillar.tool);return
   case 'pillarlift':case 'pillarstrike':case 'pillarlisten':
    if(this.modal==='duel')this.enter('realm',false,action.slice(6))
    return
   case 'wipe':if(this.modal==='newWorld')visit(this,'wipe',this.resetSlot);return
   case 'visit':case 'fork':case 'freshSlot':case 'resetSlot':
    if(this.modal==='futures')visit(this,action,val)
    return
   case 'restart':this.enter('game');return
   case 'adoptLife':
    if(!canKeep(g.realm)||this.modal)return
    if(!g.paused)this.pause(true)
    this.cannotSave=false;this.modal='destiny';break
   case 'keepLife':settle(this,val);return
   case 'futures':this.cannotSave=false;this.modal='futures';break
   case 'saveWorld':if(g.realm)g.realm.save(true);this.pause(false);return
   case 'gore':g.gore=!!val;save('gore',g.gore);if(g.realm)g.realm.gore=g.gore;break
   case 'lab':case 'demo':case 'echo':this.enter(action);return
   case 'shear':case 'orbit':this.clear();g.echo.orbit=action==='orbit';g.echo.label='';break
   case 'timeSwitch':g.echo.toggle();return
   case 'call':g.echo.call();return
   case 'rewind':g.echo.seek(0);return
   case 'slowdown':g.echo.slow=!g.echo.slow;break
   case 'take':g.demo=false;g.mode='game';g.paused=false;g.hard=false;g.saved=true;g.sfx.suspend(false);this.clear();break
   case 'pause':this.pause();return
   case 'resume':this.pause(false);return
   case 'settings':case 'help':this.modal=action;break
   case 'lang':this.lang=g.lang=this.lang==='es'?'en':'es';save('language',this.lang);break
   case 'motion':g.reduced=!!val;save('reduced',g.reduced);break
   case 'diff':this.hard=!!val;save('expert',this.hard);break
   case 'quality':this.performance=val;save('quality',val);this.resize();break
   case 'sound':s.set(!s.active);save('audio',s.active);break
   case 'full':
    if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
    else document.documentElement.requestFullscreen?.().catch(()=>{})
    return
   case 'pulse':g.input.pulse=true;return
   case 'dash':g.input.dash=true;return
   case 'model':g.chooseModel(val);break
   case 'reset':g.chooseModel(g.inspect.subject);break
   case 'spin':
    if(g.inspect.subject===3&&g.inspect.explodeTarget>=.999)g.inspect.explodeTarget=0
    g.inspect.active=!g.inspect.active;this.syncSpin();return
   case 'exitPhoto':if(g.realm){this.town.togglePhoto();return}g.togglePhoto();this.clean=false;break
   case 'clean':this.clean=!this.clean;break
   case 'save':this.snapshot();return
  }
  this.draw()
 }
 snapshot(){
  this.g.render()
  this.canvas.toBlob(blob=>{
   if(!blob)return
   let a=document.createElement('a');a.href=URL.createObjectURL(blob)
   a.download='Vaerkh-'+Math.floor(this.g.elapsed*1000)+'.png';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),4500)
  },'image/png')
 }


 stick(e){
  let j=this.joystick,d=el('stick')?.getBoundingClientRect()
  if(!j||!d)return
  let r=d.width*.38,x=e.clientX-(d.left+d.width/2),y=e.clientY-(d.top+d.height/2)
  let m=Math.max(1,Math.hypot(x,y)/r)
  this.g.input.turn=x/r/m;this.g.input.lift=-y/r/m
  el('knob').style.transform='translate('+x/m+'px,'+y/m+'px)'
 }
 aim(e){
  let g=this.g
  g.input.x=2*e.clientX/g.w-1;g.input.y=1-2*e.clientY/g.h;g.input.hasPointer=true
  if(!this.keys.has('KeyF'))g.input.focus=0
 }
 orient(dx,dy,pan){
  let g=this.g,cam=g.photo?g.photoCamera:g.echo||g.inspect
  if(!cam)return
  if(pan&&(g.photo||g.echo)){
   const q=g.view.camera.quaternion
   cam.look.add(V(-dx,dy,0).applyQuaternion(q).multiplyScalar((cam.r||25.96*cam.zoom)/g.h*.81));return
  }
  cam.yaw-=dx*.00681;cam.pitch=clamp(cam.pitch+dy*.00587,-1.37,1.37)
  if(g.mode==='lab'&&cam.active){cam.active=false;this.syncSpin()}
 }
 zoom(k){
  let g=this.g
  if(g.photo)g.photoCamera.r=clamp(g.photoCamera.r*k,.74,77)
  else if(g.echo)g.echo.zoom=clamp(g.echo.zoom*k,.181,2.77)
  else if(g.mode==='lab')g.inspect.dist=clamp(g.inspect.dist*k,.177,3.713)
 }
 syncSpin(){
  let b=document.querySelector('[data-do=spin]')
  if(b){let x=this.g.inspect;b.innerHTML=ico(x.active?'pause':'play')+'<span>'+this.text(x.subject===3?(x.active?'pause':'playTime'):'spin')+'</span>'}
 }
 keysToAxes(){
  let g=this.g,k=a=>Number(this.keys.has(a)),i=g.input
  if(!g.canAct||g.demo||g.echo||g.realm||this.joystick)return
  i.turn=clamp(k('ArrowRight')+k('KeyD')-k('ArrowLeft')-k('KeyA'),-1,1)
  i.lift=clamp(k('ArrowUp')+k('KeyW')-k('ArrowDown')-k('KeyS'),-1,1)
  i.snap=!!k('KeyF');i.fire=!!(k('KeyF')||k('KeyJ')||this.finger!==null)
 }
 bind(){
  let c=this.canvas,g=this.g,i=g.input
  window.addEventListener('resize',()=>this.resize())
  this.ui.addEventListener('click',e=>{
   const button=e.target.closest('button[data-do]')
   if(button){
    if(['dash','pulse'].includes(button.dataset.do)&&e.detail>0)return
    this.go(button.dataset.do,Number(button.dataset.val))
   }else if(e.target.classList.contains('shade'))this.go('back')
  })
  this.ui.addEventListener('pointerdown',e=>{
   let b=e.target.closest('button[data-do]')
   if(b&&['dash','pulse'].includes(b.dataset.do)){
    this.go(b.dataset.do);e.preventDefault()
   }
   if(e.target.closest('#stick')){
    e.preventDefault();this.joystick={id:e.pointerId}
    el('stick').setPointerCapture(e.pointerId);this.stick(e)
   }
  })
  this.ui.addEventListener('pointermove',e=>{if(e.pointerId===this.joystick?.id)this.stick(e)})
  this.ui.addEventListener('input',e=>{
   let v=+e.target.value
   switch(e.target.id){
    case 'echoTime':g.echo.seekTo=v;g.echo.running=false;break
    case 'vol':this.volume=g.sfx.vol=v/100;save('volume',this.volume);g.sfx.set(v>0);save('audio',v>0);break
    case 'spread':g.inspect.explodeTarget=v/1000;if(g.inspect.subject===3)g.inspect.active=false;this.syncSpin();break
    case 'exposure':g.photoCamera.exposure=v/100;break
    case 'blur':g.photoCamera.blur=v/100;break
   }
  })
  c.addEventListener('contextmenu',e=>e.preventDefault())
  c.addEventListener('pointerdown',e=>{
   if(g.realm&&!g.photo)return
   if(this.modal||g.ended||g.paused)return
   if(e.pointerType==='touch'&&!this.touch){this.touch=true;this.draw()}
   g.sfx.unlock();c.setPointerCapture?.(e.pointerId)
   document.activeElement?.blur()
   if(g.mode==='lab'||g.photo||(g.echo&&(g.echo.orbit||e.button!==0||e.shiftKey))){
    this.touchPoints.set(e.pointerId,V(e.clientX,e.clientY,0))
    this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,pan:(!g.echo&&e.button===2)||e.shiftKey||e.button===1}
    if(this.touchPoints.size===2)this.lastZoom=Array.from(this.touchPoints.values())[0].distanceTo(Array.from(this.touchPoints.values())[1])
   }else if(g.canAct&&!g.demo){
    if(e.button===2)i.pulse=true
    else if(this.finger===null){this.finger=e.pointerId;this.aim(e);g.wire.begin(i.x,i.y);i.fire=true}
   }
   e.preventDefault()
  })
  c.addEventListener('pointermove',e=>{
   if(g.realm&&!g.photo)return
   if(this.modal||g.paused)return
   if(this.drag&&(g.photo||g.echo||g.mode==='lab')&&this.touchPoints.has(e.pointerId)){
    this.touchPoints.set(e.pointerId,V(e.clientX,e.clientY,0))
    if(this.touchPoints.size===2){
     const [a,b]=this.touchPoints.values(),dist=a.distanceTo(b)
     this.zoom(clamp(this.lastZoom/Math.max(1,dist),.8,1.25));this.lastZoom=dist
    }else if(this.drag.id===e.pointerId)this.orient(e.clientX-this.drag.x,e.clientY-this.drag.y,this.drag.pan)
    this.drag.x=e.clientX;this.drag.y=e.clientY
   }else if(!g.demo&&(this.finger===e.pointerId||e.pointerType!=='touch')){
    this.aim(e);if(this.finger===e.pointerId)g.wire.extend(i.x,i.y)
   }
  })
  const up=e=>{
   if(this.town.up(e))return
   this.touchPoints.delete(e.pointerId)
   if(e.pointerId===this.drag?.id)this.drag=null
   if(e.pointerId===this.finger){
    this.aim(e);g.wire.extend(i.x,i.y);g.wire.end(e.type==='pointercancel')
    this.finger=null;i.fire=false;this.keysToAxes()
   }
   if(e.pointerId===this.joystick?.id){
    this.joystick=null;this.keysToAxes()
    if(el('knob'))el('knob').style.transform=''
   }
  }
  window.addEventListener('pointerup',up)
  window.addEventListener('pointercancel',up)
  c.addEventListener('wheel',e=>{
   if(g.mode!=='lab'&&!g.photo&&!g.echo)return
   this.zoom(Math.exp(clamp(e.deltaY*.0011,-.38,.38)))
   e.preventDefault()
  },{passive:false})
  window.addEventListener('keydown',e=>{
   if(this.modal==='held'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&['Enter','Space'].includes(e.code)&&e.target.tagName!=='BUTTON'){
    e.preventDefault();if(!e.repeat)this.go('hurl');return
   }
   if(this.town.keyDown(e))return
   if(e.ctrlKey||e.altKey||e.metaKey)return
   if(e.code==='Escape'){
    if(e.repeat)return
    if(this.modal)this.go('back')
    else if(g.mode==='lab'||g.ended||g.echo||g.demo)this.go('home')
    else if(g.photo)this.go('exitPhoto')
    else this.pause()
    e.preventDefault();return
   }
   if(g.echo&&!e.repeat){
    if(e.code==='Space'){this.go('timeSwitch');e.preventDefault();return}
    if(e.code==='KeyR'){this.go('rewind');return}
    if(e.code==='KeyP'){this.snapshot();return}
    if(e.code==='KeyQ'){this.go('call');return}
    if(e.code==='KeyC'){this.go(g.echo.orbit?'shear':'orbit');return}
    if(e.code==='KeyM'){this.go('sound');return}
   }
   if(g.echo||e.target.tagName==='INPUT'||(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space')))return
   if(this.modal)return
   if(e.code==='KeyM'&&!e.repeat)this.go('sound')
   if(g.mode==='lab'){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight')this.go('model',(g.inspect.subject+(e.code==='ArrowLeft'?4:1))%5)
    if(e.code==='Space'&&!e.repeat){this.go('spin');e.preventDefault()}
    return
   }
   if(g.mode==='menu'||g.ended){
    if(e.code==='Enter'&&!e.repeat)this.go('play')
    if(e.code==='KeyI'&&!e.repeat)this.go('lab')
    if(e.code==='KeyR'&&!e.repeat)this.go('echo')
    return
   }
   if(g.demo){
    if(e.code==='Space'&&!e.repeat){e.preventDefault();this.pause()}
    if(e.code==='Enter'&&!e.repeat)this.go('take')
    return
   }
   if(e.code==='KeyP'&&!e.repeat){g.togglePhoto();this.clear();this.clean=false;this.draw();return}
   if(g.photo){if(e.code==='KeyH'&&!e.repeat)this.go('clean');if(e.code==='KeyS'&&!e.repeat)this.snapshot();return}
   if(g.paused){if(e.code==='Enter'&&!e.repeat)this.pause(false);return}
   if(['Space','ShiftLeft','ShiftRight','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyF','KeyJ'].includes(e.code))e.preventDefault()
   if(e.repeat)return
   this.keys.add(e.code)
   if(e.code==='Space'||e.code==='KeyQ')i.pulse=true
   if(e.code==='ShiftLeft'||e.code==='ShiftRight')i.dash=true
   if(e.code==='KeyF')i.snap=true
   this.keysToAxes()
  })
  window.addEventListener('keyup',e=>{if(this.town.keyUp(e))return;this.keys.delete(e.code);this.keysToAxes()})
  window.addEventListener('blur',()=>{this.clear();if(g.canAct&&!g.demo)this.pause(true)})
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){this.clear();if(g.inPlay&&!g.ended)this.pause(true);g.sfx.suspend(true)}
   else if(!g.paused&&!g.photo)g.sfx.suspend(false)
  })
 }
}

