// Reproduce both lanes of the comparison at /making-of/#twins.
// One input stream. Rendering and dust are independent from the support bodies.
const {start}=require('./city.cjs')
start(async page=>{
 await require('./fork.cjs')(page)
 await page.evaluate(()=>{
  opening({reduced:true})
  const from=r.tickno,baseline=w.broken,prior=[]
  const speed=()=>o.iron?[o.iron.vx,o.iron.vy,o.iron.vz]:null
  const impulse=speed()
  const records=[]
  for(let trial=0;trial<2;trial++){
   if(trial){
    reverse();drag(0,1)
    check(!r.suspended&&w.dwellings[1]===b&&b.owner===1,'the second throw is charged to Orso')
    check(r.tickno===from&&JSON.stringify(impulse)===JSON.stringify(speed()),'same starting step and all three velocity components')
   }
   for(let frame=0;frame<76;frame++){
    if(frame)step(3/90)
    const members=w.nodes.filter(n=>n.state!==0).map(n=>[n.id,n.state,...n.p.toArray(),...n.q.toArray()])
    const row={frame,tick:r.tickno-from,at:r.time,loose:w.broken-baseline,post:post.state,pulse:b.pulse.state}
    const snap=JSON.stringify([row,members])
    if(!trial)prior.push(snap)
    else if(prior[frame]!==snap)throw Error('Different structural snapshot at frame '+frame)
    records.push(row)
   }
   if(!trial)check(!!i.stun&&!o.stun&&b.owner===0,'Iria collapses and Orso is free')
   else check(!!o.stun&&!i.stun&&b.owner===1,'Orso collapses and Iria walks')
  }
  check(prior.length===76&&records.every(x=>x.tick===3*x.frame),'76 paired frames agree on time, member ids, state, position and rotation')
  const fall=records.find(x=>x.post!==0)
  check(fall.frame===14&&fall.pulse!==0&&fall.loose===102,'the last pillar and heart fail within the same sample')
  check(records.at(-1).loose===102&&r.toppled===1,'102 additional pieces lose support in either run')
  say('measurements',Math.hypot(...impulse),baseline,fall,records.at(-1))
 })
}).catch(e=>{console.error(e);process.exit(1)})
