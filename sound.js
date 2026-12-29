// Ambience, score and effects are original stereo Sound recordings. No oscillator or network access.
// Spoken dialogue is a separate bus. Offsets refer to local, gapless stereo stems.
// The pulse carries a voice even when its owner is hostile or across the street.
// Sound and captions must use the same test.
export const heardByWire=cue=>cue==='vow'||cue==='recognise'||cue==='residence'
export const voices={
 faint:["iria",0,2.91,1.22],
 needle:["iria",2.91,10.185,1.22],
 stitch:["iria",13.095,2.446,1.22],
 debt:["orso",0,3.817,1.22],
 tithe:["orso",3.817,8.438,1.22],
 sword:["orso",12.255,3.196,1.22],
 gone:["orso",15.451,4.732,1.22],
 yield:["orso",20.183,3.73,1.22],
 hands:["orso",23.913,4.675,1.22],
 twice:["second",0,3.172,1.28],
 stopped:["second",3.172,7.218,1.22],
 pulseLeft:["second",3.172,3.814,1.22],
 run:["second",10.39,3.734,1.22],
 residence:["second",14.124,3.802,1.22],
 vow:["second",17.926,3.764,1.22],
 recognise:["second",21.69,3.504,1.29]
}
export const cues={
 windBack:['tide',19.193,1.816,.888,1,.144],
 heartbeat:['tide',1.281,.691,.673,1,.276],
 splash:['tide',5.39,2.733,1.281,1,.443],
 wade1:['tide',9.642,.816,2.738,.883,.218],
 wade2:['tide',10.672,.791,3.396,.94,.228],
 stair1:['tide',12.912,.318,.92,.72,.125],
 stair2:['tide',13.218,.294,.863,.81,.125],
 cable:['tide',16.454,1.851,.721,.826,.178],
 springLock:['tide',19.193,1.833,1.301,.814,.426],
 latch:['tide',21.253,.922,1.092,.928,.17],
 collapse:['tide',22.301,4.693,1.259,.893,.919],
 step1:['iron',.016,.583,.291,.891,.194],
 step2:['iron',.943,.696,.284,.78,.197],
 swish:['iron',5.969,.311,.419,1.023,.166],
 chop:['iron',6.311,1.438,.627,.928,.173],
 block:['iron',10.727,1.006,.842,1.192,.12],
 plate:['iron',9.938,1.414,.873,1,.145],
 cut:['iron',2.45,.495,.634,.743,.177],
 dress:['iron',14.076,.923,.827,.947,.173],
 steal:['iron',15.17,.54,.896,1.286,.157],
 take:['iron',15.937,1.37,.822,1.125,.166],
 body:['iron',20.071,1.32,.747,.746,.127],
 craft:['iron',23.087,1.331,.918,.811,.256],
 eruption:['iron',26.922,3.586,1.218,.899,.388],
 shot:['foley',.081,.622,.37,1.22,.119],
 click:['foley',1.967,.587,.715,1.05,.08],
 clang:['foley',4.068,2.486,.524,1.2,.176],
 call:['foley',10.169,1.843,.79,1,.34],
 roar:['foley',13.041,3.519,1.15,.924,1.74],
 breath:['foley',17.571,3.317,.637,1.16,.923],
 tick:['foley',21.924,.327,.69,1.28,.074],
 spring:['foley',23.978,.629,.54,.833,.12],
 wings:['foley',25.967,2.827,1.197,1,1.48],
 wing:['foley',25.982,1.221,.971,1.02,.52],
 chime:['foley',28.929,2.49,.871,1,.832],
 quake:['siege',.018,4.981,.726,.985,.381],
 glass:['siege',5.455,2.469,.33,1.19,.291],
 chain:['siege',7.981,2.174,.466,1.093,.218],
 hurt:['siege',10.971,2.52,.829,.822,.364],
 dash:['siege',10.971,.927,.443,1.57,.246],
 bell:['siege',13.965,5.77,1.003,.924,.695],
 alert:['siege',13.976,1.135,.743,1.77,.514]
}
function bufferFromBase64(text){
 const raw=atob(text.split(',')[1]),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes.buffer
}
// The voice track is already decoded for playback. Read a short, centred
// window from it to anticipate a syllable by one animation frame. A loud
// unvoiced consonant should not open the mouth as much as a vowel.
const unit=x=>Math.min(1,Math.max(0,x))
function articulate(who,clip,secs,delta){
 const hz=clip.sampleRate,data=clip.getChannelData(0)
 const i0=Math.max(0,Math.floor((secs-.006)*hz)),end=Math.min(data.length,i0+Math.ceil(hz*.049))
 const cutoff=k=>1-Math.exp(-6.283*k/hz)
 const c0=cutoff(158),c1=cutoff(739),c2=cutoff(2640)
 let bass=0,low=0,mid=0,hi=0,square=0,round=0,open=0
 for(let i=i0;i<end;i++){
  const x=data[i]
  bass+=c0*(x-bass);low+=c1*(x-low);mid+=c2*(x-mid)
  let a=low-bass,b=mid-low,c=x-mid
  hi+=c*c;open+=b*b;round+=a*a;square+=x*x
 }
 const power=Math.sqrt(square/Math.max(1,end-i0)),sum=hi+open+round+.00001
 const fricative=unit((hi/sum-.213)*1.941)
 const voiced=unit(Math.sqrt(Math.max(0,power-.008))*1.91)
 const jaw=voiced*(.844+.23*unit(open/sum*2.7))*(1-fricative*.707)
 const shape=unit((round/sum-.213)*1.69)*voiced
 const blend=(v,to,speed)=>(v||0)+(to-(v||0))*(1-Math.exp(-delta*speed))
 who.lips=blend(who.lips,Math.min(.926,jaw),jaw>who.lips?31.6:22.3)
 who.purse=blend(who.purse,shape,31.7)
 who.utter=blend(who.utter,voiced,5.641)
}
function silence(who){if(who)who.lips=who.purse=who.utter=0}
// The score is a recorded stereo performance. The length of a pause or
// conversation is chosen by the player. Start each phrase on its world
// event instead of relying on the duration of a video or a fixed timer.
const phrases={
 cast:[1.452,2.658,.52],turn:[4.18,2.99,.99],land:[8.246,2.69,.583],
 remember:[11.075,10.736,.921],confess:[13.849,7.948,.923],
 blood:[22.012,6.52,1.15],iron:[28.991,8.473,.729]
}
export class Soundstage{
 constructor(){
  this.active=true;this.vol=.82;this.buffers={};this.bgm=[];this.times={};this.notes=[]
  this.simTime=0;this.capture=false;this.pause=false;this.error=null
 }
 async unlock(){
  if(!this.active||this.capture)return
  try{
   if(this.ctx){
    if(this.ctx.state==='suspended'&&!this.pause)await this.ctx.resume()
    return
   }
   const ac=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
   this.master=ac.createGain()
   this.bed=ac.createGain();this.bed.connect(this.master)
   this.dialogue=ac.createGain()
   this.dialogue.connect(this.master)
   const limiter=ac.createDynamicsCompressor()
   limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=7;limiter.attack.value=.004;limiter.release.value=.176
   this.master.gain.value=this.vol;this.master.connect(limiter).connect(ac.destination)
   const arr=JSON.parse(document.getElementById('sound').textContent)
   await ac.resume()
   await Promise.all(Object.entries(arr).map(async([name,src])=>{this.buffers[name]=await ac.decodeAudioData(bufferFromBase64(src))}))
   this.ready=true
   const awaiting=this.nextPhrase
   if(this.wantMusic)this.music(this.wantMusic)
   if(awaiting&&performance.now()-awaiting.at<1200)this.phrase(awaiting.name)
   if(this.pending&&performance.now()-this.pending.when<1600)this.speak(...this.pending.args)
   this.pending=null
  }catch(e){this.error=e.message;this.active=false}
 }
 set(enabled){
  this.active=enabled
  if(!enabled)this.hush()
  if(enabled)this.unlock()
  if(this.master)this.master.gain.setTargetAtTime(enabled?this.vol:0,this.ctx.currentTime,.033)
 }
 suspend(paused){
  this.pause=paused
  if(this.ctx)try{if(paused)this.ctx.suspend();else this.ctx.resume()}catch{}
 }
 play(name,vol=1,rate=1,pan=0){
  let [track,start,duration,gain,pitch,limit]=cues[name]
  if(!this.capture&&(!this.active||!this.ready||this.pause))return
  const stamp=this.capture?this.simTime:this.ctx.currentTime
  if(stamp-(this.times[name]??-100)<limit)return
  this.times[name]=stamp
  let hz=rate*pitch,amp=gain*vol
  if(this.capture){this.notes.push({stamp,name,track,start,duration,amp,hz,pan});return}
  const ac=this.ctx,src=ac.createBufferSource(),g=ac.createGain(),lr=ac.createStereoPanner()
  if(name==='windBack'){
   // The exact magnetic ratchet, unwinding. Separate storage so another
   // use of the gauntlet never modifies a buffer already being played.
   const clip=this.buffers[track],sr=clip.sampleRate
   if(!this.ratchet){
    const len=Math.round(duration*sr),at=Math.round(start*sr)
    const back=ac.createBuffer(clip.numberOfChannels,len,sr)
    for(let i=0;i<clip.numberOfChannels;i++)back.getChannelData(i).set(clip.getChannelData(i).slice(at,at+len).reverse())
    this.ratchet=back
   }
   src.buffer=this.ratchet;start=0
  }else src.buffer=this.buffers[track]
  src.playbackRate.value=hz
  let end=stamp+duration/hz,tail=Math.min(.257,duration/hz*.2)
  g.gain.setValueAtTime(0,stamp);g.gain.linearRampToValueAtTime(amp,stamp+.005)
  g.gain.setValueAtTime(amp,end-tail);g.gain.linearRampToValueAtTime(0,end)
  lr.pan.value=Math.min(.88,Math.max(-.88,pan))
  src.connect(g).connect(lr).connect(this.master)
  src.start(stamp,start,duration)
 }
 hush(){
  this.pending=null
  const p=this.line
  if(!p)return
  this.line=null
  silence(p.who)
  if(p.note){p.note.duration=Math.min(p.note.duration,Math.max(0,this.simTime-p.note.stamp));return}
  const t=this.ctx.currentTime
  p.src.onended=null
  p.amp.gain.cancelScheduledValues(t);p.amp.gain.setTargetAtTime(0,t,.014)
  p.src.stop(t+.079)
  this.bed.gain.setTargetAtTime(1,t,.143)
 }
 speak(name,who,pan=0){
  this.hush()
  if(!voices[name]||!who||who.dead||!this.active)return
  const [track,start,duration,vol]=voices[name]
  if(this.capture){
   const note={stamp:this.simTime,name,track,start,duration,amp:vol,hz:1,pan,dialogue:true}
   this.line={name,who,note};this.notes.push(note);return
  }
  if(!this.ready){
   if(this.ctx)this.pending={args:[name,who,pan],when:performance.now()}
   return
  }
  if(this.pause||!this.buffers[track])return
  const ac=this.ctx,src=ac.createBufferSource(),amp=ac.createGain(),lr=ac.createStereoPanner()
  const t=ac.currentTime
  this.bed.gain.setTargetAtTime(.377,t,.051)
  src.buffer=this.buffers[track]
  amp.gain.setValueAtTime(0,t)
  amp.gain.linearRampToValueAtTime(vol,t+.023)
  amp.gain.setValueAtTime(vol,t+duration-.056)
  amp.gain.linearRampToValueAtTime(0,t+duration)
  lr.pan.value=Math.min(.48,Math.max(-.48,pan))
  src.connect(amp).connect(lr).connect(this.dialogue)
  this.line={name,who,src,amp,lr,t,last:t-.014,start,track}
  src.onended=()=>{
   if(this.line?.src!==src)return
   this.line=null;silence(who)
   this.bed.gain.setTargetAtTime(1,ac.currentTime,.181)
  }
  src.start(t,start,duration)
 }
 expression(r){
  const u=this.line
  if(!u||this.pause||this.capture)return
  const a=u.who,close=r.panel==='talk'||r.panel==='lift'
  const byWire=heardByWire(u.name)
  if(a.dead||r.riding||r.asleep||(!close&&((!byWire&&a.angry)||r.attackTime>.11||Math.hypot(a.x-r.x,a.z-r.z)>(byWire?19.05:8.05)))){
   this.hush();r.whisperTime=0;return
  }
  if(!close){
   const x=a.x-r.x,z=a.z-r.z
   const pan=.469*(x*Math.cos(r.yaw)+z*Math.sin(r.yaw))/Math.max(.5,Math.hypot(x,z))
   u.lr.pan.setTargetAtTime(pan,this.ctx.currentTime,.056)
  }
  const now=this.ctx.currentTime
  articulate(a,this.buffers[u.track],u.start+now-u.t,Math.max(0,now-u.last))
  u.last=now
 }
 roof(covered){
  if(!this.ready||this.capture||!this.weatherFilter||this.muffled===covered)return
  this.muffled=covered
  const t=this.ctx.currentTime
  this.weatherFilter.frequency.setTargetAtTime(covered?1048:18900,t,.143)
  this.weatherGain.gain.setTargetAtTime(covered?.887:2.52,t,.162)
 }
 phrase(name){
  if(this.capture)return
  this.nextPhrase=null
  if(!this.ready){
   if(name&&this.active&&this.ctx)this.nextPhrase={name,at:performance.now()}
   return
  }
  const ac=this.ctx,t=ac.currentTime
  if(this.cue){
   const {part,level}=this.cue
   part.onended=null
   level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,.042)
   part.stop(t+.266);this.cue=null
  }
  if(!name||!this.active||this.pause||!this.buffers.salt||!this.scoreLevel)return
  const [offset,length,volume]=phrases[name],part=ac.createBufferSource(),level=ac.createGain()
  const main=this.scoreLevel.gain,base=this.scoreLevel.nominal
  main.cancelScheduledValues(t);main.setTargetAtTime(.017,t,.083)
  main.setTargetAtTime(base,t+length-.138,.463)
  part.buffer=this.buffers.salt
  part.connect(level).connect(this.bed)
  level.gain.setValueAtTime(0,t)
  level.gain.linearRampToValueAtTime(volume,t+.029)
  level.gain.setValueAtTime(volume,t+length-.274)
  level.gain.linearRampToValueAtTime(0,t+length)
  this.cue={level,part}
  part.onended=()=>{if(this.cue?.part===part)this.cue=null}
  part.start(t,offset,length)
 }
 music(kind){
  this.phrase(null)
  this.wantMusic=kind
  if(!this.ready||this.capture)return
  const ac=this.ctx,t=ac.currentTime
  for(let [a,g] of this.bgm){g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.132);a.stop(t+.91)}
  this.bgm=[]
  for(let [name,level,end,offset] of [['score',kind==='menu'?.369:kind==='ride'?.997:.831,60.09,kind==='ride'?22.53:0],['air',2.52,19.82,0]]){
   const src=ac.createBufferSource(),g=ac.createGain()
   src.buffer=this.buffers[name];src.loop=true;src.loopStart=0;src.loopEnd=end
   g.gain.value=0;g.gain.setTargetAtTime(level,t,.094)
   if(name==='air'){
    const filter=this.weatherFilter=ac.createBiquadFilter()
    filter.type='lowpass';filter.frequency.value=18900;filter.Q.value=-.1
    this.weatherGain=g;this.muffled=false
    src.connect(filter).connect(g)
   }else{
    this.scoreLevel=g;g.nominal=level;src.connect(g)
   }
   g.connect(this.bed);src.start(t,offset)
   this.bgm.push([src,g])
  }
 }
}

