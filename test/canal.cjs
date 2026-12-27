require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
  fresh(2);step(1)
  pose(17.224,29,Math.PI/2,-.57)
  r.keys.add('KeyW');step(.407);r.keys.clear()
  say(r.x,r.z,r.y)
 })
 await shot('wade0')
 await shot('wade1',()=>{step(.291);say(r.x,r.z,r.y);check(r.waterline,'entered canal')})
 await shot('wade2',()=>{r.keys.add('KeyW');step(.617);r.pitch=-.776})
 await shot('wade3',()=>{step(.92);r.pitch=-.086})
 await shot('wade4',()=>{
  let last=r.eye.y,maxDelta=0
  for(let n=0;n<207;n++){
   step(1/90);maxDelta=Math.max(maxDelta,Math.abs(r.eye.y-last));last=r.eye.y
   if(r.x>25.31)break
  }
  r.keys.clear();say('climb',r.x,r.y,r.eye.y,maxDelta)
  check(maxDelta<.385,'no snap when climbing')
  check(r.x>25.21&&r.ground,'walked out of canal')
 })
 await page.evaluate(()=>{
  step(1)
  const audio=g.sfx.notes.map(k=>k.name)
  check(audio.some(k=>k==='splash')&&audio.some(k=>k==='wade2'),'splash and foot action triggered')
  check(r.eye.y>1.615,'eye at human height')
  r.third=true;pose(21.3,29,1.128,-.543,-1.618,true)
  r.keys.add('KeyW')
 })
 await shot('wade5',()=>{step(.7)})
})
