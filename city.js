// The city of Orison. The skyline is a distant matte made of geometry. Every foreground module is a simulation body.
import {T,V,PI,TAU,Y,Z,P,place,vec,rot,pose,aim,clamp,smooth,mix,ease,polar,tint,random,geometry} from './forge.js'
import {causewayModels} from './causeway.js'
import {vaultModels,ceiling} from './vault.js'
import {reliquaries,sentinels} from './effigy.js'
const sides=[-1,1]
const carving=tint(0x335369,.671,.44,.037),frieze=tint(0x594d48,.59,.63,.057)
const old=tint(0x394251,.52,.57),windowLight=tint(0xe69346,.3,.49,1.52),slate=tint(0x1e3442,.7,.42)
function cathedralSilhouette(b,n){
 let r=random(12781+n*431),w=1.81+r()*1.32
 b.rod([0,-31,0],[0,-4,0],w*1.41,P.rock,8,w)
 b.rod([0,-4.18,0],[0,.04,0],w,P.ash,8,w*.89)
 for(let j=0;j<4;j++)b.rod([0,-(j*3.47),0],[0,.29-(j*3.47),0],w*(1+j*.064),j%2?P.iron:P.dark,8,w*(1.097+j*.064))
 if(n%3===0){
  b.orb([0,.17,0],[w*1.12,w*1.32,w*1.12],slate,12)
  b.rod([0,w,0],[0,w*1.62,0],w*.37,P.ash,8,w*.27)
  b.rod([0,w*1.62,0],[0,w*2.35,0],w*.461,P.gun,8,.01)
 }else{
  b.rod([0,.14,0],[0,n===1?10:6.17,0],w*1.09,slate,8,.08)
  b.rod([0,5,0],[0,n===1?13.5:9,0],.176,P.black,5,.018)
 }
 for(let i=0;i<8;i++){
  let a=TAU*i/8
  let x=w*Math.sin(a),z=w*Math.cos(a)
  let y=1.02+2.34*r()
  b.rod([x,-12,z],[x,y,z],.287,P.ash,5,.169)
  b.rod([x,y,z],[x,y+1.79,z],.316,P.dark,5,.019)
  let h=r()>.62||!(i%2)
  for(let j=0;j<3;j++){
   let f=(a+.3927),p=1.009+.083*j
   b.box([Math.sin(f)*w*p,-1.89-3.49*j,Math.cos(f)*w*p],[.226,1.761,.086],h&&r()>.37?windowLight:P.dark,[0,f,0])
  }
 }
 if(n===4||n===1){
  for(let s of sides)b.tube([[0,-8,0],[s*4,-6,0],[s*6,-.6,0],[s*7,1,0]],.151,P.iron,8,4)
  b.gear([.8,-.52,1.86],2.171,.16,P.bronze,18,null,false)
  for(let j=0;j<6;j++)b.box([.8,-.52,1.86],[.26,3.54,.19],P.bronze,[0,0,j*PI/6])
 }
}
function factory(b,n){
 const r=random(257+n*871)
 b.box([0,-17.5,0],[6.184,31,5.121],P.rock)
 b.box([0,-2.61,0],[6.79,.746,5.6],P.iron)
 for(let i=0;i<5;i++){
  let x=(r()-.5)*5,z=(r()-.5)*4.48,y=r()*8.9
  let rad=.314+r()*.77
  b.rod([x,-5,z],[x,y,z],rad*1.36,P.stone,8,rad)
  for(let j=0;j<3;j++)b.rod([x,y-j*1.436,z],[x,y+.32-j*1.436,z],rad*1.21,j===0&&i%2?P.ember:P.iron,8)
 }
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(r()>.42)b.box([i*.88-2.26,-4.07-j*2.47,2.573],[.21,1.07,.066],windowLight)
 b.tube([[-3,-7,0],[-4,-3,0],[-7,-1,0],[-9,-1,0]],.42,P.bronze,6,6)
}
function span(b){
 for(let j=0;j<4;j++)b.node([-10.5+j*7,0,0],null,1,k=>{
  k.arc([0,-3.96,0],3.16,.524,.91,.04,PI-.04,P.ash,10)
  k.box([-3.5,-8,0],[.708,15,.81],P.rock)
  k.box([0,-.377,0],[7,.64,1.24],P.dark)
  k.box([0,.069,0],[7,.21,1.52],P.iron)
  k.rod([-3.5,0,0],[-3.5,1.24,0],.095,P.iron,6);k.orb([-3.5,1.25,0],.151,P.slit,6)
 })
}
function archTop(b){
 b.plate([[-1,-.38],[-.784,-.31],[-.356,.142],[0,.66],[.356,.142],[.784,-.31],[1,-.38],[1,.77],[-1,.77]],0,.8,P.ash,.067,P.brass)
 for(let s of sides){
  b.tube([[s*.93,-.271,.434],[s*.527,.032,.462],[0,.629,.42]],.075,P.gold,5,5)
  b.disc([s*.72,.41,.429],.133,.096,P.brass,8)
 }
 b.block([0,.767,0],[2.149,.172,.962],P.iron,.043,P.brass)
}
function pier(b){
 b.block([0,0,0],[.59,1.899,.644],carving,.078,old)
 for(let s of sides){
  b.rod([s*.204,-.896,.319],[s*.204,.907,.319],.071,P.brass,6)
  b.block([0,s*.866,0],[.747,.193,.819],P.gun,.073,P.brass)
 }
 b.plate([[0,-.689],[.122,-.49],[.123,.43],[0,.661],[-.124,.427],[-.127,-.49]],.348,.076,P.blue,.049,P.brass)
 b.rod([0,-.548,.401],[0,.524,.401],.016,P.gold,5)
}
function spire(b,ornate=true){
 const slate=tint(0x1e2528,.57,.621,.041),bronze=tint(0x755536,.812,.492)
 const cut=tint(0x211c1a,.51,.558),r=random(481)
 b.rod([0,-.418,0],[0,.482,0],.891,carving,8,.769)
 b.rod([0,.381,0],[0,2.973,0],.691,slate,8,.053)
 for(let y of [-.192,.214,.341])b.rod([0,y,0],[0,y+.067,0],.861,bronze,8,.894)
 b.rod([0,2.444,0],[0,4.267,0],.103,bronze,7,.003)
 for(let j=0;j<8;j++){
  let a=j*PI/4,x=Math.cos(a),z=Math.sin(a)
  let h=1.097+.22*r()
  b.rod([x*.823,.129,z*.823],[x*.051,2.961,z*.051],.068,j%2?P.iron:bronze,5,.008)
  if(ornate){
   b.rod([x*.836,-.297,z*.836],[x*.769,h,z*.769],.101,j%2?frieze:carving,6,.067)
   b.rod([x*.769,h,z*.769],[x*.731,h+1.049,z*.731],.123,slate,6,.001)
   b.rod([x*.781,-.071,z*.781],[x*.452,1.314,z*.452],.042,bronze,5,.036)
   let p=[x*.768,.153,z*.768],q=[x*.949,.436,z*.949]
   b.rod(p,q,.061,cut,5,.004)
   for(let i=0;i<3;i++){
    let y=.713+i*.447
    b.rod([x*.755,y,z*.755],[x*(.58-.116*i),y+.492,z*(.58-.116*i)],.022,P.iron,5)
   }
  }
 }
}
function masonry(b,style){
 const c=[P.rock,P.ash,old,P.stone][style]
 b.block([0,0,0],[.968,.987,.996],style%2===0?frieze:carving,.048,style===3?P.bronze:P.iron)
 if(style===0||style===2)b.box([0,.29,.501],[.899,.063,.029],style===2?P.brass:P.dark)
}
function clampModel(b){
 // A load-bearing bundle of furnace tendons, stretched between two claw-like plates.
 const cable=tint(0x231515,.283,.483),crust=tint(0x4b2d26,.854,.611),bright=tint(0xdf3717,.37,.31,5.87)
 const torn=tint(0xe66929,.419,.371,3.737),r=random(5819)
 b.rod([0,-.982,.167],[0,.991,.167],.348,P.red,15,.31)
 for(let i=0;i<21;i++){
  const a=i/21*TAU
  let line=Array.from({length:13},(_,j)=>{
   let y=j/6-1,rad=.318+.216*y*y+r()*.041
   return V(rad*Math.cos(a+.437*y+.113*Math.cos(i+y*4.6)),y,.19+rad*Math.sin(a+.439*y))
  })
  b.tube(line,.039+.042*r(),i%4===0?bright:i%3===0?torn:i%2?P.copper:cable,11,5)
 }
 for(let s of sides){
  b.rod([0,s*.789,.177],[0,s*1.013,.177],.66,P.gun,11,.779)
  for(let i=0;i<4;i++){
   let y=s*(.721+i*.079)
   b.rod([0,y,.178],[0,y+.041*s,.178],.571+i*.059,i===0?P.brass:i===1?crust:frieze,14,.62+i*.064)
  }
  for(let j=-4;j<=4;j++){
   let a=j*.461,z=.191+.571*Math.cos(a),x=.572*Math.sin(a)
   const tip=s*(.327-.333*r()),p=V(x*1.186,s*.934,z*1.04)
   let q=V(.714*Math.sin(a),s*.746,z+.146)
   b.tube([p,q,V(x*1.09,s*.531,z+.071),V(x*.832,tip,z-.041)],.093,j%2?P.iron:P.brass,8,6,.006)
   b.orb(q,.053,crust,6)
  }
  b.tube([[s*.881,.852,.061],[s*.974,.271,.096],[s*.734,-.33,.142],[s*.877,-.83,.061]],.056,cable,11,5)
  b.tube([[s*.776,.886,.044],[s*.63,.112,.129],[s*.413,-.144,.406],[s*.807,-.933,.233]],.046,crust,11,5)
 }
 b.rod([0,-.553,.582],[0,.527,.587],.053,bright,6)
}
function bell(b){
 b.rod([0,.25,0],[0,1.23,0],.208,P.black,8)
 b.orb([0,.56,0],[.822,.681,.822],P.brass,14)
 b.rod([0,-.78,0],[0,.73,0],1.041,P.brass,24,.744)
 b.rod([0,-1.044,0],[0,-.723,0],1.298,P.gold,24,1.012)
 b.rod([0,-.984,0],[0,-.96,0],1.277,P.bronze,24)
 for(let i=0;i<3;i++)b.ring([0,.319-.471*i,0],.847+.094*i,.044,i===1?P.ember:P.gold,[PI/2,0,0],24,5)
 b.rod([0,-1.48,0],[0,-.84,0],.107,P.dark,7)
 b.orb([0,-1.466,0],.233,P.copper,9)
}
function wheel(b){
 b.gear([0,0,0],1.062,.172,P.brass,32,null,false)
 b.ring([0,0,0],.854,.063,P.iron,null,36,6)
 b.ring([0,0,.075],.802,.022,P.gold,null,36,5)
 b.disc([0,0,0],.249,.243,P.dark,16)
 b.ring([0,0,.121],.198,.038,P.gold,null,16,5)
 for(let i=0;i<12;i++){
  let a=i*PI/6
  b.node([0,0,0],[0,0,a],1,k=>{
   k.plate([[-.072,.162],[-.036,.63],[-.132,.82],[.137,.82],[.036,.63],[.072,.162]],0,.11,P.iron,.015,P.brass)
   k.disc([0,.744,.087],.023,.047,P.edge,6)
  })
 }
}
function rose(b){
 // An iron rose in a field of amber enamel. Fine ribs are load paths for the centre.
 const wine=tint(0x852716,.368,.284,.614),obsidian=tint(0x1d1b19,.727,.296,-1),light=tint(0xef743a,.26,.29,3.19)
 const ash=tint(0x5b4531,.78,.436),old=tint(0x9f8050,.84,.429)
 b.disc([0,0,-.287],.964,.221,carving,48)
 b.disc([0,0,-.179],.872,.068,obsidian,48)
 for(let j=0;j<7;j++){
  let rad=[.98,.953,.919,.89,.553,.512,.43][j]
  b.ring([0,0,.074-.019*j],rad,j===0?.064:j===3?.038:.014,j%2?old:obsidian,null,48,5)
 }
 for(let i=0;i<16;i++){
  b.node([0,0,0],[0,0,i*PI/8],1,k=>{
   k.plate([[0,.176],[.069,.387],[.144,.628],[.127,.762],[0,.932],[-.127,.762],[-.141,.628],[-.068,.387]],-.033,.054,i%3?wine:P.red,.021,ash)
   k.plate([[0,.361],[.041,.583],[0,.855],[-.043,.577]],.004,.041,i%2?P.amber:light,.017,old)
   k.ring([0,.716,.058],.126,.018,obsidian,null,12,5)
   k.ring([0,.724,.076],.095,.009,old,null,12,5)
   for(let j=0;j<3;j++){
    k.ring(polar([0,.721,.079],.05,j*TAU/3+.5*PI),.053,.009,ash,null,8,4)
   }
   k.tube([[-.074,.12,.09],[-.092,.418,.061],[-.147,.644,.081],[-.091,.848,.094],[0,.939,.09]],.017,P.iron,12,6)
   k.tube([[.073,.11,.08],[.096,.42,.071],[.149,.651,.093],[.094,.852,.104],[0,.949,.103]],.017,ash,12,6)
   k.rod([0,.161,.11],[0,.542,.079],.021,old,5,.012)
   k.orb([0,.628,.061],.029,i%2?P.ember:light,8)
   k.orb([0,.961,.134],.026,P.gold,6)
   if(i%2===0)k.plate([[-.073,.968],[0,1.297],[.078,.971],[0,1.032]],.062,.081,P.iron,.023,old)
  })
 }
 b.ring([0,0,.046],.301,.041,old,null,36,6)
 b.disc([0,0,.149],.316,.171,ash,18)
 b.disc([0,0,.263],.284,.091,obsidian,22)
 b.orb([0,0,.327],[.193,.269,.132],wine,16)
 b.orb([0,0,.379],[.09,.191,.114],P.fire,14)
 b.orb([0,.012,.469],[.027,.158,.037],obsidian,12)
 for(let j=0;j<24;j++){
  let a=j*TAU/24
  b.tube([polar([0,0,.18],.324,a),polar([0,0,.367],.251,a+.319),polar([0,0,.414],.148+Math.sin(j*.711)*.043,a+.171)],.039,j%3?ash:old,6,6,.004)
 }
}
function bridgeBlock(b){
 b.block([0,-.204,0],[1.966,.41,1.987],P.gun,.083,P.brass)
 b.box([0,.011,0],[1.827,.017,1.81],P.iron)
 for(let s of sides){
  b.box([s*.876,.032,0],[.038,.017,1.72],P.copper)
  b.box([0,.029,s*.881],[1.764,.017,.024],P.brass)
  for(let z of sides)b.rod([s*.737,.019,z*.738],[s*.737,.063,z*.738],.077,P.brass,6)
 }
 b.box([0,.043,0],[.671,.033,.671],P.gun,[0,PI/4,0])
 b.box([0,.061,0],[.221,.036,.221],P.brass,[0,PI/4,0])
}
function rail(b){
 b.rod([0,-.53,0],[0,1.31,0],.096,P.gun,8,.063)
 for(let y of [.056,.31,.48,1.283])b.rod([0,y,0],[0,y+.108,0],.137,P.iron,7,.114)
 for(let s of sides){
  b.tube([[0,.263,0],[s*.044,.646,0],[s*.201,1.168,0],[s*.086,1.156,0]],.038,P.brass,7,5,.021)
  b.rod([0,1.034,0],[s*.121,1.475,0],.046,P.iron,5,.002)
 }
 b.plate([[0,1.217],[.08,1.426],[0,1.938],[-.09,1.422]],0,.083,P.gun,.022,P.brass)
}
export function cityModels(bank){
 causewayModels(bank);reliquaries(bank);vaultModels(bank)
 for(let j=0;j<7;j++)bank.define('sky'+j,128,b=>j>4?factory(b,j):cathedralSilhouette(b,j))
 bank.define('viaduct',24,span)
 bank.define('arch',288,archTop);bank.define('pier',320,pier)
 bank.define('spire',286,b=>spire(b));bank.define('needle',312,b=>spire(b,false))
 for(let i=0;i<4;i++)bank.define('block'+i,550,b=>masonry(b,i))
 bank.define('lock',40,clampModel)
 bank.define('bell',12,bell);bank.define('wheel',80,wheel)
 bank.define('rose',9,rose);bank.define('plank',72,bridgeBlock);bank.define('rail',360,rail)
 bank.define('rib',648,b=>{b.block([0,0,0],[1,1,1],carving,.042,P.brass);for(let y of [-.268,.268])b.box([0,y,.503],[1.023,.064,.076],P.brass)})
 bank.define('link',210,b=>{b.ring([0,0,0],.314,.079,P.brass,null,12,5);b.box([0,.311,0],[.232,.189,.198],P.iron)})
 bank.define('tube',675,b=>{b.disc([0,0,.5],1,1,P.bronze,8);for(let z of [.069,.933])b.disc([0,0,z],1.19,.084,P.gold,8)})
 bank.define('stud',360,b=>b.box([0,0,0],[1,1,1],P.iron))
 bank.define('light',230,b=>b.box([0,0,0],[1,1,1],windowLight))
 bank.define('night',150,b=>b.box([0,0,0],[1,1,1],frieze))
 bank.define('limb',140,b=>b.disc([0,0,.5],1,1,P.cable,6))
}
export class City {
 constructor(bank){
  this.bank=bank
  const r=random(57673)
  this.lots=[]
  for(let j=0;j<5;j++)for(let i=-11;i<12;i++){
   let p=V(i*8.351+6*r(),-16+r()*24+(j*.971),-35-j*14-r()*8.1)
   if(j===0&&Math.abs(p.x)<16)p.y-=4.2
   this.lots.push(['sky'+(r()*5.28|0),p,rot(0,r()*3.14),.712+r()*1.07])
  }
  for(let s of sides)for(let j=0;j<3;j++)for(let i=0;i<9;i++){
   let p=V(s*(29+j*12+r()*5),-17+r()*27+j*3,-29+i*10.4)
   this.lots.push(['sky'+(r()*5.28|0),p,rot(0,r()*PI),.747+r()*1.081])
  }
  for(let s of sides){
   for(let j=0;j<4;j++)this.lots.push(['viaduct',V(s*(10+j*19),-2+j*1.075,-27-j*9),rot(0,s*.52),1.01])
   this.lots.push(['viaduct',V(s*24,-2.29,-4),rot(0,s*-1.23),1.42])
  }
 }
 draw(offset=0,flight=0,low=false,bank=this.bank){
  let count=0
  ceiling({bank},offset,flight,low)
  for(let [name,pos,q,s] of this.lots){
   if(low&&++count%3===1)continue
   if(!flight)bank.draw(name,pos,q,s)
   else{
    let z=((pos.z+129+offset)%143)-129
    let x=pos.x
    if(Math.abs(x)<20)x=(x<0?-1:1)*(20+Math.abs(x)*.69)
    bank.draw(name,[x,pos.y-7+Math.sin(z*.039)*3.2,z],q,s)
   }
  }
 }
}

