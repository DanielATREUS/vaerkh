// The three airborne gatehouses. Each moves as a local frame through a fixed flight volume.
import {V,Q,M,PI,TAU,Y,Z,P,place,vec,rot,pose,aim,clamp,smooth,mix,ease,polar,tint,random} from './forge.js'
import {handModels,silence,fists} from './hands.js'
import {Structure,FIXED} from './ruin.js'
export function gateModels(bank){
 handModels(bank)
 bank.define('harrier',20,b=>{
  b.orb([0,0,0],[.57,.601,.641],P.iron,12)
  b.disc([0,0,.462],.438,.277,P.brass,8)
  b.ring([0,0,.632],.37,.057,P.gold,null,16,5)
  b.orb([0,0,.608],[.313,.323,.187],P.scarlet,10)
  b.disc([0,0,.793],.152,.061,P.hot,6)
  for(let s of [-1,1]){
   b.node([0,0,0],[0,s*.419,s*.14],1,k=>{
    for(let i=0;i<4;i++){
     let y=.52-i*.194,x=1.665-i*.208
     k.plate([[s*.361,y-.144],[s*.762,y+.056],[s*x,y+.523],[s*(x-.352),y+.036],[s*.474,y-.373]],0,.156,i%2?P.iron:P.gun,.048,P.gold)
     k.tube([[s*.48,y-.146,.093],[s*.781,y+.018,.101],[s*(x-.247),y+.273,.076]],.021,i?P.brass:P.ember,4,4)
    }
    k.rod([s*.376,-.351,0],[s*.71,-1.08,-.456],.137,P.brass,6,.007)
   })
  }
  b.rod([0,.381,0],[0,1.109,-.187],.194,P.gold,6,.002)
 })
 bank.define('dial',12,b=>{
  b.ring([0,0,0],.975,.066,P.iron,null,52,6)
  b.ring([0,0,0],.898,.022,P.gold,null,52,6)
  for(let i=0;i<48;i++){
   let a=TAU*i/48
   b.node([0,0,0],[0,0,a],1,k=>{
    k.box([0,.901,.051],[i%4?.013:.044,i%4?.082:.202,.043],i%4?P.gold:P.slit)
    if(i%4===0)k.plate([[-.064,1.04],[0,1.284],[.064,1.04]],0,.087,P.iron,.024,P.gold)
   })
  }
 })
 bank.define('quill',201,b=>{
  b.plate([[-.441,-.541],[.45,-.57],[.519,.271],[0,.807],[-.518,.287]],0,.358,P.gun,.091,P.gold)
  b.plate([[-.27,-.364],[0,-.042],[.267,-.361],[.268,.037],[0,.48],[-.27,.063]],.208,.058,P.brass,.041,P.edge)
  b.plate([[-.068,-.011],[0,-.251],[.067,-.01],[0,.186]],.247,.041,P.ember,.026,P.gold)
 })
}
export function makeGate(bank,emit,which=0,expert=false){
 let g=new Structure(bank,251+which*444,emit)
 g.stationary=false;g.which=which;g.seals=[];g.forward=0;g.smashed=false
 let add=(...args)=>g.add(...args)
 const pos=which===0?[[0,5.5]]:which===1?[[-6.72,7.127],[6.72,3.722]]:[[0,6.667],[-10.361,4.14],[10.361,4.14]]
 for(let [i,[x,y]] of pos.entries()){
  let size=which===2&&!i?3.781:2.913
  let root=add('rose',[x,y,1.129],size,null,{hp:(which===2&&i===0?13:which===0?8:7)+(expert?3:0),anchor:true,kind:'gate'})
  g.seals.push(root)
  add('wheel',[x,y,.192],size*1.202,root,{spin:i%2?-.332:.228,ignore:true})
  add('dial',[x,y,.42],size*1.367,root,{spin:i%2?.164:-.134,ignore:true})
  for(let j=0;j<12;j++){
   let a=j*TAU/12
   add('quill',polar([x,y,.31],size*1.548,a),[1.639,1.63+((j%3===0)?.777:0),1],root,{q:[0,0,a-PI/2]})
  }
 }
 if(which===1){fists(g);return g}
 silence(g)
 for(let s of [-1,1]){
  let xx=s*(which===0?13.739:which===1?13.211:16.709)
  let root=g.seals[which===1?s===1?1:0:which===2?s===1?2:1:0]
  let trunk=add('rib',[xx,5.47,-1.761],[3.888,13.245,2.77],root,{hp:3})
  for(let j=0;j<7;j++){
   let y=-2.83+j*2.761
   let beam=add('rib',[xx,y,-.415],[4.92,.516,2.64],trunk)
   for(let k of [-1,1])add('pier',[xx+k*1.471,y+1.566,.269],[1.271,1.455,1.419],beam)
   add('quill',[xx,y+1.224,.416],[1.273,1.859,1.631],beam)
  }
  add('spire',[xx,16.181,-.271],2.866,trunk)
  add('spire',[xx,-4.21,-.271],2.104,trunk,{q:[0,0,PI]})
  add('wheel',[xx,6.21,1.321],2.204,trunk,{spin:s*.471})
  for(let j=0;j<5;j++){
   let x=xx+s*(j*2.56+3.46),height=6+(j%3)*1.14
   let col=add('rib',[x,5.641,-1.663],[2.28,height,.962],trunk)
   add('needle',[x,5.641+height*.56,-1.38],1.2,col)
   add('arch',[x,5.641-height*.51,-1.38],1.187,col,{q:[0,0,PI]})
  }
  for(let j of [-1,1])g.bar('tube',root.p,V(xx,6.43+6.416*j,-.841),.347,trunk)
 }
 // Each buttress panel has its own link, so a lane can be cut independently of the clock.
 for(let i=-6;i<=6;i++){
  if(Math.abs(i)<3)continue
  let x=2.57*i,owner=g.seals.reduce((a,b)=>Math.abs(a.p.x-x)<Math.abs(b.p.x-x)?a:b)
  let top=add('rib',[x,11.882,-1.714],[2.61,.91,1.891],owner,{hp:2})
  add('needle',[x,12.609,-1.751],1.25,top)
  for(let j=-1;j<5;j++){
   let y=j*2.59+.169
   let n=add('block'+((i+8+j)%4),[x,y,-2.131],[2.597,2.616,1.249],top,{hp:1.75,kind:'wall'})
   if((j+7+i)%2)add('quill',[x,y,-1.411],[1.671,1.918,1.344],n)
   else add('pier',[x,y,-1.466],[1.278,1.383,1.316],n)
  }
 }
 return g
}
export function gateMotion(g,elapsed,speed){
 let start=[105,235,381][g.which]
 g.worldOffset.set(g.which?Math.sin(elapsed*.82+g.which)*1.75:0,g.which===2?.71*Math.sin(elapsed*1.29):0,elapsed*speed-start)
 if(g.flex&&!g.smashed)g.flex(elapsed,g.worldOffset.z)
}

