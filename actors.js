// The same skeletal points used to pose an inhabitant are the centres of hit
// capsules. Detachment takes the actual pose, including any armour still fitted.
import {T,V,P,PI,TAU,Y,Z,Q,M,place,vec,quat,rot,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {instrument,expression,ocularBeat} from './optics.js'
import {fallenPose} from './ragdoll.js'
import {hiltBasis,knuckles} from './armour.js'
import {joint} from './keeper.js'
import {motion,sole,cutArm,firstPerson,wrist} from './fencing.js'
import {shaft} from './beast.js'
const sides=[-1,1]
const likeness=[0,1,3,2,1,3,0,3,2,1,3,2,3,0,1,2,1,0,2,3,0,1,2,3,1,0,2,0,3,2,1,1,2,3,0,1,0,2,3,1]
const plateCapacity=[42,77,32,32,38,38]
const bare=[0,0,0,0]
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
// The root remains at the actor's navigation point. Pelvis, stance and upper
// body shift around it, so a lunge does not move an actor through a wall.
export function actorPose(a,t){
 if(a.dead&&a.fall)return fallenPose(a,t)
 const s=a.scale,step=a.stride,pace=a.speed||0,crouch=a.kneel||0
 const damaged=!!(a.removed&48),gone=a.dead?smooth(a.fallAge/.704):0
 const base=V(a.x,a.y,a.z),q=rot(.0,a.yaw,0)
 const pull=a.iron?.drag||0
 const lay=gone*1.496
 const falling=rot(-lay+(a.iron?.lean||0),0,(a.id%2===0?.391:-.37)*gone+(a.iron?.roll||0))
 const at=v=>{
  v=vec(v)
  v.y-=1.881
  v.applyQuaternion(falling)
  v.y+=mix(1.881,.346,gone)
  v.z+=gone*.17
  return place(base,q,v.multiplyScalar(s))
 }
 let k=Math.min(1,crouch+(damaged?.833:0)),daze=a.stun>0?Math.min(1,a.stun*7):0
 const hit=a.hit;hit.length=0
 const live=a.dead?0:1,guarding=(a.guard||0)*live,awake=(a.alertness??(a.threat?1:0))*live
 const h=a.flinch>0?clamp(a.flinch/.311):0
 const hurt=(.81*Math.sin(PI*(1-h)**.63)+.25*h)*(a.impactSize||1)*live
 const side=a.shockX||0,dy=a.shockY||0
 const brace=live*clamp(((a.duckUntil||0)-t)*4.123)
 // Their own circulation has changed. A hand seeks the new pulse before
 // they can raise their eyes. A guard lowers the blade instead of crossing it.
 const since=a.recovery?t-a.recovery.at:99,pain=a.recovery?.pain
 const feel=a.recovery&&!a.swing&&!a.iron?live*(1-brace)*ease(.049,.361,since)*(1-ease(pain?2.871:1.923,pain?3.77:3.048,since)):0
 const bow=feel*(1-ease(.834,1.771,since))
 const checkHand=miss(a,3)?-1:1
 const armWound=(a.removed&4?1:0)-(a.removed&8?1:0),flank=a.flinchId>1?(a.flinchId%2===0?-1:1):0
 const parried=(a.reject||0)>0?Math.sin(PI*clamp(a.reject/.63)**.65)*live:0
 const action=motion(a.swing,a.load||0)
 if(a.load&&!a.swing&&a.weapon===0)action.move='hook'
 const {wind:draw,hit:swing,finish:rest,reach,turn,move,lead}=action
 const attackSide=lead===1?-1:1
 const back=move==='return',high=move==='hew'||move==='hook',point=move==='point'||move==='wrench'
 const drive=turn*attackSide
 let shift=pace*Math.sin(step),bend=clamp(awake*.099+guarding*.113)
 const breath=(.023*Math.sin(t*(awake?4.12:2.616)+a.id*2.7)+.007*Math.sin(t*5.032+a.id))*(1+daze*.384)*live
 const hip=V(.07*shift+.059*draw*drive-reach*.096*attackSide+hurt*side*.051,
  1.888-.116*Math.abs(shift)-k*.941-.092*draw-.103*reach-bend-.149*hurt-.024*parried,
  .019-.243*k-.144*draw+.359*reach-.116*hurt-.08*parried)
 if(pull)hip.z-=pull*.074
 const level=clamp(a.swing?.aimY??0,-1.2,.6)
 const thrust=point?.355:high?.32:.27
 const roll=drive*(.124*draw-.079*swing-.147*rest)
 const lean=reach*(thrust-level*.341)+rest*(high?.207:.071)
 const yaw=(a.look||0)*.213+.121*shift-((high?.21:.627)*draw)*drive+(.525*swing+(point?.31:.571)*rest)*attackSide
 const torsoQ=rot(.064+bow*(pain?.106:.046)+.394*k+.318*daze-.32*hurt+.123*dy*hurt+lean-(high?.249:.092)*draw+.137*pace+.092*awake-.179*parried+.077*guarding,
  yaw+flank*.372*hurt+armWound*.101-.147*parried+(back?.148*swing:0),
  .031*Math.sin(t*.784+a.id)*live-hurt*(flank*.217+side*.242)-daze*.219+roll+.073*armWound+.14*parried)
 let torso=hip.clone().add(V(0,.897+breath,.034).applyQuaternion(torsoQ))
 const off=u=>place(torso,torsoQ,u)
 let head=off([0,.813,.035])
 const voiced=(a.utter||0)*live
 const headQ=rot(.071+bow*(pain?.071:.354)+.379*brace+.404*daze+.068*voiced*Math.sin(t*7.36+a.id*2.32)+.236*k-(a.flinchId===0?.498:.237)*hurt+.028*(a.lips||0)+(a.tilt||0)+.032*Math.cos(t*1.324+a.id)*live+.11*awake+.233*lean-.22*parried,
  clamp(a.look||0,-.967,.967)*(1-bow)+.136*bow*checkHand+.045*Math.sin(t*.961+a.id)*live+.079*Math.cos(t*2.743+a.id)*voiced+yaw*.183+hurt*(flank*.238+side*.381),-.057-.212*daze+.037*draw+.043*Math.sin(t*4.77+a.id)*voiced+roll*.41-.236*hurt*side)
 const mark=(id,from,to,w)=>{
  a.joints[id]=at(from)
  if(!miss(a,id))hit.push({id,p:at(from),q:at(to),r:w*s})
 }
 mark(0,head.clone().add(V(0,-.098,0)),head.clone().add(V(0,.141,0)),a.plate[0]?.309:.252)
 mark(1,hip.clone().add(V(0,.023,0)),off([0,.134,0]),a.plate[1]?.469:.413)
 const limbs=[]
 for(let j=0;j<2;j++){
  const sign=j*2-1,id=j+2,leg=j+4,sword=j===0&&a.weapon>0&&!miss(a,id)
  const root=hip.clone().add(V(sign*.198,-.013,sign*(.094*yaw+.032*shift)))
  const sway=-sign*Math.sin(step)
  let foot=sole(a,j,V(sign*(.303+.119*k+.064*pace)+.064*shift,.147+Math.max(0,Math.cos(step)*sign)*pace*.249,.011-sign*.155+.544*pace*sway-.17*draw))
  const leadFoot=sign===lead||lead===1&&sign===-1
  const lift=leadFoot?Math.sin(PI*reach):0
  if(k<.55&&!a.dead){
   foot.z+=leadFoot?.553*reach:.223*reach-.169*draw
   foot.y+=.159*lift
   foot.x+=.094*sign*reach
  }
  if(k>.001)foot.lerp(V(sign*.412,.151,sign>0?-.931:.594),k)
  if(pull)foot.lerp(V(sign*(.34+.121*Math.sin(t*7.41+j)),.348+sign*.137*Math.sin(t*5.774),-.527+sign*.273*Math.cos(t*6.919)),pull)
  if(gone>.001)foot.lerp(V(sign*(.42+.043*(a.id%5)),.142,-.211+sign*.118),gone)
  let knee=joint(root,foot,[sign*(.16+.336*k)+.123*yaw,-.189*k,.997],.903)
  if(k>0&&sign>0)knee.lerp(V(.414,.187,-.366),k)
  mark(leg,root,knee,.211)
  if(!miss(a,leg))hit.push({id:leg,p:at(knee),q:at(foot),r:s*.181})
  let shoulder=off([sign*(a.plate[1]?.592:.47),.143+.26*breath,.014])
  const leads=id===(miss(a,2)?3:miss(a,3)?2:lead===1?3:2)
  if(leads){shoulder.y+=.09*draw;shoulder.z+=.124*reach}
  if(a.flinchId===id){shoulder.z-=.125*hurt;shoulder.y-=.107*hurt}
  let ready=off([sign*(.651+.078*pace),-.871+.163*pace,.197-.461*sway*pace])
  if(sword)ready.lerp(off([-.743,-.669,.422]),.823)
  if(awake)ready.lerp(off(sword?[-.803,-.369,.799]:[sign*.533,.067,.671]),awake)
  if(k>0&&a.role==='medic')ready.lerp(off([sign<0?.153:.49,sign<0?-.591:-.929,sign<0?.414:.799]),k)
  if(guarding)ready.lerp(off(sword?[-.407,-.087,.856]:[sign*.353,.331,.673]),guarding)
  if(a.flinchId===id){ready.x+=sign*.279*hurt;ready.z-=hurt*.317}
  if(brace&&!sword)ready.lerp(off([sign*.346,1.097,.362+sign*.056]),brace)
  if(daze)ready.lerp(off([sign*.723,-.941,.16]),daze*.906)
  const checking=sign===checkHand&&!sword?feel:0
  if(checking)ready.lerp(off([sign*.138, .084+.028*Math.sin((since+.161)*7.99),a.plate[1]?.563:.416]),checking)
  else if(feel)ready.lerp(off([sign*.677,-.924,.193]),feel*.961)
  if(pull)ready.lerp(off([sign*(1.027+.167*Math.sin(t*6.9+j)),-.62+.244*Math.cos(t*6.371+sign),.531+sign*.254]),pull)
  if(parried)ready.lerp(off([sign*1.211,.401,.214]),parried)
  if(gone)ready.lerp(V(sign*(.938+.133*(a.id%4)),1.623+sign*.572,-.213),gone)
  const {grip,blade}=cutArm(a,j,shoulder,ready,hip,action,t,guarding)
  if(parried&&sword)blade.slerp(rot(.863,-.72,.657),parried)
  const pole=V(sign*(.653+.681*draw),-1+.551*draw,-.611-.199*guarding)
  const elbow=joint(shoulder,grip,pole,sword?.626:.651)
  mark(id,shoulder,elbow,a.plate[id]?.272:.178)
  if(!miss(a,id))hit.push({id,p:at(elbow),q:at(grip),r:s*.174})
  const heel=(a.soles?.roll[j]||0)*(1-k)*live
  const bootQ=rot(heel+.093*lift+.84*k*(sign>0?1:0),.143*sign+.121*yaw,0)
  limbs.push({id,leg,sign,root,foot,knee,shoulder,elbow,grip,blade,sword,bootQ,checking})
 }
 return {s,at,frame:q.clone().multiply(falling),torsoQ,headQ,head,hip,torso,off,limbs,t,action}
}


export function drawBody(bank,a,t,lod=false,getPart=-1,context=null){
 const pose=actorPose(a,t)
 const {s,at,frame,torsoQ,headQ,head,hip,torso,off,limbs}=pose
 const attitude=context?.talking?expression(a,headQ,context):null
 const red=a.faction===1
 const health=a.flinch*.169
 const fx=(id=-1)=>[id===a.flinchId?health:0,a.plate[id]>0?-.2-clamp(1-a.plate[id]/plateCapacity[id]):0,a.stun>0?.028:0,a.plate[id]>0&&red?-1:0]
 const paint=(name,p,angle,scale=1,id=1,force=null)=>bank.draw(name,at(p),frame.clone().multiply(angle||Q()),typeof scale==='number'?s*scale:vec(scale).multiplyScalar(s),force||fx(id))
 const rod=(key,x,y,w,id=1)=>shaft(bank,key,at(x),at(y),w*s,fx(id))
 const layer=(name,head,p,q,scale,id)=>paint(lod?head:name,p,q,scale,id)
 const style=a.style
 const armour=a.plate[1]>0
 const fine=!lod&&(!bank.viewFrom||bank.viewFrom.distanceToSquared(at(torso))<(bank.low?8.21:27.32))
 if(getPart<0||getPart===1){
  layer('waist','distantWaist',hip,pose.waistQ||rot(.073,.073*Math.sin(a.stride)*a.speed),armour?.987:.853)
  if(armour){
   layer('torso','distantChest',torso,torsoQ,.961)
   if(fine)paint('cuirass',torso,torsoQ,.961)
  }
  else if(a.faction===1||a.exposed)layer('busk','distantChest',torso,torsoQ,1)
  else layer('coat'+style,'tabard'+style,torso,torsoQ,1)
  if(!lod&&!armour&&a.hood&&!a.exposed&&a.faction!==1)paint('pin'+style,torso,torsoQ,1,1)
  if(a.cape&&(!a.dead||a.fallAge<.439))paint('coatTail'+style,torso,torsoQ.clone().multiply(rot(.067+.122*a.speed+.044*Math.cos(t*2.8+a.id),0,-.048*Math.sin(t*1.991))),[1,(1-.259*a.kneel)*(a.dead?1-ease(.196,.446,a.fallAge):1),1],-1,bare)
 }
 if(!miss(a,0)&&(getPart<0||getPart===0)){
  if(!lod){
   // Anchor the bundle at the nape, behind the jaw's full speaking arc.
   const neck=a.plate[0]?head:place(head,headQ,[0,-.061,-.053])
   rod('nerve',off([0,.301,-.016]),neck,a.plate[0]?.78:.639,0)
  }
  if(a.plate[0]){
   layer('helm','distantHelm',head,headQ,lod?1:.982*.821,0)
   if(fine)paint([1,22,35].includes(a.source[0])?'visor1':'visor0',head,headQ,.982*.821,0)
  }
  else if(!lod){
   const eye=(t+a.id*2.844+.42)%(3.793+.311*((a.id+7)%3))
   const blink=a.dead||a.stun>.074?1:ease(.461,.546,eye)*(1-ease(.552,.666,eye))
   const identity=a.copy??a.id,skin=likeness[identity]??style
   const face=fx(0)
   const kind=craft(a.copy==null?a:{role:a.role,id:a.copy})
   const lens=kind===0&&context&&fine
   const beat=lens?ocularBeat(a,t,context.house,context.echo,context.reduced):0
   const phase=t+identity*4.342
   const gaze=Math.floor(phase*.613)
   const glance=a.dead?0:.147*mix(Math.sin((gaze-1)*3.929),Math.sin(gaze*3.929),ease(.001,.043,phase*.613-gaze))+.052*Math.sin(t*2.634)+.087*(a.look||0)
   face[0]=(a.angry?-2:a.injured||a.drip>0||a.stun>0?-1:0)-.46*clamp(a.purse||0)
   face[3]=10+Math.max(blink,attitude?.blink||0);face[1]=a.dead?0:a.lips||0;face[2]=Math.max(0,identity)+.5+clamp(attitude?attitude.glance+.281*glance:glance,-.37,.37)
   // Forty identities occupy the low six whole bits, gaze the fraction.
   // Send shutter power alongside them without another instance attribute.
   face[2]+=64*Math.round(beat*63)
   paint('mask'+skin,head,headQ,[.181+.004*((identity+1)%3),.184+.003*((identity+2)%3),.187],0,face)
   paint(a.hood?'hood'+style:'coils',head,headQ,.19,0)
   if(kind>=0)paint('craft'+kind,head,headQ,.188,0)
   if(lens)instrument(paint,head,headQ,context.house,beat)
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
    layer('boot','distantBoot',place(foot,x.bootQ,[0,-.129,0]),x.bootQ,a.plate[leg]?1.066:.961,leg)
   }
  }
  if(getPart<0||getPart===id){
   if(miss(a,id))rod('broken',off([sign*.401,.117,0]),off([sign*.916,.072,.064]),1.151,id)
   else{
    const armored=a.plate[id]>0
    rod(lod?'distantBone':'tendon',off([sign*.311,.162,.012]),shoulder,.843,id)
    rod(lod?'distantBone':'tendon',shoulder,elbow,.994,id)
    const close=!lod&&(!bank.viewFrom||bank.viewFrom.distanceToSquared(at(grip))<21)
    if(close&&sword){
     const axis=Y.clone().applyQuaternion(blade),palm=hiltBasis(axis,elbow,grip)
     const wristEnd=place(grip,palm,[.017,-.057,.132])
     rod(armored?'plateSleeve':'leftSleeve',elbow,wristEnd,.979,id)
     paint('swordHand',grip,palm,.994,id)
    }
    if(armored){
     if(!close)rod(lod?'distantPlate':'arm',elbow,grip,1,id)
     const pauldron=torsoQ.clone().multiply(rot(.092+.26*(elbow.z-shoulder.z),0,-sign*(.353+.181*clamp(elbow.y-shoulder.y+.377))))
     layer('shoulder','distantShoulder',shoulder,pauldron,.851,id)
     if(fine)paint('rerebrace',shoulder,pauldron,.851,id)
    }else if(!close){
     rod(lod?'distantBone':'tendon',elbow,grip,.877,id)
     if(!lod)paint(sign>0?'handL':'fist',grip,aim(elbow,grip),.973,id)
    }
    if(close&&!sword){
     const dir=grip.clone().sub(elbow)
     const axis=aim(elbow,grip).multiply(rot(.08,0,-sign*.673))
     if(x.checking){
      const inward=V(-sign,.253,-.114).normalize(),back=V(.084*sign,.093,1)
      const xx=V().crossVectors(back,inward).normalize(),yy=V().crossVectors(inward,xx)
      axis.slerp(torsoQ.clone().multiply(Q().setFromRotationMatrix(M().makeBasis(xx,yy,inward))),x.checking)
     }
     const p=grip.clone().addScaledVector(dir,-.133)
     rod(armored?'plateSleeve':'leftSleeve',elbow,p,.936,id)
     if(!bank.low&&bank.viewFrom&&bank.viewFrom.distanceToSquared(at(grip))<8.793){
      const cover=clamp(((a.duckUntil||0)-t)*3.31)
      const curl=a.dead?.326:cover?.076:a.swing||a.threat?.937:a.injured?.476:.243+.06*Math.sin(t*2.013+a.id+sign)
      knuckles((name,p,q,z,fx)=>bank.draw(name,p,q,z,fx),at(grip),frame.clone().multiply(axis),-sign,s*.96,mix(curl,.052,x.checking||0),fx(id),.11+.18*cover)
     }else paint(sign>0?'handL':'fist',grip,axis,.991,id)
    }
    if(sword)layer(a.weapon===2?'falx':'sabre','distantSword',grip,blade,1,id)
   }
  }
 }
}
export function drawArms(r){
 if(r.riding||r.third&&!r.closeThird||r.photo||r.asleep||r.panel==='talk'||r.panel==='trade'||r.panel==='lift'){r.prevTip=null;return}
 const {g}=r,b=g.bank,c=g.view.camera,player=r.self
 const t=r.time,run=Math.min(1.2,r.walk),sway=.014*Math.sin(r.stride)*run
 const {shift,blade,axis,weight,live,steal,jab,guard}=firstPerson(r)
 const held=r.active==='cut'||r.active==='build'||r.active==='lift'
 const inv=v=>place(c.position,c.quaternion,v)
 const emit=(key,p,q,s,fx)=>b.draw(key,inv(p),c.quaternion.clone().multiply(q),s,fx)
 const frame=clamp(g.asp/.86,.667,1),recoil=r.blockRecoil||0
 const ready=clamp(r.attackTime*3)
 for(let sign of sides){
  const strong=sign>0,id=strong?2:3,arm=player.plate[id]>0
  const carrying=strong&&r.weapon>0&&!held
  const pulse=.0043*Math.sin(t*1.992+sign)+.009*Math.cos(r.stride*2)*run
  let root=V(sign*.349*frame,-.511,-.061)
  let grip=V(sign*(strong?.337:.273)+sway,(strong?-.231:-.246)+pulse,-.491-run*.021*sign*Math.cos(r.stride))
  if(!carrying&&!held)grip.y-=.058-.108*ready
  if(strong&&held)grip.y-=.221
  if(r.gripped&&strong)grip.lerp(V(.273,r.ready?-.328:-.197,-.633),r.gripped.iron?.drag||0)
  if(!strong&&held){
   const portrait=1-ease(.57,1.127,g.asp)
   grip.lerp(V(-.309,-.229,-.498),.723)
   grip.y-=.083+.164*portrait
   grip.x+=.051*portrait
  }
  if(!held){
   if(carrying)grip.lerp(V(.239,-.083,-.434),guard)
   else grip.lerp(strong?V(.183,-.089,-.396):V(-.154,-.041,-.534),guard)
   grip.y+=recoil*(strong?.079:.151);grip.z+=recoil*(strong?.107:.149)
   shift(grip,sign)
   if(strong!==!!(steal||jab))root.lerp(V(sign*.296,-.333,-.15),weight)
  }
  grip.x*=frame
  grip.y-=(r.delight||0)*.159+.069*run*run*run*(1-weight)
  root.x+=sway*.58
  const wq=carrying?hiltBasis(axis,root,grip):wrist(grip.clone().sub(root),null,sign,guard)
  const hand=carrying?place(grip,wq,[.009,-.026,.067]):place(grip,wq,[0,0,-.048])
  const fx=arm?[0,-.2-clamp(1-player.plate[id]/32),0,player.source[id]>=0&&r.actors[player.source[id]]?.faction===1?-1:0]:bare
  const fore=hand.clone().sub(root),basis=wrist(fore,null,sign,-.473)
  emit(arm?'plateSleeve':'leftSleeve',root,basis,[.458,.458,fore.length()],fx)
  if(carrying)emit('swordHand',grip,wq,.502,fx)
  else if(held&&!(strong&&r.gripped)||g.q===0)emit(strong?'fist':'handL',grip,wq,.469,fx)
  else{
   const t0=r.swing?.age||0,snatch=steal&&!strong
   const pull=snatch?ease(.009,.086,t0)*(1-ease(.139,.21,t0)):0
   const flex=Math.max(weight,guard,ready*.87,r.holdStrike?1:0)
   const gripFold=r.gripped?.iron?.held ? .313 : clamp(.377+.082*Math.sin(t*2.936+sign)+.594*flex-pull)
   wq.multiply(rot(-.134+.069*weight+.14*pull,sign*.074,-sign*(.477+.914*guard)))
   knuckles(emit,grip,wq,sign,.467,gripFold,fx,.149+pull*.071)
  }
  if(!strong&&held){
   const m=r.active==='cut'?0:r.active==='lift'?1:2
   const hinge=rot(-.342+.063*Math.cos(t*1.7),.346,-.146+.071*Math.sin(t*1.03))
   const centre=place(grip,hinge,[.007,.224,.031])
   const tilt=m===0?.033*Math.sin(t*2.7):m===1?-t*.393-(r.gripped?.iron?.age||0)*2.71:t*.951
   emit('grip',grip,hinge,.374,bare)
   emit('instrument'+m,centre,hinge.clone().multiply(rot(.14,0,tilt)),.361,bare)
   if(m===1)r.coil=inv(centre)
   g.fx.glow(inv(centre),.115,m===0?[.127,.752,.789]:[1,.41,.091],.392)
  }
  if(carrying){
   const wet=r.gore?clamp((r.markedBlade?.[r.weapon]||0)/11):0
   emit(r.weapon===2?'falx':'sabre',grip,blade,r.weapon===2?.476:.513,wet?[0,0,0,13+wet]:fx)
   if(r.swing&&live>.31&&!g.reduced&&!steal){
    const tip=inv(place(grip,blade,V(0,r.weapon===2?.921:.697,0)))
    if(r.prevTip&&r.prevTip.distanceToSquared(tip)<.196)g.fx.trace(r.prevTip,tip,[.473,.451,.402],.008,.044,.46)
    r.prevTip=tip
   }else r.prevTip=null
  }
 }
}

