// Close metalwork. Each assembly is batched once per mesh; sleeves and hands
// use separate wrist frames so there is no rubber forearm on a long thrust.
import {V,Q,M,Y,Z,P,TAU,PI,rot,tint,vec,mix,clamp,place,random,polar} from './forge.js'
const black=tint(0x101419,.53,.47,-1),blue=tint(0x273945,.874,.318,-1)
const smoke=tint(0x182028,.72,.331,-1),silver=tint(0x838579,.91,.257,-1)
const iron=tint(0x374044,.847,.321,-1),rim=tint(0x586165,.896,.284,-1)
const brass=tint(0x886141,.822,.373,-1),bronze=tint(0x533627,.77,.395,-1)
const pale=tint(0xc5ac78,.864,.369,-1),rust=tint(0x582922,.671,.474,-1)
const hide=tint(0x341e1c,.17,.714,-1),cloth=tint(0x1b1716,.11,.853,-1)
const gut=tint(0x701916,.329,.394,-1),suture=tint(0x946241,.36,.546,-1)
const coal=tint(0xee501f,.275,.397,1.836),life=tint(0xae2112,.311,.49,.79)
const signs=[-1,1]
const xy=(u,r,z)=>[r*Math.cos(u),r*Math.sin(u),z]
function rivet(b,p,r=.011,face=brass){
 b.disc(p,r,.007,black,8)
 const z=p[2]+.005
 b.disc([p[0],p[1],z],r*.758,.006,face,7)
 b.box([p[0],p[1],z+.0034],[r*1.14,r*.214,.0013],black,[0,0,.61+p[0]*9])
}
function sleeve(b,steel){
 // Four tendons run below two overlapping vambrace plates. The inner arm
 // remains flexible, bounded by two leather straps and a wrist seal.
 // The elbow cup still reads as a joint when an arm turns across the chest.
 b.orb([0,0,-.013],[.176,.162,.244],black,14)
 for(let s of signs)b.node([s*.141,0,.003],[0,s*PI/2,0],[1.317,1,1],c=>{
  c.disc([0,0,0],.133,.06,steel?blue:hide,17)
  c.ring([0,0,.029],.112,.014,steel?rim:bronze,null,17,5)
  c.disc([0,0,.037],.089,.021,black,14)
  c.disc([0,0,.053],.051,.042,brass,7)
  c.disc([0,0,.074],.037,.005,iron,9)
  c.box([0,0,.077],[.053,.009,.006],black,[0,0,.371])
  for(let j=0;j<7;j++){
   let x=2*PI*j/7
   c.disc([.085*Math.cos(x),.085*Math.sin(x),.05],.008,.011,steel?brass:silver,5)
  }
 })
 for(let j=-2;j<=2;j++){
  const y=j*.047,d=Math.sqrt(.0261-y*y)
  b.rod([-.061,y,-1.37*d],[.061,y,-1.37*d],.021,j%2?hide:iron,7)
 }
 b.loft([[0,0,.179,.157],[.18,.007,.183,.16],[.492,0,.139,.118],[.786,0,.106,.099],[.953,0,.09,.081],[1.041,0,.079,.077]],cloth,14)
 for(let i=0;i<14;i++){
  const u=i*TAU/14
  const p=[[.038,.171],[.191,.175],[.504,.138],[.746,.11],[.957,.082]].map(([z,r])=>xy(u+.47*z,r,z))
  b.tube(p,.027,i%4===0?gut:i%4===1?black:i%4===2?hide:iron,11,6,.014)
 }
 for(let j=0;j<4;j++){
  const z=[.173,.468,.769,.924][j],rad=[.183,.156,.122,.103][j]
  b.disc([0,0,z],rad,.064,j%2?hide:smoke,22,null,rad-.009)
  b.ring([0,0,z-.032],rad,.005,j===1?bronze:rim,null,21,5)
  b.ring([0,0,z+.033],rad-.008,.005,j===1?rim:brass,null,21,5)
  if(j===3)continue
  for(let i=0;i<14;i++){
   let u=i*TAU/14
   b.rod(xy(u,rad,z+.019),xy(u+.144,rad,z+.019),.0025,suture,4)
  }
 }
 for(const s of signs){
  const u=s===1?0:PI
  const path=[[s*.164,.063,.078],[s*.166,.087,.234],[s*.141,.062,.454],[s*.114,.048,.677],[s*.089,.047,.921]]
  b.tube(path,.019,black,17,7,.011)
  b.tube(path.map(([x,y,z])=>[x*s>0?x*1.034:x,y+.014,z]),.008,s>0?brass:rust,16,5,.004)
  b.node([s*.152,.017,.452],[0,s*PI/2,0],1,c=>{
   c.block([0,0,0],[.116,.097,.022],iron,.009,brass)
   c.block([0,0,.015],[.076,.051,.011],hide,.008,black)
   c.rod([-.057,0,.026],[.007,0,.026],.008,brass,7)
   for(let j of signs)rivet(c,[.038,j*.031,.018],.008)
  })
 }
 b.node([0,0,.863],[-PI/2,0,0],1,c=>{
  for(let j=0;j<3;j++){
   const h=.025+j*.075,w=.113+j*.012,z=.096+.012*j
   c.plate([[-w,h+.083],[-w*.976,h+.028],[0,h-.03],[w*.976,h+.028],[w,h+.083],[0,h+.053]],z,.037,steel?blue:hide,.007,j%2?iron:rim)
   for(let s of signs)rivet(c,[s*w*.86,h+.048,z+.021],.008,brass)
  }
 })
 b.node([0,.128,.556],[-1.733,0,0],1,c=>{
  const w=steel?.153:.118
  const line=[[-.618*w,-.227],[0,-.303],[.618*w,-.227],[w,.111],[.771*w,.24],[0,.274],[-.771*w,.24],[-w,.111]]
  c.plate(line,0,.069,steel?iron:black,.015,steel?rim:bronze)
  c.plate(line.map(([x,y])=>[x*.89,y*.92]),.033,.037,steel?blue:smoke,.009,steel?silver:iron)
  c.plate([[0,-.233],[.037,-.031],[.024,.176],[0,.207],[-.024,.176],[-.037,-.031]],.058,.026,black,.008,rim)
  for(let s of signs){
   c.tube([[.068*s,-.202,.054],[s*.093,.031,.054],[s*.092,.136,.054],[s*.036,.217,.054]],.005,steel?brass:rim,12,5,.002)
   for(let j=0;j<3;j++)rivet(c,[s*(.047+.017*j),-.173+.153*j,.057],.011)
   for(let j=0;j<11;j++){
    const u=j*.017
    c.rod([s*(.029+.034*u),-.101+u,.061],[s*(.054+.037*u),-.09+u,.061],.0024,j%5?iron:brass,4)
   }
  }
  c.rod([0,-.172,.07],[0,.073,.07],.008,life,7,.005)
  c.disc([0,.119,.078],.083,.022,black,21)
  c.gear([0,.119,.088],.073,.022,brass,19)
  c.disc([0,.119,.101],.064,.015,smoke,28)
  c.ring([0,.119,.111],.06,.004,bronze,null,29,5)
  for(let j=0;j<17;j++){
   const a=j/16*PI*1.54-.27*PI
   c.rod(polar([0,.119,.111],.048,a),polar([0,.119,.111],j%4?.04:.034,a),.0029,j===0?coal:pale,4)
  }
  c.rod([0,.119,.119],[.029,.146,.119],.0035,silver,5,.001)
  c.orb([0,.119,.117],.009,brass,8)
  for(let j=-1;j<=1;j++)c.disc([j*.016,-.182+.014*Math.abs(j),.073],.005,.006,j===0?coal:brass,6)
 })
 if(steel)for(let s of signs)b.node([s*.143,.011,.327],[.103,s*1.77,.061*s],1,d=>{
  const outline=[[-.267,-.087],[-.186,-.147],[.139,-.132],[.291,-.077],[.307,.043],[-.054,.129],[-.236,.106]]
  d.plate(outline,.011,.052,smoke,.017,rim)
  for(let i=0;i<4;i++)d.rod([-.128+.073*i,-.102,.044],[-.184+.073*i,.077,.044],.009,iron,6,.004)
  for(let i of signs)rivet(d,[i*.228,-.013,.044])
 })
 b.orb([0,0,.99],[.093,.102,.107],black,11)
 for(let i of signs)b.disc([i*.092,0,.976],.049,.021,bronze,11,[0,PI/2,0],.039)
}
function closedHand(b){
 // Local Y follows the hilt. Dorsal plates fan along the outer knuckles,
 // the thumb is laid against the index finger, and all four fingertips curl.
 b.orb([.058,0,.057],[.079,.122,.081],hide,16)
 b.orb([0,-.014,.098],[.111,.108,.073],cloth,15)
 b.orb([.012,-.066,.136],[.097,.094,.084],black,13)
 b.node([.079,-.004,.088],[0,.63,.089],1,c=>{
  c.plate([[-.073,-.089],[.021,-.131],[.076,-.086],[.081,.061],[.039,.102],[-.053,.091]],.034,.046,smoke,.014,rim)
  for(let j=0;j<4;j++){
   const y=-.074+.046*j
   c.block([.026,y,.061],[.082,.04,.021],blue,.009,rim,[0,0,-.22])
   rivet(c,[.011,y,.074],.007)
  }
  c.rod([-.036,-.059,.063],[-.036,.068,.063],.007,brass,6)
 })
 for(let i=0;i<4;i++){
  const y=.097-i*.061,z=.011*(i-1.6)**2
  const roll=(i-1.5)*.064
  b.node([-.004,y,0],[roll,.01*i,-.049+i*.011],1-.041*Math.max(0,i-1),c=>{
   const knots=[[.082,0,.092],[.108,0,-.016],[.053,0,-.093],[-.056,0,-.088],[-.097,0,-.036]]
   for(let j=0;j<4;j++){
    const a=vec(knots[j]),d=vec(knots[j+1]),mid=a.clone().lerp(d,.48)
    c.orb(a,.036,black,8)
    c.rod(a,d,.029,hide,8,.032)
    const normal=Q().setFromUnitVectors(Z,d.clone().sub(a).normalize())
    c.node(mid,normal,1,k=>{
     k.disc([0,0,0],.037,a.distanceTo(d)*.796,j===3?black:iron,9,null,.034)
     k.ring([0,0,.018],.035,.004,j===0?brass:rim,null,10,5)
    })
   }
   c.orb(knots[4],.029,hide,8)
   c.block([.111,0,.026],[.064,.061,.092],jacket(i),.012,rim,[0,-.137,0])
   c.disc([.141,0,.019],.017,.014,bronze,9,[0,PI/2,0])
   c.disc([.15,0,.019],.009,.008,black,7,[0,PI/2,0])
  })
 }
 b.tube([[.006,.013,.124],[-.091,.033,.098],[-.118,.083,.01],[-.093,.121,-.059],[-.063,.105,-.099]],.052,hide,19,9,.036)
 b.orb([-.098,.071,.037],[.056,.063,.068],iron,11)
 b.disc([-.135,.077,.043],.033,.024,brass,13,[0,PI/2,0])
 b.disc([-.147,.077,.043],.024,.013,smoke,11,[0,PI/2,0])
 b.rod([-.102,.095,.006],[-.088,.123,-.071],.043,smoke,9,.036)
}
function jacket(i){return i%2?blue:smoke}
export function hiltBasis(y,elbow,grip){
 const toArm=elbow.clone().sub(grip).normalize()
 const x=V().crossVectors(y,toArm)
 if(x.lengthSq()<.026)x.crossVectors(y,Math.abs(y.y)<.758?Y:Z)
 x.normalize()
 const z=V().crossVectors(x,y).normalize()
 return Q().setFromRotationMatrix(M().makeBasis(x,y,z))
}
export function armourModels(bank){
 if(bank.pools.has('swordHand'))return
 bank.define('swordHand',12,closedHand)
 articulatedHand(bank)
 for(let i=0;i<2;i++)bank.define('visor'+i,9,b=>visor(b,i))
 bank.define('rerebrace',18,shoulderGuard)
 bank.define('cuirass',12,breast)
 for(let name of ['visor0','visor1','rerebrace','cuirass'])bank.pools.get(name).trim=true
 for(let i=0;i<3;i++)bank.define('spall'+i,21,b=>splitSteel(b,i))
 bank.define('leftSleeve',19,b=>sleeve(b,false))
 bank.define('plateSleeve',21,b=>sleeve(b,true))
}


// Broken plates separate along their seams. Intact pieces use the original
// full mesh for theft; a fractured cuirass cannot eject a second whole torso.
function splitSteel(b,kind){
 const k=kind%3
 const outline=[
 [[-.238,.046],[-.191,.163],[.176,.192],[.219,.131],[.171,.003],[.034,-.11],[-.029,-.077],[-.021,-.131],[-.154,-.187],[-.141,-.029]],
 [[-.119,.181],[-.036,.109],[.061,.132],[.149,.194],[.182,-.034],[.093,-.206],[-.012,-.219],[.041,-.131],[-.096,-.168]],
 [[-.144,.086],[-.016,.148],[.174,.076],[.211,.022],[.019,-.039],[-.057,-.152],[-.206,-.138],[-.123,-.047]]
 ][k]
 b.plate(outline,0,.039,black,.012,rim)
 b.plate(outline.map(([x,y])=>[.937*x,.843*y]),.024,.029,k===1?iron:smoke,.007,silver)
 for(let i=0;i<3;i++){
  const p=outline[i],q=outline[i+1]
  const at=v=>[v[0]*.897,v[1]*.726,.041]
  b.rod(at(p),at(q),.004,i===0?brass:rim,5)
  rivet(b,at(q),.009)
 }
 for(let s of signs)b.tube([[.03*s,.061,-.021],[.079*s,.046,-.057],[.084*s,-.013,-.064],[.16*s,-.117,-.061]],.009,s===1?rust:black,8,4,.004)
}


// Guard regalia sits on the plate, never on the body below it. A collector's
// headpiece therefore travels with the stolen helm.
function visor(b,rank){
 const edge=rank===0?rim:brass
 for(const s of signs){
  const u=s*.619
  b.node([0,0,.323],[0,u,0],1,c=>{
   // Recessed, tapered optic with a second eyelid of blackened steel.
   const lip=[[s*.018,-.133],[s*.219,-.011],[s*.244,.013],[s*.168,-.075],[s*.081,-.128]]
   c.plate(lip,.047,.017,black,.004,iron)
   c.plate([[s*.033,-.126],[s*.228,-.017],[s*.169,-.064],[s*.086,-.116]],.057,.006,coal,.001,brass)
   c.plate([[s*.034,-.112],[s*.202,.003],[s*.241,-.011],[s*.071,-.1],[s*.029,-.123]],.062,.009,smoke,.003,edge)
   c.disc([s*.218,-.044,.063],.014,.012,iron,9)
   c.disc([s*.218,-.044,.07],.006,.004,bronze,8)
   for(let j=0;j<5;j++){
    const x=.164+j*.015
    c.block([s*x,-.165+j*.002,.053],[.011,.086-j*.004,.009],black,.003,iron,[0,0,-s*.374])
    c.rod([s*(x+.002),-.193,.058],[s*(x+.02),-.137,.058],.0018,j===2?edge:rim,4)
   }
   for(const p of [[.186,-.094],[.123,-.247],[.071,-.3]])rivet(c,[s*p[0],p[1],.049],.008,edge)
   // Hinged leather cheek lining below the respirator.
   c.tube([[s*.238,-.024,.039],[s*.211,-.199,.035],[s*.107,-.293,.039],[s*.062,-.344,.027]],.008,iron,11,5,.004)
  })
  // Narrow upper ridge follows the curvature of the forged shell.
  const contour=[[s*.005,-.113,.417],[s*.082,-.049,.366],[s*.163,-.001,.302],[s*.228,.044,.214],[s*.293,.077,.111]]
  b.tube(contour,.008,edge,16,5,.006)
  if(rank>0){
   b.tube([[s*.013,-.106,.424],[s*.033,.008,.412],[s*.046,.177,.339],[s*.03,.329,.218],[s*.009,.419,-.027]],.006,black,17,5,.002)
   for(let j=0;j<4;j++){
    let y=.122+j*.056
    b.rod([s*.054,y,.378-.03*j-.008*j*j],[s*.097,y+.029,.349-.031*j-.008*j*j],.003,j%2?edge:iron,5,.001)
   }
   // Ear fins, vent housings, serrations and seal wire.
   b.node([s*.32,.014,-.084],[0,s*PI/2,-s*.077],1,c=>{
    c.plate([[s*-.123,.147],[s*.12,.391],[s*.247,.628],[s*.17,.163],[s*.049,-.003]],.046,.028,smoke,.009,edge)
    c.tube([[s*-.081,.13,.073],[s*.103,.361,.073],[s*.227,.599,.074]],.006,edge,9,5,.001)
    for(let i=0;i<5;i++){
     c.rod([s*(.047+i*.021),.184+i*.028,.082],[s*(.109+i*.011),.186+i*.035,.079],.004,black,5,.002)
    }
   })
   b.tube([[s*.283,-.072,-.063],[s*.289,-.188,-.037],[s*.243,-.297,.113],[s*.119,-.332,.217]],.013,black,14,7,.009)
   b.tube([[s*.317,-.068,-.037],[s*.297,-.21,.018],[s*.242,-.282,.146],[s*.173,-.298,.228]],.006,edge,16,5,.003)
  }
  for(let j=0;j<4;j++){
   const h=-.19-j*.031,x=.026+.004*j
   b.rod([s*.013,h,.357],[s*(x+.026),h-.015,.342],.006,j===2?bronze:rim,6,.004)
  }
 }
 b.plate([[0,-.041],[-.031,-.112],[0,-.186],[.031,-.112]],.405,.027,black,.006,edge)
 b.plate([[0,-.067],[-.013,-.117],[0,-.146],[.013,-.117]],.418,.008,rank>0?bronze:iron,.002,edge)
 if(rank>0)rivet(b,[0,-.114,.424],.009,pale)
}
function breast(b){
 for(let side of signs){
  const s=side
  b.node([0,0,.267],[0,s*.422,-s*.071],1,c=>{
   const high=[[s*.036,.313,.241],[s*.211,.395,.241],[s*.411,.468,.241],[s*.538,.342,.241]]
   c.tube(high,.009,black,12,6,.006)
   c.tube(high.map(([x,y,z])=>[x,y-.013,z+.004]),.004,silver,11,4,.002)
   for(let j=0;j<5;j++){
    const x=.131+.063*j
    rivet(c,[s*x,.287+.024*j,.244],.009,j===0?brass:rim)
   }
   for(let j=0;j<3;j++){
    const x=.149+.027*j
    c.rod([s*x,.173+.014*j,.243],[s*(x+.022),.211+.014*j,.246],.004,black,5)
   }
   const band=[[.048,-.037],[.213,.031],[.441,.122],[.456,.091],[.161,-.063],[.063,-.079]]
   c.plate(band.map(([x,y])=>[x*s,y]),.212,.013,black,.006,brass)
   for(let j=0;j<6;j++)rivet(c,[s*(.102+j*.055),-.034+j*.024,.221],.007,j%3?iron:brass)
   // Arrowed vents on each abdominal plate.
   for(let j=0;j<4;j++){
    const y=-.119-j*.136,x=.407-.041*j,z=.091-.038*j+.069
    c.rod([s*.086,y-.101,z],[s*(x-.034),y-.051,z],.007,black,5,.004)
    c.rod([s*.095,y-.117,z],[s*(x-.031),y-.072,z],.005,brass,5,.003)
    c.rod([s*.079,y-.055,z],[s*.079,y-.011,z],.008,iron,6,.011)
   }
  })
  // Counter-running rails latch the two halves together.
  b.tube([[.068*s,.283,.491],[s*.078,.141,.49],[s*.079,-.031,.446],[s*.066,-.174,.371],[s*.059,-.491,.253],[s*.065,-.732,.211]],.016,black,16,6,.013)
  b.tube([[.071*s,.27,.509],[s*.09,.091,.491],[s*.091,-.019,.447],[s*.083,-.172,.38],[s*.079,-.491,.267],[s*.071,-.73,.218]],.004,brass,14,4,.003)
  b.node([s*.316,.472,.382],[-.221,s*.237,-s*.383],1,c=>{
   c.disc([0,0,0],.083,.022,smoke,16)
   c.gear([0,0,.013],.063,.015,iron,17)
   c.disc([0,0,.023],.046,.026,black,13)
   c.ring([0,0,.037],.032,.006,brass,null,15,5)
   c.disc([0,0,.043],.016,.009,bronze,9)
   c.box([0,0,.049],[.009,.033,.007],black,[0,0,.85])
  })
 }
 b.node([0,-.007,.519],null,1,c=>{
  c.plate([[0,.174],[.076,.054],[.053,-.099],[0,-.184],[-.053,-.099],[-.076,.054]],.001,.033,smoke,.009,rim)
  for(const s of signs){
   c.rod([0,.137,.022],[s*.058,.049,.022],.006,brass,6)
   c.rod([s*.058,.049,.022],[0,-.141,.022],.005,bronze,6,.002)
  }
  c.plate([[0,.073],[.026,.028],[.013,-.049],[0,-.074],[-.013,-.049],[-.026,.028]],.025,.009,black,.003,brass)
  c.plate([[0,.055],[.01,.021],[0,-.041],[-.01,.021]],.032,.004,life,.002,gut)
  for(let j of [-1,1])rivet(c,[0,j*.102,.019],.01)
 })
}
function shoulderGuard(b){
 for(let j=0;j<3;j++){
  const y=.223-.123*j,z=.293+.025*j,w=.206+.026*j
  const forward=(x,y0)=>[x*w,y0+y,z-.073*x*x]
  const line=[forward(-1,.11),forward(-.27,.065),forward(.74,.122),forward(1,.044)]
  const low=[forward(-.931,.017),forward(-.229,-.046),forward(.71,.017),forward(.936,-.043)]
  for(let i=0;i<3;i++){
   b.face([line[i],low[i],low[i+1],line[i+1]],j===1?smoke:blue)
   b.rod(low[i],low[i+1],.006,j===0?brass:rim,6)
  }
  for(let k of [-.69,.591])rivet(b,forward(k,.041),.011,rim)
 }
 for(let s of signs)b.node([s*.356,.041,.016],[0,s*1.57,-s*.342],1,c=>{
  c.plate([[-.194,.2],[.101,.252],[.227,.133],[.158,-.058],[-.01,-.196],[-.181,-.039]],.083,.034,smoke,.014,iron)
  c.disc([0,.061,.118],.103,.022,black,21)
  c.gear([0,.061,.134],.093,.021,bronze,19)
  c.disc([0,.061,.146],.072,.013,iron,17)
  c.ring([0,.061,.155],.059,.004,brass,null,19,4)
  c.plate([[0,.133],[.019,.088],[0,-.047],[-.019,.088]],.161,.007,black,.004,pale)
  for(let j of signs){rivet(c,[j*.103,-.026,.111]);rivet(c,[j*.121,.187,.119])}
 })
}


// Separate metacarpals and hinged phalanges. The palm faces -Y, the wrist
// is at -Z. Positive X is the thumb side of the right glove.
function articulatedHand(bank){
 for(const sign of [-1,1])bank.define('metacarpus'+sign,8,b=>{
  b.orb([0,-.013,-.012],[.128,.074,.134],hide,13)
  b.orb([sign*.061,-.036,-.02],[.086,.059,.126],black,11)
  b.disc([0,0,-.11],.119,.096,cloth,16)
  for(let z of [-.138,-.089])b.ring([0,0,z],.114,.008,brass,null,18,6)
  b.node([0,.057,-.018],[-PI*.5,0,0],1,c=>{
   const strip=[[-.108,-.109],[-.054,-.129],[.039,-.129],[.116,-.097],[.099,.054],[.053,.104],[-.046,.104],[-.097,.061]]
   c.plate(strip,0,.063,smoke,.017,rim)
   for(let j=0;j<3;j++){
    const x=(j-1)*.067
    c.plate([[x-.029,-.094],[x,-.116],[x+.03,-.094],[x+.019,.057],[x,.073],[x-.017,.049]],.036,.016,j===1?iron:blue,.005,rim)
    rivet(c,[x,-.073,.046],.009,brass)
    c.box([x,.004,.046],[.004,.088,.004],j===1?bronze:black)
    for(let k=0;k<4;k++)c.box([x+.014,.013*k-.029,.046],[.012,.003,.003],brass,[0,0,.496])
   }
   for(let s of signs)for(let y of [.031,.05,.069])c.box([s*.062,y,.047],[.039,.003,.006],silver,[0,0,-.71*s])
  })
  for(let j=0;j<4;j++){
   const k=(j-1.5)/1.5,x=k*.093
   b.tube([[x*.689,-.075,-.131],[x*.87,-.085,-.037],[x,-.046,.049],[x,.014,.096]],.012,j===1?gut:cloth,8,6)
   b.tube([[x*.89,.086,-.091],[x,.092,.03],[x,.081,.079],[x,.046,.128]],.006,j%2?P.iron:bronze,8,5)
  }
  for(const s of signs){
   b.rod([s*.112,-.028,-.074],[s*.121,.043,.063],.024,iron,9,.017)
   b.tube([[s*.079,.093,-.051],[s*.122,.047,-.019],[s*.123,.014,.022],[s*.093,.027,.093]],.006,rim,7,5)
  }
  for(let i=0;i<13;i++)b.rod([-.078+i*.013,.074,-.105],[-.076+i*.013,.082,-.129],.0035,suture,4)
 })
 for(let j=0;j<3;j++){
  const len=[.101,.075,.062][j],width=[.033,.031,.028][j]
  bank.define('phalanx'+j,78,b=>{
   b.rod([0,0,0],[0,0,len],width,hide,9,.87*width)
   b.orb([0,0,0],[width*1.126,width*1.17,width*1.129],cloth,9)
   b.disc([0,0,.007],width*.918,width*2.216,iron,10,[0,PI*.5,0])
   for(let s of signs){
    b.disc([width*1.136*s,0,.007],width*.573,.007,brass,9,[0,PI*.5,0])
    b.disc([width*1.236*s,0,.007],width*.31,.009,black,7,[0,PI*.5,0])
   }
   b.node([0,width*.759,len*.414],[-PI*.5,0,0],1,c=>{
    c.plate([[-width*.97,-len*.361],[0,-len*.517],[width*.97,-len*.364],[width*.937,.407*len],[width*.583,.629*len],[-width*.646,.611*len],[-width*.941,.378*len]],0,.029,j===0?smoke:blue,.008,rim)
    c.box([0,len*.217,.016],[width*1.591,.005,.006],j===0?brass:iron)
    c.box([0,len*.017,.016],[.006,len*.316,.007],black)
    if(!j)rivet(c,[0,-.009,.017],.012,bronze)
   })
   for(const s of signs)b.rod([s*width*.89,width*.749,-.006],[s*width*.71,width*.713,len*.86],.0042,s===1?brass:rim,5)
   if(j===2){
    b.orb([0,-.003,len],[.023,.024,.021],black,8)
    b.block([0,.017,len*.86],[.037,.018,.041],smoke,.006,silver)
   }
  })
 }
}
export function knuckles(emit,p,q,sign,size,fold,fx,spread=.011){
 const world=u=>place(p,q,vec(u).multiplyScalar(size))
 const lengths=[.101,.075,.062]
 emit('metacarpus'+sign,p,q,size,fx)
 for(let i=0;i<4;i++){
  const f=clamp(fold*(1+i*.054)+.026*i)
  let x=(1.5-i)*.063*sign,h=1-.063*Math.abs(1-i)-.082*(i===3)
  let joint=world([x,.023-.006*Math.abs(i-1),.101-.014*(i-1)**2])
  let curl=q.clone().multiply(rot(.142+1.131*f,(1.5-i)*spread*sign*(1-.919*f),-.063*sign))
  for(let j=0;j<3;j++){
   if(j)curl.multiply(rot(j===1?.193+1.367*f:.137+1.034*f))
   emit('phalanx'+j,joint,curl,size*h,fx)
   joint=place(joint,curl,[0,0,size*lengths[j]*h])
  }
 }
 let thumb=world([sign*.096,-.034,-.064])
 const frames=[rot(.381+fold*.347,sign*(.793-.247*fold),-sign*1.173),rot(.369,sign*(-.31-.46*fold)),rot(.431,-sign*(.196+.271*fold))]
 let turn=q.clone()
 for(let j=0;j<3;j++){
  turn.multiply(frames[j])
  emit('phalanx'+j,thumb,turn,[size*1.306,size*1.397,size*1.211],fx)
  thumb=place(thumb,turn,[0,0,size*lengths[j]*1.197])
 }
}
