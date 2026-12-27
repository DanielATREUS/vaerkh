// The last storey houses a second organ on a porcelain truss. All of the
// moving tissue is local to the same severable node as its arterial socket.
import {P,V,place,rot,PI,TAU,random,polar,tint} from './forge.js'
import {patch} from './anatomy.js'
const sides=[-1,1]
const copper=tint(0xa05333,.711,.361),brass=tint(0xab7748,.837,.332),rim=tint(0xc79c68,.876,.318)
const oil=tint(0x191c21,.767,.348),iron=tint(0x3e4651,.792,.427),black=tint(0x161014,.403,.368)
const chrome=tint(0x8e8f82,.793,.226),ruby=tint(0xef2417,.171,.218,2.1),cell=tint(0x52141b,.274,.261,-1.276)
const meat=tint(0x731522,.264,.296,-1.276),raw=tint(0x321321,.164,.218,-1.276),fire=tint(0xff6429,.113,.265,2.37)
const amber=tint(0xf49b65,.163,.265,1.67),white=tint(0xc3b194,.141,.466,-.71),stone=tint(0x32353a,.196,.609,-.866)
const circum=[PI/2,0,0]
function lung(b){
 const randomize=random(461305)
 // A hooked, asymmetrical pear composed of four chambers. The dark valleys
 // between the ventricles contain braided copper arteries and articulation.
 for(const s of sides){
  const right=s>0
  b.node([s*.189,-.054,-.016],[.116,s*-.34,.38],1,n=>{
   const radii=V(right?.363:.299,right?.524:.596,.394)
   n.orb([0,0,0],radii,right?cell:meat,32)
   const vein=(u,a,off=.006)=>{
    const q=Math.cos(u)
    return V((radii.x+off)*q*Math.sin(a),Math.sin(u)*(radii.y+off),(radii.z+off)*q*Math.cos(a))
   }
   for(let j=0;j<7;j++){
    const seed=.5*randomize(),offset=-.89+.312*j
    const stem=v=>vein(v,offset+.213*Math.sin(5.5*v+seed)+.246*Math.cos(2.6*v+seed)+.032*Math.sin(17*v))
    const samples=Array.from({length:18},(_,l)=>stem(1.13-2.441*l/17))
    n.tube(samples,j%2?.0084:.0143,j===2?copper:j%3===0?raw:cell,21,5,.0029)
    for(let k=0;k<4;k++){
     let t=.892-.461*k+randomize()*.106,d=k%2?1:-1
     const line=[stem(t)]
     for(let l=1;l<6;l++){
      const v=t-l*.063
      line.push(vein(v,offset+.213*Math.sin(5.5*t+seed)+.246*Math.cos(2.6*t+seed)+.032*Math.sin(17*t)+d*(.046*l+.036*Math.cos(16*v))))
     }
     n.tube(line,.0067,k%2?raw:copper,7,4,.0016)
    }
   }
  })
  b.orb([s*.289,.268,-.067],[.231,.224,.239],right?meat:cell,17)
  b.orb([s*.144,.391,.041],[.139,.148,.23],raw,14)
 }
 b.orb([.184,-.387,-.063],[.236,.361,.252],cell,19,[.231,0,.341])
 for(let i=0;i<8;i++){
  const a=-1.047+.318*i,x=.169*Math.sin(a),z=.067+.26*Math.cos(a)
  let pts=[[x,.264,z],[x-.048,.488,z+.063],[x-.091,.691,z+.026],[x-.143,.746,z-.118],[x-.216,.607,z-.247],[x-.299,.417,z-.182]]
  b.tube(pts,.04+.019*randomize(),i%3?cell:copper,14,7,.035)
 }
 for(let i=0;i<4;i++){
  const p=[.047*i-.11,.269,.32],s=i%2?1:-1
  let path=[p,[-.193+.036*i,.059,.376],[-.088+.036*i,-.229,.381],[.096+.033*i,-.484,.229],[.297,-.67,.061]]
  b.tube(path,.029,i%2?raw:copper,16,6,.007)
  for(let j=0;j<4;j++){
   let x=path[1+j%2],p=V(...x)
   b.tube([p,p.clone().add(V(s*.051,-.087,.01)),p.clone().add(V(s*(.139+.038*j),-.13+.098*j,-.078)),V(s*.24,p.y-.18+.126*j,.13)],.012,j===3?brass:raw,10,5,.004)
  }
 }
 for(let s of sides){
  for(let i=0;i<4;i++){
   let u=.071*i+.167
   b.tube([[s*.211,u,.246],[s*.293,u+.016,.199],[s*.412,u-.086,.149],[s*.441,u-.177,.053],[s*.398,u-.306,-.011]],.019,i%2?meat:oldVein,12,5,.006)
  }
  let x=.419*s
  b.tube([[x,.219,.061],[x*1.361,.364,.074],[x*1.3,.576,-.116],[x*.69,.82,-.203],[x*.47,.994,-.119],[x*.37,1.419,-.054]],.061,s<0?oil:oldVein,21,9,.044)
  b.tube([[x,.212,.12],[x*1.26,.331,.163],[x*1.28,.639,-.091],[x*.773,.854,-.131],[x*.571,1.387,.131]],.028,copper,17,5)
  for(let i=0;i<3;i++)b.ring([x*.369,1.139+i*.106,-.05],.074,.023,i%2?brass:oil,circum,10,5)
 }
}
const oldVein=tint(0x591e26,.67,.241,-1.276)
function engine(b){
 b.node([0,0,0],[-.166,.149,-.169],1,k=>lung(k))
 // Suspended medical cage. The front is deliberately open to a blade.
 b.rod([0,1.327,0],[0,1.556,0],.198,oil,15,.381)
 b.rod([0,1.519,0],[0,1.59,0],.413,brass,16)
 b.rod([0,1.051,0],[0,1.427,0],.132,copper,11,.271)
 b.ring([0,.021,-.231],.771,.061,iron,null,36,7)
 b.ring([0,.021,-.179],.743,.018,brass,null,43,6)
 b.ring([0,.021,-.228],.829,.022,copper,null,37,5)
 b.ring([0,.021,-.226],.91,.013,brass,null,36,5)
 for(let i=0;i<37;i++){
  const a=i/37*TAU
  b.node([0,.021,-.211],[0,0,a],1,k=>{
   k.box([0,.856,0],[i%3?.016:.046,i%3?.119:.204,.068],i%3?iron:brass)
   if(i%3===0){k.rod([0,.9,0],[0,1.114,0],.041,copper,6,.001);k.disc([0,.819,.047],.027,.023,amber,7)}
   if(i%2===0)k.disc([0,.755,.048],.016,.031,chrome,6)
  })
 }
 b.disc([0,.021,-.34],.691,.062,black,24)
 b.node([-.073,.093,.422],[.162,.014,.249],1,k=>{
  k.disc([0,0,-.076],.152,.206,oil,14)
  k.gear([0,0,.022],.169,.048,brass,17)
  k.ring([0,0,.06],.113,.016,rim,null,19,6)
  k.disc([0,0,.066],.101,.031,oil,22)
  for(let i=0;i<15;i++){
   const a=TAU*i/15
   k.rod(polar([0,0,.089],.072,a),polar([0,0,.089],.094,a),.004,i%3?brass:chrome,5)
  }
  k.rod([0,0,.1],[.044,.076,.1],.008,ruby,6,.002)
  k.disc([0,0,.104],.019,.022,copper,9)
  for(let s of sides)k.tube([[.113*s,.016,.027],[.161*s,.203,-.023],[.224*s,.329,-.116],[.139*s,.693,-.336]],.017,brass,17,6)
 })
 for(let i=0;i<17;i++){
  const a=i*TAU/17
  b.node([0,0,0],[0,0,a],1,k=>{
   k.rod([0,.341,-.297],[0,.693,-.297],.021,copper,5,.042)
   k.box([0,.633,-.256],[.031,.118,.074],i%4?brass:ruby)
  })
 }
 for(let s of sides){
  b.rod([s*.209,1.466,0],[s*.631,.563,-.216],.037,brass,8)
  b.rod([s*.211,1.396,0],[s*.613,.641,-.204],.015,rim,7)
  b.tube([[s*.671,.512,-.171],[s*.772,.434,.038],[s*.704,.091,.143],[s*.607,-.071,.211],[s*.508,-.179,.191]],.037,oil,14,7,.013)
  for(let j=0;j<4;j++){
   let x=(.71-.034*j)*s,y=.136-.168*j
   b.tube([[x,y,-.217],[x,y+.061,.067],[x*.91,y-.016,.213],[x*.863,y-.052,.273],[x*.629,y-.089,.362]],.044,j%2?white:brass,13,7,.004)
   b.disc([x-.056*s,y,-.073],.051,.309,brass,8)
  }
  b.tube([[s*.611,-.551,-.241],[s*.441,-.839,-.056],[s*.21,-.926,.051],[s*.147,-1.043,.044]],.029,brass,12,5)
  b.tube([[.179*s,1.31,0],[s*.561,1.037,-.179],[s*.716,.761,-.217],[s*.819,.66,-.274]],.014,copper,11,5)
 }
 b.disc([0,-.934,.012],.187,.144,oil,13)
 b.ring([0,-.934,.096],.144,.021,brass,null,14,5)
 b.disc([0,-.934,.113],.103,.097,ruby,12)
 b.plate([[0,-1.418],[.081,-1.143],[0,-1.04],[-.081,-1.143]],.094,.031,brass,.019,chrome)
}
function doorpiece(b){
 b.plate([[0,-.421],[.211,-.201],[.214,.249],[0,.413],[-.214,.249],[-.211,-.201]],-.011,.119,oil,.016,brass)
 b.plate([[0,-.368],[.183,-.176],[.173,.224],[0,.359],[-.173,.224],[-.183,-.176]],.068,.022,iron,.012,chrome)
 b.gear([0,.021,.081],.182,.037,brass,13)
 b.disc([0,.031,.111],.126,.04,oil,19)
 b.ring([0,.031,.134],.084,.009,copper,null,16,4)
 b.orb([0,.043,.134],[.048,.066,.046],fire,9)
 for(let s of sides){
  b.disc([s*.116,.219,.089],.014,.018,brass,6)
  b.rod([s*.064,-.086,.096],[0,-.27,.099],.014,brass,7,.006)
 }
}
export function pulseModels(bank){
 bank.define('secondHeart',52,engine)
 bank.define('brassPlate',52,doorpiece)
 bank.define('sinew',142,b=>{
  b.disc([0,0,.5],.038,1,oil,6)
  for(let s of sides)b.disc([s*.039,0,.5],.011,1,s>0?copper:oldVein,5)
  b.disc([0,.03,.5],.012,1,copper,5)
 })
}
// Stable ownership across world seeds. The second row of houses sits across
// the district from the first and holds the tax collector and guards.
const owners=[4,0,2,5,9,16,17,14,13,19,11,18,12,37,15,35,33,39,38,20,3,1,6,7,10,27,26,25,24,29,23,28,22,30,21,34,32,31,8,36]
export function registerHeart(w,b,id){
 b.owner=id;w.dwellings[id]=b
 b.pulse.resident=b.plate.resident=b.feed.resident=id
}
export function wireHouses(w){
 w.dwellings=[]
 w.stalls=w.nodes.filter(n=>n.name==='faces'||n.name==='phials')
 for(let j=0;j<w.sites.length;j++){
  const b=w.sites[j],q=rot(0,b.angle),C=p=>place(V(b.x,0,b.z),q,p)
  const id=owners[j],floor=(b.levels.length-1)*3.411
  const p={resident:id,building:j}
  b.owner=id;b.houseId=j;w.dwellings[id]=b
  b.pulse=w.add('secondHeart',C([-2.077,floor+1.482,1.076]),1,b.top,{...p,kind:'pulse',q:q.clone().multiply(rot(0,PI*.499)),indoor:true,hp:1.829})
  b.plate=w.add('brassPlate',C([-.082,1.373,3.376]),.861,b.marquee,{...p,kind:'plateDoor',q,adornment:true,hp:1.074})
  b.lineStart=C([.057,1.693,3.356])
  b.feed=w.bar('sinew',b.lineStart,C([.057,floor+2.661,3.366]),.721,b.plate,{...p,adornment:true,hp:.93,kind:'fixture'})
  w.points.push({n:b.pulse,at:C([-1.347,floor+1.894,1.488]),c:[1.27,.241,.093],power:1.212,seed:j*17.119})
 }
}

