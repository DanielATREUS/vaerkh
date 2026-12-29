// The operable pupil reports the linked building rather than an animation timer.
require('./city.cjs').start(async page=>{
 await require('./fork.cjs')(page)
 await page.evaluate(()=>{
  opening()
  const bank=g.bank, get=k=>bank.pools.get(k)
  // Express the hand and blade in the socket frame so breathing cancels.
  const axes=name=>{
   const matrix=k=>get(k).mesh.instanceMatrix.array
   const frame=matrix('irisSeat'),motion=matrix(name)
   const local=(j,k)=>[0,1,2].reduce((z,i)=>z+frame[j+i]*motion[k+i],0)
   const len=k=>Math.hypot(...motion.slice(k,k+3))
   const v=Math.hypot(...frame.slice(0,3))
   return [local(0,0)/v/len(0),local(4,0)/v/len(0),local(0,4)/v/len(4)]
  }
  const glass=()=>({
   seat:get('irisSeat').mesh.count,light:get('irisLamp').mesh.count,
   blades:get('irisLeaf').mesh.count,ring:get('irisGlass').mesh.count,
   power:get('irisLamp').fx.array[0],address:axes('irisHand'),
   turns:axes('irisLeaf')
  })
  const sample=(t,home=w.dwellings[0],reduced=false,echo=false)=>{
   bank.begin()
   qa.actors.drawBody(bank,i,t,false,-1,{house:home,reduced,echo})
   return glass()
  }
  const different=(x,y)=>x.some((v,j)=>Math.abs(v-y[j])>.000001)
  const t=r.time,initial=sample(t),early=sample(.26),late=sample(.683)
  check(initial.light===1&&initial.seat===1&&initial.blades===8&&initial.ring===1,'eight shutter blades and a working lens')
  check(early.power>late.power*2&&different(early.turns,late.turns),'the lamp and eight pivots follow the house pulse')
  const still=sample(t,b,true),later=sample(t+1.67,b,true)
  check(still.power===later.power&&!different(still.turns,later.turns),'reduced motion steadies the shutter')
  const beat=(Math.PI*.5+1.539)/6.14
  check(sample(beat,b,false,true).power>sample(beat,b).power*1.65,'the other heartbeat reaches the surgeon')
  advance(68,4)
  check(i.stun>0&&b.pulse.state!==0&&sample(r.time).light===0,'the first collapse extinguishes the lens')
  i.stun=0
  const quiet=sample(r.time)
  check(quiet.light===0&&quiet.blades===8&&!quiet.ring,'a broken house keeps a waking surgeon in the dark')
  reverse();drag(0,1);advance(74,5)
  const exchanged=sample(t)
  check(w.dwellings[0]!==b&&exchanged.light===1&&different(initial.address,exchanged.address),'a different house drives the address hand after the rewind')
  const was=i.dead
  i.dead=true
  check(sample(t).light===0,'an intact address cannot light a dead eye')
  i.dead=was
  i.plate[0]=42
  check(!sample(t).seat,'a helmet conceals the mechanism')
  i.plate[0]=0
  r.open('talk',i);show()
  check(glass().light>0&&r.subject===i,'the real conversation renders the working prosthesis')
 })
}).catch(e=>{console.error(e);process.exit(1)})
