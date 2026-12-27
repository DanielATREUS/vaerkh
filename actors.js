// The same skeletal points used to pose an inhabitant are the centres of hit
// capsules. Detachment takes the actual pose, including any armour still fitted.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {joint} from './keeper.js'
import {shaft} from './beast.js'
const sides=[-1,1]
const bare=[0,0,0,0],full=[0,0,0,-1]
const miss=(a,id)=>(a.removed&(1<<id))!==0
function craft(a){
  switch(a.role){
   case 'medic':return 0
   case 'miner':return 5
   case 'guard':case 'tax':return a.id%2===0?3:4
   case 'mason':return a.id%2?1:2
   case 'smith':return 2
   case 'chief':return 6
   case 'runner':return 1
   case 'trader':return a.id===2?4:2
   case 'priest':case 'oracle':return 7
   case 'captain':return 6
   default:return a.id%5===3?3:-1
  }
}
const add=(a,x,y,z)=>a.clone().add(V(x,y,z))
export function birth(a){
 const close=a.slot??-1,guard=a.faction===1,syndic=a.faction===2
 const tier=a.rank||0
 const life=guard?111+tier*17:syndic?90+tier*17:76+tier*9
 const armour=guard?[42,77,32,32,38,38]:syndic?[0,tier?51:0,26,0,29,0]:[0,0,0,0,0,0]
 if(a.role==='medic')armour[3]=16
 return Object.assign({
  id:close,home:[a.x,a.z],y:0,vy:0,scale:a.size||.442+((close+1)*5731%7)*.0063+(guard?.025:0),
  yaw:0,stride:close*2.7,speed:0,look:0,tilt:0,kneel:0,attack:0,daze:0,guard:0,flinch:0,
  max:life,hp:life,tissue:[29,100,34,34,43,43],plate:armour,source:armour.map(x=>x?close:-1),
  removed:0,dead:false,fallAge:0,drip:0,drain:0,weapon:guard?2:syndic||a.role==='smith'?1:0,
  cape:tier||a.role==='medic'||a.role==='priest',style:guard?1:close%4,hood:!guard&&close%3!==1,
  angry:false,friend:false,seen:false,trust:0,talked:0,story:0,wet:0,stagger:0,flinchId:-1,
  pace:0,focus:null,heading:null,goal:null,wait:2.52,route:[],repeat:0,swing:null,stun:0,
  hit:[],joints:[],hidden:false
 },a)
}
// A loaded frame contains the wind-up, contact and recovery of each attack.
export function swingPhase(s){
 if(!s)return {draw:0,swing:0,rest:0,accent:0}
 const u=s.age/s.length,at=s.at/s.length
 const draw=ease(0,at*.73,u)*(1-ease(at*.73,at+.054,u))
 const swing=ease(at*.674,at+.112,u)*(1-ease(at+.116,1,u))
 const rest=ease(at+.065,at+.29,u)*(1-ease(at+.26,1,u))
 return {draw,swing,rest,accent:Math.sin(PI*clamp((u-at+.161)/.342))}
}
export function actorPose(a,t){
 const s=a.scale,step=a.stride,pace=a.speed||0,crouch=a.kneel||0
 const damaged=!!(a.removed&48),gone=a.dead?smooth(a.fallAge/.704):0
 const base=V(a.x,a.y,a.z),q=rot(.0,a.yaw,0)
 const lay=gone*1.496
 const falling=rot(-lay,0,(a.id%2===0?.391:-.37)*gone)
 const at=v=>{
  v=vec(v)
  v.y-=1.881
  v.applyQuaternion(falling)
  v.y+=mix(1.881,.346,gone)
  v.z+=gone*.17
  return place(base,q,v.multiplyScalar(s))
 }
 let k=Math.min(1,crouch+(damaged?.833:0)),daze=a.stun>0?Math.min(1,a.stun*7):0
 let hurt=a.flinch>0?Math.sin(Math.min(1,a.flinch/.311)*PI):0
 let fall=a.dead?0:1,breath=.023*Math.sin(t*2.716+step*.024)*fall
 let {draw,swing,rest}=swingPhase(a.swing)
 let shift=pace*Math.sin(step)
 const guarding=(a.guard||0)*fall
 const hip=V(.07*shift,1.888-.116*Math.abs(shift)-k*.941-.076*draw,.019-.243*k)
 const torsoQ=rot(.064+.381*k+.23*daze-.32*hurt+.196*swing-.089*draw+.199*pace,(a.look||0)*.29+.137*shift-.414*draw+.63*swing+.27*rest,.06*Math.sin(t*.784+a.id)*fall-hurt*.31-daze*.247+.273*draw)
 let torso=hip.clone().add(V(0,.897+breath,.034).applyQuaternion(torsoQ))
 const off=u=>place(torso,torsoQ,u)
 let head=off([0,.813,.035])
 const headQ=rot(.077+.47*daze+.227*k-.113*hurt+.026*(a.lips||0)+(a.tilt||0)+.034*Math.cos(t*1.324+a.id)*fall,clamp(a.look||0,-.967,.967)+.043*Math.sin(t*.961+a.id)*fall,-.068-.241*daze+.056*draw)
 let hit=a.hit;hit.length=0
 const mark=(id,from,to,w)=>{
  a.joints[id]=at(from)
  if(!miss(a,id))hit.push({id,p:at(from),q:at(to),r:w*s})
 }
 mark(0,head.clone().add(V(0,-.098,0)),head.clone().add(V(0,.141,0)),a.plate[0]?.309:.252)
 mark(1,hip.clone().add(V(0,.023,0)),off([0,.134,0]),a.plate[1]?.469:.413)
 const limbs=[]
 for(let j=0;j<2;j++){
  const sign=j*2-1,id=j+2,leg=j+4,sword=j===0&&a.weapon>0&&!miss(a,id)
  const root=hip.clone().add(V(sign*.198,-.013,0))
  const sway=-sign*Math.sin(step)
  let foot=V(sign*(.303+.119*k+.064*pace)+.064*shift,.147+Math.max(0,Math.cos(step)*sign)*pace*.249,.011-sign*.155+.544*pace*sway-.17*draw)
  if(k>.001)foot.lerp(V(sign*.412,.151,sign>0?-.931:.594),k)
  if(gone>.001)foot.lerp(V(sign*(.42+.043*(a.id%5)),.142,-.211+sign*.118),gone)
  let knee=joint(root,foot,[sign*(.16+.336*k),-.189*k,.997],.903)
  if(k>0&&sign>0)knee.lerp(V(.414,.187,-.366),k)
  mark(leg,root,knee,.211)
  if(!miss(a,leg))hit.push({id:leg,p:at(knee),q:at(foot),r:s*.181})
  let shoulder=off([sign*(a.plate[1]?.617:.477),.149,.013])
  let grip=off([sign*(.653+.119*pace),-.871+.154*pace,.197-.53*sway*pace])
  if(sword)grip.lerp(off([-.681,-.624,.521]),.857)
  if(a.threat&&!a.dead)grip.lerp(off([sign*.548,.079,.812]),sword?.813:.956)
  if(k>0&&a.role==='medic')grip.lerp(off([sign<0?.153:.49,sign<0?-.591:-.929,sign<0?.414:.799]),k)
  if(guarding)grip.lerp(off([sign*.281,.39,.741]),guarding)
  if(a.swing){
   const lead=(miss(a,2)?1:0)===j
   grip.lerp(off(lead?[-.859,.975,.296]:[.587,.016,.639]),draw)
   grip.lerp(off(lead?[-.141,.163,1.332]:[.68,-.497,-.115]),swing)
   grip.lerp(off(lead?[.356,-.379,.88]:[.573,-.495,.216]),rest)
  }
  if(gone)grip.lerp(V(sign*(.938+.133*(a.id%4)),1.623+sign*.572,-.213),gone)
  const elbow=joint(shoulder,grip,[sign*.601,-1,-.632],.586)
  const blade=rot(.643+.212*Math.sin(t*1.076)+(!a.threat?1.088:0)-1.672*draw+.424*swing-.792*guarding,.141+.641*swing+sign*.13,.383+.471*draw-1.833*swing-1.449*rest-.746*guarding)
  mark(id,shoulder,elbow,a.plate[id]?.272:.178)
  if(!miss(a,id))hit.push({id,p:at(elbow),q:at(grip),r:s*.174})
  limbs.push({id,leg,sign,root,foot,knee,shoulder,elbow,grip,blade,sword})
 }
 return {s,at,frame:q.clone().multiply(falling),torsoQ,headQ,head,hip,torso,off,limbs,t}
}
export function drawBody(bank,a,t,lod=false,getPart=-1){
 const pose=actorPose(a,t)
 const {s,at,frame,torsoQ,headQ,head,hip,torso,off,limbs}=pose
 const red=a.faction===1
 const health=a.flinch*.99
 const fx=(id=-1)=>[id===a.flinchId?health:0,0,a.stun>0?.089:0,a.plate[id]>0&&red?-1:0]
 const paint=(name,p,angle,scale=1,id=1,force=null)=>bank.draw(name,at(p),frame.clone().multiply(angle||Q()),typeof scale==='number'?s*scale:vec(scale).multiplyScalar(s),force||fx(id))
 const rod=(key,x,y,w,id=1)=>shaft(bank,key,at(x),at(y),w*s,fx(id))
 const layer=(name,head,p,q,scale,id)=>paint(lod?head:name,p,q,scale,id)
 const style=a.style
 const armour=a.plate[1]>0
 if(getPart<0||getPart===1){
  layer('waist','distantWaist',hip,rot(.073,.073*Math.sin(a.stride)*a.speed),armour?.987:.853)
  if(armour)layer('torso','distantChest',torso,torsoQ,.961)
  else if(a.faction===1||a.exposed)layer('busk','distantChest',torso,torsoQ,1)
  else layer('coat'+style,'tabard'+style,torso,torsoQ,1)
  if(!lod&&!armour&&a.hood&&!a.exposed&&a.faction!==1)paint('pin'+style,torso,torsoQ,1,1)
  if(a.cape)paint('coatTail'+style,torso,torsoQ.clone().multiply(rot(.067+.122*a.speed+.044*Math.cos(t*2.8+a.id),0,-.048*Math.sin(t*1.991))),[1,1-.259*a.kneel,1],-1,bare)
 }
 if(!miss(a,0)&&(getPart<0||getPart===0)){
  if(!lod)rod('nerve',off([0,.301,.017]),head,.78,0)
  if(a.plate[0])layer('helm','distantHelm',head,headQ,lod?1:.821,0)
  else if(!lod){
   const eye=(t+a.id*2.844+.42)%(3.793+.311*((a.id+7)%3))
   const blink=a.dead||a.stun>.074?1:ease(.461,.546,eye)*(1-ease(.552,.666,eye))
   const face=fx(0);face[3]=10+blink;face[1]=a.lips||0;face[2]=a.copy??a.id
   paint('mask'+style,head,headQ,[.198+.004*(((a.copy??a.id)+1)%3),.196+.005*(((a.copy??a.id)+2)%3),.201],0,face)
   paint(a.hood?'hood'+style:'coils',head,headQ,.204,0)
   let kind=craft(a.copy==null?a:{role:a.role,id:a.copy})
   if(kind>=0)paint('craft'+kind,head,headQ,.202,0)
  }else{
   paint('distantHead',head,headQ,1,0)
   if(a.hood)paint('snood'+style,head,headQ,.204,0)
  }
 }else if(getPart<0)rod('broken',off([0,.372,.014]),off([0,.89,.053]),.987,0)
 for(const x of limbs){
  const {id,leg,sign,root,foot,knee,shoulder,elbow,grip,blade,sword}=x
  if(getPart<0||getPart===leg){
   if(miss(a,leg))rod('broken',root,root.clone().add(V(.133*sign,-.553,0)),1.139,leg)
   else{
    rod(lod?'distantBone':'thigh',root,knee,a.plate[leg]?1.191:1.034,leg)
    rod(a.plate[leg]?(lod?'distantPlate':'greave'):(lod?'distantBone':'tendon'),knee,foot,a.plate[leg]?1.143:1,leg)
    layer('boot','distantBoot',foot.clone().add(V(0,-.129,0)),rot(0,.137*sign,0),a.plate[leg]?1.066:.961,leg)
   }
  }
  if(getPart<0||getPart===id){
   if(miss(a,id))rod('broken',off([sign*.401,.117,0]),off([sign*.916,.072,.064]),1.151,id)
   else{
    const armored=a.plate[id]>0
    rod(lod?'distantBone':'tendon',off([sign*.311,.162,.012]),shoulder,.843,id)
    rod(lod?'distantBone':'tendon',shoulder,elbow,.994,id)
    if(armored){
     rod(lod?'distantPlate':'arm',elbow,grip,1,id)
     layer('shoulder','distantShoulder',shoulder,torsoQ.clone().multiply(rot(.092,0,-sign*.437)),.951,id)
    }else{
     rod(lod?'distantBone':'tendon',elbow,grip,.877,id)
     if(!lod)paint(sign>0?'handL':'fist',grip,aim(elbow,grip),.973,id)
    }
    if(sword)layer(a.weapon===2?'falx':'sabre','distantSword',grip,blade,1,id)
   }
  }
 }
}
export function drawArms(r){
 if(r.riding||r.third&&!r.closeThird||r.photo||r.asleep||r.panel==='talk'||r.panel==='trade'||r.panel==='lift')return
 const {g}=r,b=g.bank,c=g.view.camera,player=r.self
 const t=r.time,u=r.hand||0,run=Math.min(1.2,r.walk)
 const sway=.013*Math.sin(r.stride)*run
 const {draw,swing,rest,accent}=swingPhase(r.swing)
 const heavy=r.swing?.heavy?1:0,guard=r.defend||0
 const f=r.gadget||0
 const held=r.active==='cut'||r.active==='build'||r.active==='lift'
 const h=held?.723:0
 const roll=rot(0,0,sway*.48)
 const inv=v=>place(c.position,c.quaternion,v)
 const emit=(key,p,q,s,fx)=>b.draw(key,inv(p),c.quaternion.clone().multiply(q),s,fx)
 const frame=clamp(g.asp/.86,.669,1)
 for(let sign of sides){
  const strong=sign>0,id=strong?2:3,arm=player.plate[id]>0
  let pulse=.0033*Math.sin(t*1.992+sign)+.009*Math.cos(r.stride*2)*run
  let root=V(sign*.34*frame,-.511,-.061)
  let grip=V(sign*(strong?.315:.264)*frame+sway,(strong?-.244:-.253)+pulse,-.483-run*.016*sign*Math.cos(r.stride))
  if(strong&&r.weapon===0)grip.y-=.03
  if(!r.attackTime&&(!strong||!r.weapon)&&!held)grip.y-=.04
  if(strong&&r.holdStrike)grip.y+=.043*clamp(r.charge*3)
  if(strong&&held)grip.y-=.238
  if(!strong&&held){
   const portrait=1-ease(.57,1.127,g.asp)
   grip.lerp(V(-.309*frame,-.229,-.498),h)
   grip.y-=.083+.164*portrait
   grip.x+=.051*portrait
  }
  grip.lerp(V(sign*.149*frame,-.096,-.413),guard)
  if(strong){
   grip.lerp(V(.416*frame,-.076+.124*heavy,-.349),draw)
   grip.lerp(V(.039,-.085,-.761),swing)
   grip.lerp(V(-.092,-.286,-.451),rest)
   root.lerp(V(.241,-.338,-.056),swing)
  }else{
   grip.lerp(V(-.167,-.184,-.561),draw)
   grip.lerp(V(-.31,-.317,-.357),swing)
  }
  grip.y-=(r.delight||0)*.159+.079*run*run*run
  root.x+=sway*.58
  const p=inv(root),z=inv(grip),fx=arm&&player.source[id]>=0&&r.actors[player.source[id]]?.faction===1?full:bare
  shaft(b,arm?'arm':'tendon',p,z,arm?.446:.439,fx)
  if(!arm){
   let q=aim(root,grip).multiply(rot(.147,0,.389*sign))
   // Roll the knuckles into view while keeping the grip across the palm.
   if(strong&&r.weapon&&!held)q.slerp(rot(-.049,.229+PI,-1.647+.84*swing+.51*guard),.779)
   emit(strong?'fist':'handL',grip,q,.469,bare)
  }
  if(!strong&&held){
   const m=r.active==='cut'?0:r.active==='lift'?1:2
   const hinge=rot(-.342+.063*Math.cos(t*1.7),.346,-.146+.071*Math.sin(t*1.03))
   const centre=place(grip,hinge,[.007,.224,.031])
   const tilt=m===0?.033*Math.sin(t*2.7):m===1?-t*1.92:t*.951
   emit('grip',grip,hinge,.374,bare)
   emit('instrument'+m,centre,hinge.clone().multiply(rot(.14,0,tilt)),.361,bare)
   g.fx.glow(inv(centre),.115,m===0?[.127,.752,.789]:[1,.41,.091],.392)
  }
  if(strong&&r.weapon>0&&!held){
   let q=rot(-.923+.077*Math.sin(t*.921)+1.152*draw+1.013*guard-.263*swing,-.039+.347*swing+.411*guard,-.142+.031*Math.cos(t*.813)-.492*draw+1.239*swing+1.614*rest+1.176*guard)
   const wet=r.gore?clamp((r.markedBlade?.[r.weapon]||0)/11):0
   emit(r.weapon===2?'falx':'sabre',grip,q,r.weapon===2?.476:.513,wet?[0,0,0,13+wet]:fx)
   if(r.swing&&accent>.42&&!g.reduced){
    let tip=inv(place(grip,q,V(0,r.weapon===2?.886:.621,0)))
    if(r.prevTip)g.fx.trace(r.prevTip,tip,[.798,.744,.586],.023,.082,.611)
    r.prevTip=tip
   }else r.prevTip=null
  }
 }
}

