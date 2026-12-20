import { db } from "./database.mjs"
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store"}})
const ttl = 18000
const history = 10*60*1000
export async function GET(){
  const row=await db.prepare("SELECT COUNT(*) AS total FROM visitors WHERE seen>?").bind(Date.now()-ttl).first()
  return reply({total:row?.total??0})
}
export async function POST(req:Request){
  if(!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length"))>1024) return reply({},400)
  const body = await req.json().catch(()=>null) as Record<string,unknown>|null
  if(!body||typeof body.key!=="string"||!/^[a-f0-9-]{36}$/.test(body.key)) return reply({},400)
  const hash=await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body.key))
  const id=Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('')
  const now=Date.now()
  if(body.leave){
    await db.prepare('DELETE FROM visitors WHERE id=?').bind(id).run()
    return reply({})
  }
  const {name,x,y,suit,action,gear=0,room=0}=body
  const ok=(n:unknown,max:number)=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<=max
  if(typeof name!=='string'||!name.trim()||name.length>10||/[\p{Cc}\p{Cf}]/u.test(name)||!ok(suit,4)||!ok(action,5)||!ok(room,6)||!ok(gear,255)||
     typeof x!=='number'||!(x>=0&&x<=1)||typeof y!=='number'||!(y>=0&&y<=1)) return reply({},400)
  const after=typeof body.after==='number'&&Number.isSafeInteger(body.after)&&body.after>=0?body.after:0
  const text=typeof body.chat==='string'?body.chat.trim():''
  if(body.chat!==undefined&&(!text||text.length>120||/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(text)||!text.replace(/[\s\p{Cf}]/gu,'')))return reply({},400)
  const updates=[
    db.prepare('DELETE FROM visitors WHERE seen<?').bind(now-ttl),
    db.prepare('INSERT INTO visitors (id,name,suit,x,y,action,gear,room,entered,seen) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name, suit=excluded.suit, x=excluded.x, y=excluded.y, action=excluded.action, gear=excluded.gear, entered=CASE WHEN visitors.room!=excluded.room THEN excluded.entered ELSE visitors.entered END, room=excluded.room, seen=excluded.seen WHERE visitors.gear!=excluded.gear OR visitors.room!=excluded.room OR visitors.seen<? OR visitors.x!=excluded.x OR visitors.y!=excluded.y OR visitors.action!=excluded.action OR visitors.name!=excluded.name OR visitors.suit!=excluded.suit').bind(id,name.trim(),suit,x,y,action,gear,room,now,now,now-4500),
    db.prepare('SELECT id,name,suit,x,y,action,gear,room FROM visitors WHERE id!=? AND seen>? ORDER BY seen DESC LIMIT 60').bind(id,now-ttl)
  ]
  if(text){
    updates.push(db.prepare(`INSERT INTO chat (sender,name,suit,message,room,sent)
      SELECT id,name,suit,?,room,? FROM visitors WHERE id=? AND room=?
      AND NOT EXISTS (SELECT 1 FROM chat WHERE sender=? AND sent>?)`).bind(text,now,id,room,id,now-750))
  }
  updates.push(db.prepare(`SELECT seq,sender,name,suit,message,sent FROM chat
    WHERE room=? AND seq>? AND sent>=? AND sent>=(SELECT entered FROM visitors WHERE id=?)
    ORDER BY seq DESC LIMIT 50`).bind(room,after,now-history,id))
  if(text||Math.random()<0.02)updates.push(db.prepare('DELETE FROM chat WHERE sent<?').bind(now-history))
  const result=await db.batch(updates)
  return reply({others:result[2].results,me:id,now,
    messages:result[text?4:3].results.reverse(),accepted:text?result[3].meta.changes===1:undefined})
}
