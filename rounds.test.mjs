import {drawRound} from './rounds.ts'
import assert from 'node:assert/strict'
for(let stage=0;stage<9;stage++){
 let p
 const unique=new Set()
 for(let j=0;j<2000;j++){
   const r=drawRound(stage,p?.key)
   const visible=[r.center,r.low,r.design,r.target,r.mask.join(),r.curve.join(),r.thickness,r.resist.join(),r.path.join()][stage]
   assert.notEqual(visible,p?.visible)
   unique.add(visible)
   assert.ok(Math.abs(r.nozzle-r.center)>6 && r.center<70 && r.center>30)
   assert.ok(r.high<100 && r.low>0 && r.high-r.low>=18)
   assert.ok(r.offset.every(e=>e!==0 && Math.abs(e)<=3))
   assert.ok(r.heat.every(t=>t!==r.target && t>=0 && t<=8))
   assert.ok(r.mask.length>0 && r.path.length>0 && new Set([...r.mask,...r.path]).size===21)
   assert.ok(r.curve.slice(1).every((v,k)=>r.cards.includes(1+Math.sign(r.curve[k]-v))))
   assert.ok(r.doses.some(x=>r.doses.some(y=>r.doses.includes(r.thickness-x-y))))
   assert.ok(r.resist.length>0 && r.resist.length<7)
   p={...r,visible}
 }
 console.log('Step',stage+1,'passed 2000 rounds;',unique.size,'distinct primary patterns')
}
