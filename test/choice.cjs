require('./city.cjs').start(async(page,shot)=>{
 await page.evaluate(()=>{
 fresh(2);step(6.811);r.use();r.choices().find(x=>x.id==='bag').fn();r.switch('listen');step(.725);show()
 const one=r.hooks.find(v=>v.a.id===0),two=r.hooks.find(v=>v.a.id===1);
 check(one&&two,'both at start');g.wire.begin(one.x/g.asp,one.y);g.wire.extend(two.x/g.asp,two.y);step(.547);show()
 check(g.wire.knotId===0,'grabbed Iria');say(document.querySelector('#rumour').textContent)
 })
 await shot('take0')
 await shot('take1',()=>{g.wire.end();step(.893);say([a[0].hp,a[0].max,a[1].hp,a[1].stun,a[1].angry,r.heat]);check(!a[0].injured&&a[0].hp===a[0].max&&a[1].hp<60&&a[1].stun>6,'save by taking wire')})
})
