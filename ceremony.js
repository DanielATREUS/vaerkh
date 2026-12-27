// The black guard. Each plate has a scribed edge, undercut, shell and liner.
import {T,V,vec,rot,Q,PI,TAU,P,tint,aim,polar,random,mix,clamp} from './forge.js'
const sides=[-1,1]
const blue=tint(0x516676,.78,.224,-1),blade=tint(0x9bafbb,.94,.207,-1),gun=tint(0x334453,.78,.276,-1)
const coal=tint(0x131b20,.44,.329,-1),jet=tint(0x0c1218,.27,.25,-1),rubber=tint(0x0f141a,.19,.592),alloy=tint(0x607583,.91,.211,-1)
const gold=tint(0xb49971,.859,.36),lip=tint(0xd2803b,.93,.303),glass=tint(0x141d29,.69,.149,-1)
const alive=tint(0xff9834,.24,.31,3.98),sliver=tint(0x71d6e5,.51,.29,2.38)
function panel(b,loops,c,alt=null){
 for(let j=1;j<loops.length;j++)for(let i=1;i<loops[j].length;i++){
  const a=loops[j-1],d=loops[j],m=alt?.(j,i)||c
  b.face([a[i-1],a[i],d[i],d[i-1]],m)
 }
}
function screw(b,p,r=.011,c=blade,q=null){
 const a=vec(p),n=V(0,0,1).applyQuaternion(q||Q())
 b.disc(a,r,r*.44,c,9,q)
 b.disc(a.addScaledVector(n,r*.24),r*.48,r*.139,jet,6,q)
}
function harness(b,pts,r,col,clips=3){
 b.tube(pts,r,col,15,7)
 let curve=new T.CatmullRomCurve3(pts.map(vec),false,'catmullrom',.45)
 for(let i=0;i<clips;i++){
  let t=(i+1)/(clips+1),p=curve.getPointAt(t),n=curve.getTangentAt(t)
  b.rod(p.clone().addScaledVector(n,-r*.481),p.clone().addScaledVector(n,r*.481),r*1.259,i%3===0?gold:alloy,7)
 }
}
// Parametric ogive. Brow folds sweep to a narrow point, standing proud of a nearly black ceramic visor.
function crownPoint(a,k,offset=0){
 let front=clamp(Math.cos(a),0,1)
 let point=Math.pow(front,1.51)*(1.-Math.abs(Math.sin(a))*.57)
 let edge=.068-.188*point
 let h=k*PI*.52
 let radius=Math.cos(h)*(.996+.061*Math.sin(k*PI))
 let x=Math.sin(a)*(.303+offset)*radius
 let y=edge+( .414+offset-edge)*Math.sin(h)
 let z=(.332+offset+.068*point)*Math.cos(a)*radius-.046*k
 return [x,y,z]
}
export function helm(b){
 const r=random(799)
 // Machined shell and inset central strip. Wide arcs are smoothed while the cheek edges stay faceted.
 const g=new T.BufferGeometry(),v=[],idx=[]
 const meridians=84,rings=20
 for(let j=0;j<=rings;j++)for(let i=0;i<=meridians;i++){
  let a=(i/meridians-.5)*TAU
  v.push(...crownPoint(a,j/rings*.961,.002))
  if(i<meridians&&j<rings){
   let id=i+j*(meridians+1);idx.push(id,id+1,id+meridians+1,id+1,id+meridians+2,id+meridians+1)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
 b.mesh(g,gun)
 b.orb([0,.021,-.039],[.268,.337,.282],jet,24)
 b.loft([[-.222,-.086,.164,.124],[-.046,-.104,.261,.222],[.146,-.137,.229,.204],[.249,-.166,.164,.197],[.314,-.189,.071,.152],[.352,-.134,.043,.063]],glass,18)
 // Six interlocking plates on the front and rear of the mask.
 for(let s of sides){
  const arc=(from,to,n,k,o)=>Array.from({length:n+1},(_,i)=>crownPoint(s*mix(from,to,i/n),k,o))
  let band=[arc(0,2.55,33,-.042,-.011),arc(0,2.55,33,-.029,.009),arc(0,2.55,33,.054,.014),arc(0,2.55,33,.075,.006)]
  panel(b,band,blue,(j,i)=>j===1?coal:j===3?alloy:i>19?gun:null)
  const flank=[]
  for(let i=0;i<12;i++){
   let k=.077+.0723*i
   let f=.518+.513*k
   flank.push(arc(f,f+.116,5,k,.006))
  }
  panel(b,flank,blue)
  for(let [a,m] of [[.473,jet],[.498,alloy],[.646,jet],[1.365,coal],[2.57,jet]]){
   let path=Array.from({length:15},(_,j)=>crownPoint(s*(a+j*(a>1?.009:.027)),.089+.057*j,.007))
   b.tube(path,.0042,m,15,5)
  }
  b.tube([crownPoint(s*.144,.149,.007),crownPoint(s*.251,.171,.007),crownPoint(s*.419,.224,.008),crownPoint(s*.594,.398,.008)],.0037,jet,9,5)
  b.tube([crownPoint(s*.021,-.047,.001),crownPoint(s*.426,-.037,.003),crownPoint(s*.879,-.04,.001)],.0053,s===1?gold:lip,10,5)
  for(let j=0;j<7;j++){
   let a=.117+.194*j
   screw(b,crownPoint(a*s,.014,.017),.0072,alloy,rot(0,s*a))
  }
  // Narrow upper slit, inset lower breathing mask. Optical fibers run behind the chamfer.
  b.node([0,0,.323],[0,s*.619,0],1,k=>{
   k.plate([[0,-.116],[s*.264,.026],[s*.274,-.09],[s*.186,-.233],[s*.078,-.309],[s*.017,-.157]],.005,.041,glass,.012,jet)
   k.plate([[s*.017,-.138],[s*.226,-.012],[s*.133,-.091],[s*.052,-.132]],.032,.014,coal,.007,gun)
   k.plate([[s*.072,-.118],[s*.185,-.049],[s*.148,-.079]],.042,.006,alive,.0012,lip)
   k.plate([[s*.054,-.171],[s*.139,-.132],[s*.09,-.301],[s*.064,-.342],[s*.022,-.325]],.024,.041,gun,.014,alloy)
   k.plate([[s*.156,-.113],[s*.291,.012],[s*.268,-.157],[s*.177,-.249],[s*.116,-.283]],.013,.051,coal,.009,gun)
   k.tube([[s*.157,-.134,.051],[s*.141,-.185,.052],[s*.13,-.227,.051]],.0048,alive,4,5)
   for(let j=0;j<4;j++)k.box([s*(.179+.014*j),-.155-.008*j,.042],[.007,.043,.009],jet,[0,0,-s*.434])
   screw(k,[s*.204,-.099,.044],.008,alloy)
   k.disc([s*.097,-.287,.039],.011,.011,alive,7)
  })
  // Titanium aural guard with a hollow inner blade and a bank of louvres.
  b.node([s*.254,.023,-.082],[0,s*PI/2,-s*.054],1,k=>{
   k.disc([0,0,0],.159,.063,coal,19)
   k.gear([0,0,.041],.132,.035,gun,22)
   k.disc([0,0,.081],.097,.054,jet,22)
   k.ring([0,0,.108],.077,.009,alloy,null,20,5)
   k.disc([0,0,.119],.056,.022,gun,9)
   k.disc([0,0,.137],.027,.007,lip,6)
   k.plate([[s*-.122,.138],[s*.108,.356],[s*.286,.552],[s*.253,.089],[s*.123,-.092],[s*-.027,-.139]],.045,.068,gun,.019,blade)
   k.plate([[s*-.173,.132],[s*.007,.332],[s*.172,.566],[s*.094,.136],[s*-.013,-.009]],.094,.042,blue,.013,alloy)
   k.plate([[s*-.141,.136],[s*.033,.34],[s*.142,.503],[s*.07,.18],[s*-.025,.082]],.119,.014,gun,.008,blue)
   k.plate([[s*-.117,.153],[s*-.095,.194],[s*.133,.487],[s*.077,.328]],.133,.008,sliver,.006,blade)
   k.plate([[s*-.132,.071],[s*-.298,-.021],[s*-.206,-.114],[s*-.027,-.239],[s*.083,-.187]],.081,.059,gun,.019,coal)
   for(let j=0;j<8;j++){
    k.box([s*(-.114+.021*j),.132+.019*j,.132],[.018,.054,.011],jet,[0,0,s*.241])
    k.box([s*(-.11+.021*j),.137+.019*j,.138],[.007,.047,.005],alloy,[0,0,s*.241])
   }
   for(let i=0;i<5;i++)screw(k,polar([0,0,.123],.117,2.09+i*.744),.008,alloy)
  })
  for(let j=0;j<6;j++){
   let x=s*(.267-j*.0193),z=-.029-.035*j
   harness(b,[[x,-.073,z],[x*.91,-.223,z-.018],[x*.721,-.357,z-.051],[x*.561,-.48,-.09]],j===3?.0081:.0161,[jet,gold,coal,alive,rubber,gun][j],3)
  }
 }
 b.plate([[-.061,-.144],[0,-.168],[.061,-.144],[.104,-.282],[0,-.372],[-.104,-.282]],.236,.106,gun,.024,alloy)
 b.plate([[-.044,-.168],[0,-.18],[.044,-.168],[.032,-.341],[0,-.356],[-.032,-.341]],.319,.046,coal,.011,gun)
 for(let i=0;i<4;i++)b.box([0,-.211-.024*i,.342],[.052-.003*i,.009,.014],jet)
 // Rear skull, vents, access hatches and an external cable leash.
 for(let i=-3;i<=3;i++){
  let a=PI+i*.142
  b.node([Math.sin(a)*.273,-.062,Math.cos(a)*.287],[0,a,0],1,k=>{
   k.block([0,0,0],[.036,.203,.072],gun,.012,alloy)
   k.box([0,-.013,.038],[.011,.114,.008],i===0?alive:jet)
   screw(k,[0,.073,.04],.006)
  })
 }
 b.tube([[0,.224,-.291],[0,.145,-.321],[0,.051,-.342],[0,-.06,-.338]],.011,jet,8,7)
 for(let i=-2;i<=2;i++)b.box([i*.04,.129,-.328+Math.abs(i)*.005],[.014,.016,.009],i===0?alive:gold)
}


export function torso(b){
 b.loft([[-.32,.154,.221,.319],[-.239,.037,.459,.436],[.067,.041,.508,.517],[.249,.097,.34,.291],[.324,.114,.156,.163]],jet,18)
 b.rod([0,-.897,0],[0,.695,0],.148,rubber,18,.207)
 for(let i=0;i<8;i++)b.rod([0,-.874+i*.092,0],[0,-.824+i*.092,0],.202+.021*Math.sin(i),i%2?P.iron:rubber,12)
 for(let i=0;i<11;i++){
  let y=.313+i*.031
  b.rod([0,y,0],[0,y+.021,0],.188+.022*Math.sin(i),i%3?coal:alloy,24)
 }
 for(let s of sides){
  // Scapula cables pass through a two-piece gorget into the neck.
  for(let j=0;j<6;j++){
   let x=s*(.11+.0181*j),z=.146-.039*j
   harness(b,[[s*.34,.236,z],[x*1.214,.379,z+.054],[x,.566,z],[x*.86,.681,z-.041]],j===1?.009:.0173,[rubber,alive,gun,lip,jet,coal][j],4)
  }
  b.node([0,0,.267],[0,s*.422,-s*.071],1,k=>{
   // Chest plates overlap like a cuirass. Black grooves carry two narrow luminous fibres.
   k.plate([[s*.013,.287],[s*.131,.381],[s*.434,.443],[s*.567,.239],[s*.368,.012],[s*.105,-.134],[s*.012,-.074]],.079,.207,coal,.041,gun)
   k.plate([[s*.012,.307],[s*.265,.397],[s*.427,.481],[s*.554,.336],[s*.51,.198],[s*.271,.121],[s*.123,.014],[s*.029,.028]],.149,.176,blue,.044,alloy)
   k.plate([[s*.078,.202],[s*.323,.28],[s*.428,.396],[s*.511,.339],[s*.441,.227],[s*.253,.176],[s*.106,.087]],.237,.008,gun,.006,coal)
   k.plate([[s*.003,.011],[s*.106,.005],[s*.242,.113],[s*.51,.178],[s*.449,-.055],[s*.336,-.146],[s*.181,-.187],[s*.081,-.099]],.132,.15,gun,.043,blue)
   k.plate([[s*.034,.017],[s*.112,-.022],[s*.226,.048],[s*.364,.076],[s*.233,.013],[s*.094,-.093]],.21,.012,blue,.008,gun)
   k.plate([[s*.314,.351],[s*.366,.396],[s*.324,.325],[s*.227,.306]],.249,.013,sliver,.008,alloy)
   k.tube([[s*.022,.06,.237],[s*.101,.037,.245],[s*.268,.158,.241],[s*.511,.213,.232]],.006,jet,7,5)
   for(let j=0;j<4;j++)screw(k,[s*(.132+.096*j),.304+.032*j,.241],.009,j%2?gun:alloy)
   k.plate([[s*.113,.393],[s*.217,.476],[s*.422,.593],[s*.567,.373],[s*.461,.363],[s*.366,.449]],.077,.152,gun,.023,blue)
   k.box([s*.31,.474,.16],[.09,.016,.018],alive,[0,0,s*.427])
   for(let j=0;j<4;j++){
    let y=-.119-j*.136,x=.407-.041*j,z=.091-.038*j
    k.plate([[s*.045,y-.027],[s*x,y+.037],[s*(x-.024),y-.098],[s*.107,y-.162],[s*.037,y-.111]],z,.122,j%2?gun:coal,.029,j%2?blue:gun)
    k.box([s*(x*.5+.047),y-.052,z+.065],[x*.536,.013,.006],jet,[0,0,s*.128])
    screw(k,[s*(x-.074),y-.023,z+.064],.011,gold)
   }
  })
  b.node([s*.332,.421,.042],[.376,s*.227,-s*.618],1,k=>{
   k.block([0,0,0],[.212,.327,.573],coal,.071,gun)
   k.block([0,.076,.089],[.154,.229,.373],blue,.043,gun)
   k.disc([0,.131,.224],.079,.144,gun,12,[-.46,0,0])
   k.disc([0,.158,.31],.053,.067,alloy,8,[-.46,0,0])
   k.disc([0,.174,.344],.03,.026,jet,6,[-.46,0,0])
  })
  for(let j=0;j<5;j++){
   let x=s*(.449+.018*j),z=-.204+.068*j
   harness(b,[[x*.87,.182,z],[x,-.21,z],[x*.706,-.44,z-.052],[s*.212,-.847,.036]],j===1?.016:.024,[jet,lip,rubber,gun,rubber][j],4)
  }
  harness(b,[[s*.407,.047,.149],[s*.522,.312,.127],[s*.411,.452,-.123],[s*.306,.271,-.42],[s*.44,-.061,-.366]],.038,rubber,5)
  b.node([s*.346,.198,-.194],[0,s*(PI-.578),-.096*s],1,k=>{
   k.plate([[-s*.199,.363],[s*.091,.427],[s*.28,.172],[s*.17,-.41],[-s*.123,-.567],[-s*.222,-.318]],.186,.163,gun,.041,alloy)
   for(let i=0;i<4;i++){
    k.box([s*.023,-.113+i*.069,.264],[.264,.038,.033],coal,[0,0,s*.193])
    k.box([s*.023,-.112+i*.069,.286],[.192,.009,.014],i===1?alive:alloy,[0,0,s*.193])
   }
   for(let i of sides)screw(k,[s*.101,i*.232,.269],.017,blade)
  })
  // Twin comms needles, serial plates and capillary cooling runs.
  for(let j=0;j<2;j++){
   let x=s*(.363+.057*j),h=.874-.206*j
   b.rod([x,.251,-.272],[x*1.287,h,-.314],.039,gun,8,.014)
   b.rod([x*1.235,h-.075,-.311],[x*1.3,h+.131,-.33],.024,alloy,6,.007)
  }
  b.tube([[s*.346,.386,-.18],[s*.471,.171,-.367],[s*.346,-.15,-.432],[s*.216,-.421,-.237]],.015,sliver,9,6)
 }
 b.block([0,.073,.457],[.09,.571,.091],jet,.013,gun)
 for(let i=0;i<7;i++){
  b.block([0,.294-i*.072,.501],[.059,.063,.041],gun,.009,alloy)
  b.box([0,.294-i*.072,.526],[.028,.009,.008],i%4?jet:alive)
 }
 for(let i=0;i<7;i++){
  let y=-.811+i*.123
  b.block([0,y,-.239],[.139,.091,.119],gun,.021,alloy)
  b.box([0,y,-.306],[.084,.019,.016],i%2?jet:lip)
 }
 // Escapement, flywheel and six-point iris, visible over the shoulder in play.
 b.node([0,.079,-.364],[0,PI,0],1,k=>{
  k.gear([0,0,0],.368,.173,gun,32)
  k.disc([0,0,.091],.329,.078,coal,32)
  k.ring([0,0,.132],.303,.017,alloy,null,48,7)
  k.ring([0,0,.149],.25,.016,lip,null,48,6)
  k.ring([0,0,.167],.209,.011,sliver,null,48,6)
  k.disc([0,0,.146],.19,.058,glass,24)
  k.disc([0,0,.206],.097,.022,P.turq,16)
  for(let i=0;i<28;i++){
   let a=i*TAU/28
   k.node([0,0,0],[0,0,a],1,w=>{
    w.box([0,.266,.149],[.016,.031,.018],i%7===0?alive:gun)
    if(i%4===0){
     w.plate([[-.018,.073],[.057,.072],[.028,.127],[.017,.222],[-.039,.212]],.21,.044,gun,.012,alloy)
     screw(w,[0,.171,.236],.009,lip)
    }
   })
  }
  k.ring([0,0,.249],.084,.013,gun,null,24)
  k.disc([0,0,.256],.06,.021,P.aqua,12)
 })
}
export function shoulder(b){
 b.orb([0,-.013,0],[.293,.261,.306],rubber,18)
 for(let j=0;j<3;j++){
  let y=.251-.145*j,w=.299+j*.031
  b.rod([0,y-.178,0],[0,y,0],w,coal,12,w-.056)
  b.rod([0,y-.188,0],[0,y-.158,0],w+.009,j===0?blue:gun,12,w)
 }
 b.loft([[-.359,.081,.132,.149],[-.256,.138,.311,.183],[-.062,.137,.363,.217],[.211,.117,.346,.182],[.356,.068,.186,.113]],gun,12,0,TAU,true,(i,j)=>i===2||i===3?blue:j===1?coal:null)
 for(let s of sides){
  b.node([s*.312,.052,0],[0,s*PI/2,-s*.359],1,k=>{
   k.plate([[-.357,.106],[-.162,.317],[.148,.344],[.361,.138],[.263,-.112],[-.122,-.211],[-.306,-.076]],0,.153,coal,.034,gun)
   k.plate([[-.334,.156],[-.097,.314],[.181,.278],[.327,.144],[.197,-.081],[-.027,-.121],[-.236,.013]],.047,.138,blue,.041,alloy)
   k.plate([[-.223,.116],[-.141,.212],[.092,.221],[.219,.143],[.113,.113],[-.049,.142],[-.133,.063]],.119,.013,gun,.008,jet)
   k.box([.106,.151,.137],[.071,.009,.011],sliver)
   for(let a of [-1,1])screw(k,[a*.144,.054,.123],.014)
   k.disc([-.023,-.223,.009],.078,.043,gun,14);k.disc([-.023,-.223,.042],.044,.044,jet,7)
  })
 }
 b.node([0,.046,.297],[-.164,0,0],1,k=>{
  k.block([0,.021,0],[.261,.187,.117],gun,.037,blue)
  k.box([0,.051,.07],[.108,.019,.025],lip)
  for(let s of sides)screw(k,[s*.079,.021,.063],.012,blade)
 })
 for(let i=0;i<8;i++){
  let a=TAU*i/8
  b.orb([Math.sin(a)*.341,-.134,Math.cos(a)*.341],.02,i%2?gold:alloy,8)
 }
}


// In the exploded view the actuator sleeve extends, keeping both nerve bundles attached.
export function conduit(b){
 const r=random(96211)
 b.disc([0,0,.49],.076,1.08,jet,12,null,.064)
 for(let j=0;j<12;j++){
  const p=j/12
  b.disc([0,0,p+.037],.097+.009*Math.cos(j*2.7),.051,j%3?coal:alloy,9,null,.078)
  b.disc([0,0,p+.062],.077,.009,j%2?lip:gold,8)
 }
 for(let i=0;i<17;i++){
  const a=i/17*TAU
  let path=Array.from({length:18},(_,j)=>{
   let t=j/17,bend=Math.sin(t*PI),q=a+.527*bend+.218*Math.sin(6*t+a)
   let rad=.106+.041*Math.cos(a*4.12)*bend+.059*bend
   return V(Math.sin(q)*rad,Math.cos(q)*rad,t)
  })
  b.tube(path,.012+.011*r(),[rubber,gun,lip,alive,coal,alloy,jet,gun,sliver][i%9],13,6,.007)
  for(let j of [2,13]){
   let p=path[j],q=path[j+1]
   b.rod(p,p.clone().lerp(q,.631),.026,i%2?lip:alloy,6,.018)
  }
 }
 for(let j of [.087,.866]){
  b.gear([0,0,j],.171,.057,gun,14)
  b.ring([0,0,j+.032],.144,.007,gold,null,16,5)
 }
}
export function reliquary(b){
 for(let side of sides){
  // Braided return lines, scorched fins, and two half-length back guards.
  b.node([side*.291,.183,-.301],[.042,-side*.41,-side*.286],1,m=>{
   m.plate([[side*.021,.017],[side*.111,.251],[side*.202,.359],[side*.259,.163],[side*.227,-.316],[side*.136,-.44],[side*.043,-.283]],-.021,.101,gun,.027,blue)
   for(let j=0;j<8;j++){
    let y=.158-.053*j
    m.box([side*.164,y,-.106],[.153-.003*j,.009,.067],j===3?lip:alloy,[0,0,side*.174])
    m.box([side*.162,y-.017,-.114],[.142,.018,.021],jet,[0,0,side*.174])
   }
   for(let z of [-.03,.024])m.rod([side*.199,.158,z],[side*.237,.479,z-.104],.027,alloy,7,.003)
  })
  for(let i=0;i<7;i++){
   let x=side*(.139+.021*i),s=i*.026
   let line=[[x,.59,-.106-s],[side*(.27+s),.43,-.313-s*.45],[side*(.41+s),.27,-.442+s*.11],[side*(.461+s),-.126,-.362+s],[side*(.281+s),-.342,-.252+s],[x,-.537,-.19+s]]
   b.tube(line,i===2?.007:.014,[lip,jet,alive,rubber,alloy,rubber,gun][i],16,6,.012)
  }
 }
}

