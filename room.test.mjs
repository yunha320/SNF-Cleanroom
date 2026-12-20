import {test} from 'node:test'
import assert from 'node:assert/strict'
import {GET,POST} from './room.ts'
const sync = async obj => POST(new Request('http://localhost/api/room',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(obj)
}))
const player = name => ({name,key:crypto.randomUUID(),action:0,room:6,gear:0,suit:0,x:.5,y:.6})
test('Stockroom synchronizes gear and limits chat to players in the same room', async()=>{
  const a=player('Sky'), b=player('Blue'), c={...player('Sun'),room:0}
  await sync(a)
  await sync(b)
  await sync(c)
  const sent=await (await sync({...a,gear:255,chat:'Hi!'})).json()
  assert.equal(sent.accepted,true)
  const result=await (await sync(b)).json()
  assert.equal(result.others.find(o=>o.name==='Sky').gear,255)
  assert.equal(result.messages[0].message,'Hi!')
  assert.deepEqual((await (await sync(c)).json()).messages,[])
  assert.equal((await sync({...b,gear:256})).status,400)
  assert.equal((await sync({...b,room:7})).status,400)
  for (const p of [a,b,c]) await sync({key:p.key,leave:true})
  assert.equal((await (await GET()).json()).total,0)
})
