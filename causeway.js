// The Keeper stands at the end of a narrow suspended aqueduct. Every attachment
// belongs to a particular flagstone. Losing it also takes the fixtures with it.
import {V,P,PI,TAU,rot,tint,polar} from './forge.js'
const sides=[-1,1]
const incised=tint(0x48515e,.747,.56,.035)
const pewter=tint(0x65594d,.73,.331),wick=tint(0xffba70,.06,.52,3.346)
export function causewayModels(bank){
 bank.define('drain',18,b=>{
  b.block([0,-.209,0],[1.998,.49,.681],incised,.046,pewter)
  b.box([0,-.173,.392],[1.957,.068,.093],P.brass)
  b.plate([[-.489,-.381],[0,-1.16],[.48,-.359],[0,-.788]],.182,.23,P.iron,.043,pewter)
  for(const s of sides){
   b.rod([s*.984,-.246,0],[s*.984,-1.743,0],.133,P.iron,8,.054)
   b.tube([[s*.976,-1.58,.024],[s*.857,-.883,.018],[s*.357,-.46,.079],[0,-.427,.024]],.142,incised,8,6)
   b.rod([s*.978,-.351,.184],[s*.957,-1.11,.167],.057,P.brass,6,.026)
   b.rod([s*.861,-1.241,.163],[s*.861,-.241,.221],.071,pewter,6)
  }
  b.ring([0,-.55,.37],.145,.046,pewter,null,11,4)
  b.disc([0,-.55,.31],.094,.13,P.ember,10)
 })
 bank.define('furnaceLamp',141,b=>{
  b.block([0,.17,0],[.724,.381,.722],P.gun,.079,pewter)
  b.rod([0,.26,0],[0,2.185,0],.219,incised,9,.087)
  for(let j=0;j<5;j++)b.rod([0,.461+j*.402,0],[0,.54+j*.402,0],.246-j*.014,pewter,9)
  b.rod([0,2.083,0],[0,2.352,0],.134,pewter,8,.379)
  b.rod([0,2.353,0],[0,2.413,0],.415,P.iron,8)
  b.rod([0,2.437,0],[0,3.113,0],.211,wick,8,.149)
  b.rod([0,3.109,0],[0,3.524,0],.388,P.gun,8,.103)
  b.rod([0,3.491,0],[0,3.992,0],.134,P.brass,6,.002)
  for(let i=0;i<8;i++){
   const a=TAU*i/8,x=Math.cos(a),z=Math.sin(a)
   b.rod([x*.337,2.339,z*.337],[x*.241,3.16,z*.241],.032,P.iron,5)
   b.rod([x*.343,2.321,z*.343],[x*.491,2.579,z*.491],.057,pewter,5,.008)
  }
  for(const s of sides)b.tube([[s*.049,1.116,0],[s*.183,1.599,0],[s*.551,1.951,0],[s*.431,1.978,0],[s*.293,1.768,0]],.037,pewter,10,5)
 })
 bank.define('pilgrim',48,b=>{
  b.block([0,-.169,0],[1.991,.375,.972],incised,.057,pewter)
  b.box([0,.032,.408],[1.972,.043,.048],P.brass)
  for(const s of sides)b.box([s*.89,.021,0],[.033,.036,.797],P.gun)
  b.box([0,.044,-.031],[.348,.038,.374],P.iron,[0,PI/4,0])
  b.box([0,.073,-.031],[.211,.023,.211],P.brass,[0,PI/4,0])
 })
 bank.define('stanchion',156,b=>{
  b.rod([0,-.043,0],[0,-14.92,0],.712,incised,9,.48)
  for(let j=0;j<6;j++){
   let y=-.341-j*2.664
   b.rod([0,y,0],[0,y-.213,0],.856,P.iron,9)
   b.rod([0,y-.162,0],[0,y-.257,0],.871,pewter,9,.822)
  }
  for(let i=0;i<7;i++){
   let x=Math.cos(TAU*i/7),z=Math.sin(TAU*i/7)
   b.rod([x*.677,-.11,z*.677],[x*.601,-14.82,z*.6],.104,i%2?P.iron:P.copper,6,.078)
  }
 })
}
export function causeway(w){
 const flag=(x,z)=>w.drawbridge[(x+4)*3+z]
 const add=(...p)=>w.add(...p)
 for(let i=-4;i<=4;i++){
  const block=flag(i,2)
  const detail=add('drain',[i*2,.68,10.31],1,block,{hp:2,kind:'eave'})
  if(Math.abs(i)>1)for(let k=0;k<2;k++){
   let x=i*2+(i<0?-1:1)*(.38+.55*k)
   w.bar('thread',[x,.284,10.1],[x-.29,-6.84-2.95*k+Math.sin(i),9.78],.037+.026*k,detail,{hp:1,kind:'chain'})
  }
  if(Math.abs(i)<=1){
   let prev=block
   for(let j=0;j<14;j++){
    const step=add('pilgrim',[i*2,.821-.251*j,11.154+.972*j],1,prev,{hp:1.886,kind:'stair'})
    if(i&&j%3===0){
     add('rail',[i*2.91,.854-.251*j,11.154+.972*j],.87,step,{kind:'rail'})
     if(j<12)w.bar('tube',[i*2.91,1.722-.251*j,11.154+.972*j],[i*2.91,.967-.251*j,14.07+.972*j],.051,step,{kind:'rail'})
    }
    prev=step
   }
  }
 }
 for(const s of sides){
  for(const i of [1,4])for(let f of [0,2]){
   const x=s*(i===4?8.496:2.79),z=5.163+f*2.436
   const post=add('stanchion',[x,.622,z],1,flag(s*i,f),{hp:3.71,kind:'pylon'})
   if(i===4){
    add('furnaceLamp',[x,1.023,z],.871,flag(i*s,f),{hp:2.33})
    for(let v=0;v<2;v++){
     const a=[x+.261*v*s,.24-v*.861,z],b=[s*(17.783+2.331*v),27+7*v,z-2.22+v*1.3]
     w.bar('noose',a,b,.114-.051*v,post,{kind:'chain',hp:.948})
    }
   }else if(f){
    for(let n=0;n<3;n++)w.bar('tube',[x,-5-n*2.68,z],[x,-n*.736-.656,z+3.517+n*3.101],.162,post,{hp:1.658})
   }
   for(let sign of sides){
    let dest=[x+sign*2.185,-.049,z]
    w.bar('tube',[x,-3.288,z],dest,.21,post,{hp:1.42})
   }
  }
 }
}

