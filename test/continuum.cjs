// A custom building in an ordinary city. No memory, demonstration or menu shortcuts.
require('./city.cjs').start(async page=>{
 await page.evaluate(()=>{
  window.startStreet=(wire=true)=>{
   fresh(1);step(1.63);grant('fist');if(wire)grant('wire');r.switch('lift')
   r.deeds.taxEnded=true;r.whisperTime=r.toastEnd=0
   window.guard=a[1];pose(guard.x,guard.z+3.51);aimAt(1,1,0,.814)
   const made=qa.edifice.defineBuild(r,guard.x,0,guard.z-2.27,0,2)
   const floor=qa.edifice.defineBuild(r,guard.x,3.396,guard.z-2.27,0,1,[made.items[0]])
   window.column=w.nodes[made.items[0]];window.tiles=floor.items.map(i=>w.nodes[i])
   r.primary();r.pitch=-.013;step(.978);show()
   check(!r.pillar&&r.gripped===guard&&r.slot===0&&!column.state,'the guard is held in an ordinary life beside player construction')
  }
  window.asTicks=(n,stride=0)=>{for(let k=0;k<n;k++){step(3/90);if(stride&&!(k%stride))show()}}
  startStreet(false)
  r.primary();step(.31)
  check(column.state&&!r.take&&!r.reverseThrow(),'a gauntlet without the wire cannot rewind')
  startStreet()
  const b0=w.broken,h0=guard.hp,oldHP=guard.plate[1],before=r.crimes
  r.primary()
  const vx=guard.iron.vx,vz=guard.iron.vz
  asTicks(47,4)
  check(r.take&&r.take.id===guard.id&&guard.plate[1]<oldHP&&column.state&&tiles.every(n=>n.state),'both tools unlock a branch for a real support and slab')
  const gone=w.broken,hurt=guard.plate[1],drops=r.faults.debris.flying.length
  check(r.save()&&r.take,'automatic saving keeps the live chance to rewind')
  check(r.reverseThrow(),'live city permits the same rewind')
  step(2.71);show()
  check(!r.back&&r.suspended&&r.rewinds===1&&r.gripped===null&&guard.iron.flung,'after return the guard is still moving, not a held duplicate')
  check(guard.iron.vx===vx&&guard.iron.vz===vz&&w.broken===b0&&guard.plate[1]===oldHP&&guard.hp===h0,'health, armour, impulse and all pieces agree')
  check(!column.state&&tiles.every(n=>!n.state)&&w.nodes[column.id]===column,'user-built node identities survive')
  check(r.reverseThrow()&&!r.suspended,'release without changing hearts')
  asTicks(47,4)
  check(r.crimes===before&&r.deeds.thrown===1&&r.rewinds===1,'no duplicate crime or throw count')
  check(guard.plate[1]===hurt&&w.broken===gone&&column.state&&tiles.every(n=>n.state)&&r.faults.debris.flying.length===drops,'same damage and moving debris at the same instant')
  step(1.7)
  const beforeSave=guard.plate[1]
  check(r.save(true),'branch outcome saved')
  ui.enter('menu');ui.enter('realm',true)
  const live=g.realm
  check(live.rewinds===1&&!live.suspended&&!live.take&&!live.back&&live.log.some(x=>x[2].includes('rewound')),'save contains history, never a texture cache or active rewind')
  check(live.world.nodes[column.id].state&&live.actors[1].plate[1]===beforeSave&&live.crimes===before,'newly loaded city retains the cost')
  startStreet();r.primary();step(.521)
  check(r.save(true)&&!r.take&&!r.reverseThrow(),'explicit saving settles an open launch')
  startStreet();r.primary();step(.58);r.open('bag')
  check(!r.take&&!r.reverseThrow(),'the inventory closes a pending branch')
 })
}).catch(err=>{console.error(err);process.exit(1)})
