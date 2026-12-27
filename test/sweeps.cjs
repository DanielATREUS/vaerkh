require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(0);step(1.63)
  let seed=380734
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const ray=qa.sight.aimRay(r),accept=n=>n.solid||n.floor
  function trial(count){
   let hits=0,grid=w.rayGrid,groups=0,queries=[]
   for(let j=0;j<count;j++){
    const n=w.nodes[Math.floor(rand()*w.nodes.length)]
    let p=n.p.clone().add(n.center)
    const dir=V(rand()-.5,rand()-.5,rand()-.5).normalize()
    const length=[.13,.934,2.4,5.9,12.6,17,20][j%7],near=rand()*(length+.73)
    const inflate=[0,.011,.1,.19,.54][j%5]
    ray.origin.copy(p).addScaledVector(dir,-near)
    if(j%4===0)ray.origin.set(Math.floor(ray.origin.x/4)*4,ray.origin.y,ray.origin.z)
    ray.direction.copy(dir)
    const f=j%3===0?accept:null
    const a=w.cast(ray,length,inflate,f)
    groups+=w.targets.length
    w.rayGrid=null
    const b=w.cast(ray,length,inflate,f)
    w.rayGrid=grid
    if(a?.node!==b?.node||a?.d!==b?.d)throw Error('ray mismatch '+JSON.stringify([j,n.name,n.id,a?.node?.id,b?.node?.id,ray,inflate]))
    if(a)hits++
   }
   say('rays',count,hits,'average candidates',Math.round(groups/count),'pieces',w.nodes.length)
   check(hits>count*.39&&groups/count<w.nodes.length*.1,'grid agrees with all-piece reference including local padding and world ties')
  }
  trial(5000)
  grant('core');grant('ore',80);r.active='build';pose(15.333,29,Math.PI*.5,-.211)
  r.plan=3;check(r.raise(),'player bridge')
  for(let n of w.sites[1].feet)r.impact(n,n.p.clone(),9)
  step(1.6);trial(2000)
  check(qa.edifice.restoreHouse(r,w.sites[1]),'repair begins')
  step(4.5);trial(3000)
 })
})
