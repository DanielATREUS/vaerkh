const path=require('node:path'),run=require('node:child_process').execFileSync
process.chdir(path.join(__dirname,'..'))
const tests=["choice","suture","kin","futures","pulse","routes","gravity","stair","chase","canal","consequences","fencing","falls","duel","masonry","sweeps","aftershock","lodestone","pillar","rewind","testimony","continuum","iris","afterlife","twins"]
const node=(...args)=>run(process.execPath,args,{stdio:'inherit'})
node('build.cjs')
try{
 for(let name of tests){
  if(process.argv.length>2&&!process.argv.slice(2).includes(name))continue
  console.log('> '+name)
  node('test/'+name+'.cjs')
 }
} finally {node('build.cjs','--release')}
