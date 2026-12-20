import {test} from 'node:test'
import assert from 'node:assert/strict'
import {loadWallet,transact,equipped,slot,supplies,reward} from './inventory.ts'
test('prior progress is paid once, and only completed stages count',()=>{
 let w=loadWallet(null,9)
 assert.equal(w.coins,18)
 w=transact(w,{type:'buy',id:5})
 assert.deepEqual(loadWallet(JSON.stringify(w),9),w)
 assert.equal(w.coins,12)
 assert.equal(loadWallet(null,42).coins,0)
})
test('reject duplicate, unaffordable, unowned and unknown items',()=>{
 let w=loadWallet(null,0)
 for(const type of ['buy','equip','remove'])assert.equal(transact(w,{type,id:0}),w)
 w=transact(w,{type:'earn',amount:1})
 w=transact(w,{type:'buy',id:6})
 assert.equal(w.coins,0)
 w=transact(w,{type:'earn',amount:reward})
 for(const id of [6,13,-1])assert.equal(transact(w,{type:'buy',id}),w)
})
test('all 12 purchases, swapping and removing gear preserve other slots',()=>{
 let w=loadWallet(null,0)
 for(let i=0;i<30;i++)w=transact(w,{type:'earn',amount:reward})
 for(const [id,item] of supplies.entries()){
  const previous=w
  w=transact(w,{type:'buy',id})
  assert.equal(w.coins,previous.coins-item[2])
  assert.equal(equipped(w.gear,slot(id)),id)
  for(let s=0;s<4;s++)if(s!==slot(id))assert.equal(equipped(w.gear,s),equipped(previous.gear,s))
 }
 assert.equal(w.gear,255)
 const coins=w.coins
 for(let id=0;id<12;id+=3){
  w=transact(w,{type:'equip',id})
  assert.equal(equipped(w.gear,slot(id)),id)
  w=transact(w,{type:'remove',id})
 }
 assert.equal(w.gear,0)
 assert.equal(w.coins,coins)
 assert.equal(w.owned.length,12)
})
