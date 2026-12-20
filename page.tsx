"use client"
import {useState, useEffect, useRef, useCallback, memo} from 'react'
import {Volume2,VolumeX, X, LogOut, Dice5, Check, Link2, Users, Gamepad2} from 'lucide-react'
import {Chat,type ChatResult,type Line,type Outgoing} from "./chat"
import {Wafer,useAccount} from './stockroom'
import {Tour,rooms} from "./process"
import {Logo,Suit,Pad,Star,suits} from './art'

type Point={x:number,y:number}
type Player=Point&{gear:number,room:number,suit:number,name:string,action:number,id:string}
const reactions=['','👋','❤️','😆','🎉','💡']
const phrases=['','Hello!','Love it','Laugh','Celebrate','Idea']
const rnd=(items:string[])=>items[Math.floor(Math.random()*items.length)]
function generateName(){return rnd(['Tiny','Blue','Cool','Mini','Nano','Lucky','Sunny','Pixel','Swift','Happy'])+rnd(['Wafer','Ion','Chip','Atom','Beam','Laser','Fab','Bot','Dot','Volt'])}
let audio:AudioContext | undefined
function chime(notes:number[]){
 try{
  audio??=new AudioContext()
  const ctx=audio
  void ctx.resume()
  notes.forEach((f,i)=>{
   const os=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+i*.085
   os.type='square';os.frequency.value=f
   g.gain.setValueAtTime(.032,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16)
   os.connect(g).connect(ctx.destination);os.start(t);os.stop(t+.17)
  })
 }catch{}
}
function Arrow({reverse=false}:{reverse?:boolean}){
 return <svg width="20" height="24" viewBox="0 0 10 12" aria-hidden style={{transform:reverse?'scaleX(-1)':''}}><path fill="currentColor" d="M7 0H9V12H7V11H5V9H3V7H1V5H3V3H5V1H7Z"/></svg>
}
const Sprite=memo(Suit)
function Lobby({join,play}:{join:(s:number,n:string)=>void,play:(...a:number[])=>void}){
 const [s,setS]=useState(0),[name,setName]=useState(''),[error,setError]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 useEffect(()=>{try{
  const saved=JSON.parse(sessionStorage.getItem('club-avatar')||'null')
  if(saved&&suits[saved.suit]&&typeof saved.name==='string'){setS(saved.suit);setName(saved.name.slice(0,10))}
 }catch{}},[])
 function choose(i:number){const a=(i+5)%5;setS(a);play(440+a*60)}
 function change(t:string){setError(false);setName(t.replace(/[\p{Cc}\p{Cf}]/gu,''))}
 return <div className="lobby">
  <h1><Logo/></h1>
  <form className="panel" onSubmit={e=>{e.preventDefault();if(!name.trim()){setError(true);input.current?.focus();return}join(s,name.trim())}}>
    <div className="location-strip"><span>STANFORD</span>ALLEN L107</div>
    <h2><i/>Choose your suit<i/></h2>
    <div className="preview">
      <button type="button" className="cycle" aria-label="Previous suit" onClick={()=>choose(s-1)}><Arrow/></button>
      <div className="figure" aria-live="polite" aria-label={suits[s][0]}>
       <Pad/><div className="hero" key={s}><Suit n={s}/></div>
       <Star/><Star color="#68c5ff"/><Star color="#ffca25"/><Star color="#519fff"/>
      </div>
      <button type="button" className="cycle" aria-label="Next suit" onClick={()=>choose(s+1)}><Arrow reverse/></button>
    </div>
    <div className="portraits" role="group" aria-label="Cleanroom suits">
      {suits.map(([label],i)=><button type="button" aria-label={label} aria-pressed={s===i} key={i} onClick={()=>choose(i)}><Suit n={i} mini/>{s===i&&<b><Check size={13} strokeWidth={4}/></b>}</button>)}
    </div>
    <label htmlFor="nick"><span>Name</span>{error&&<strong role="alert">Name required</strong>}<small>{name.length}/10</small></label>
    <div className={'input'+(error?' invalid':'')}><input id="nick" ref={input} value={name} onChange={e=>change(e.target.value)} autoComplete="off" placeholder="Enter your name" maxLength={10} aria-invalid={error}/>
    <button type="button" className="dice" aria-label="Random name" title="Random name" onClick={()=>{let t=generateName();while(t===name)t=generateName();change(t);play(540,800)}}><Dice5 size={24} strokeWidth={2.5}/></button></div>
    <button type="submit" className="enter"><Gamepad2 size={27} strokeWidth={2.6}/>Enter SNF Cleanroom</button>
  </form>
 </div>
}
const limit=(n:number,min=0,max=1)=>Math.min(max,Math.max(min,n))
function fence(x:number,y:number){
 y=limit(y)
 const edge=Math.max(0,(.51-y)*.68)
 return {x:limit(x,edge,1-edge),y}
}
function coords(p:Point){return {left:(p.x*100)+'%',top:(p.y*100)+'%',zIndex:Math.round(10+p.y*500)}}
function Person({person,me=false,moving=false,speech}:{person:Player,me?:boolean,moving?:boolean,speech?:Line}){
 return <div className={'person '+(me?'me ':'guest ')+(moving?'walking':'')} style={coords(person)}>
  <div className="body" style={{transform:'scale(' +(.66+person.y*.4)+')'}}>
    <div className="tag">{person.name}</div>
    {speech&&<div key={speech.seq} className={'say '+(person.x<.23?'near-left':person.x>.77?'near-right':'')}><span dir="auto">{speech.message}</span></div>}
    {!speech&&person.action!==0&&<div className="reaction" key={person.action}>{reactions[person.action]}</div>}
    <Sprite n={person.suit} gear={person.gear}/>
  </div>
 </div>
}
function Room({profile,exit,play,status,paused:help}:{profile:{name:string,suit:number},exit:()=>void,play:(...notes:number[])=>void,status:(n:number|null)=>void,paused:boolean}){
 const [bay,setBay]=useState(0),[inGame,pause]=useState(false)
 const paused=help||inGame
 const arrival=useRef<null|(()=>void)>(null)
 const field=useRef<HTMLDivElement>(null)
 const [pos,setPos]=useState<Point>({x:.5,y:.56}),[moving,setMoving]=useState(false)
 const [action,setAction]=useState(0),[others,setOthers]=useState<Player[]>([])
 const account=useAccount(profile.name)
 const {gear}=account.wallet
 const [copied,setCopied]=useState(false),[copyFail,setCopyFail]=useState(false)
 const [hint,setHint]=useState(true)
 const [wafer,setWafer]=useState({x:.75,y:.47})
 const live=useRef({pos,action,wafer,paused,play,bay,gear})
 live.current={pos,action,wafer,paused,play,bay,gear}
 const target=useRef<Point|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
 const [lines,setLines]=useState<Line[]>([]),[me,setMe]=useState('')
 const [muted,setMuted]=useState<Set<string>>(()=>new Set())
 const cursor=useRef(0),generation=useRef(0),typing=useRef(false)
 const outbox=useRef<Outgoing|null>(null)
 const [now,tickTime]=useState(0)
 useEffect(()=>{
   if(!lines.length)return
   const interval=setInterval(()=>{
     const t=Date.now()
     tickTime(t)
     setLines(old=>old.length&&old[0].sent<t-600000?old.filter(l=>l.sent>=t-600000):old)
   },1000)
   return ()=>clearInterval(interval)
 },[lines.length])
 const speech=new Map<string,Line>()
 for(const line of lines)if(line.sent>now-6500&&!muted.has(line.sender))speech.set(line.sender,line)
 function toggleMute(id:string){
   setMuted(previous=>{const next=new Set(previous);if(next.has(id))next.delete(id);else next.add(id);return next})
 }
 function submit(text:string){
   return new Promise<string>(finish=>{
     if(outbox.current){finish('Still sending your last message.');return}
     outbox.current={room:bay,text,finish}
     setHint(false)
     send.current()
   })
 }
 const send=useRef<()=>void>(()=>{})
 function go(room:number,spot?:number,done?:()=>void){
   arrival.current=done||null
   target.current=spot===undefined?null:{x:[.135,.5,.865][spot],y:.46}
   setHint(false)
   if(live.current.bay!==room){
    generation.current++
    cursor.current=0;setLines([]);typing.current=false
    outbox.current?.finish('You changed rooms.');outbox.current=null
    const start={x:.5,y:room?.76:.56}
    live.current.pos=start;live.current.bay=room;live.current.action=0
    setBay(room);setPos(start);setAction(0);send.current()
   }
 }
 const emote=useCallback((value:number)=>{
   setAction(value);live.current.action=value;setHint(false);send.current();live.current.play(620,820)
   if(timer.current)clearTimeout(timer.current)
   timer.current=setTimeout(()=>{setAction(0);live.current.action=0;send.current()},3200)
 },[])
 useEffect(()=>{
  const key=crypto.randomUUID()
  let placed=-1, done=false, pending=false, again=false, last='', lastTime=0, failed=0
  function leave(){
    void fetch('/api/room',{method:'POST',body:JSON.stringify({key,leave:true}),headers:{'Content-Type':'application/json'},keepalive:true}).catch(()=>{})
  }
  async function sync(force=false){
   if(done||document.hidden)return
   if(pending){if(force)again=true;return}
   const {pos,action}=live.current
   const sent=outbox.current,session=generation.current
   const body=JSON.stringify({key,...profile,...pos,action,gear:live.current.gear,room:live.current.bay,after:cursor.current,chat:sent?.text})
   if(!force&&Date.now()-lastTime<(last===body?1000:320))return
   outbox.current=null;lastTime=Date.now();last=body;pending=true
   try{
    const response=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(6500)})
    if(!response.ok)throw Error()
    const data=await response.json() as ChatResult&{others:Player[]}
    if(done){leave();return}
    if(session!==generation.current){sent?.finish('You changed rooms.');return}
    sent?.finish(data.accepted?'':'Please wait a moment and send again.')
    setMe(data.me)
    if(data.messages?.length){
      setHint(false)
      const local=Date.now()
      cursor.current=data.messages[data.messages.length-1].seq
      tickTime(local)
      const fresh=data.messages.map(m=>({...m,sent:local-(data.now-m.sent)}))
      setLines(prev=>[...prev,...fresh].slice(-50))
    }
    if(placed!==session && data.others.length && live.current.pos===pos && !target.current){
      const spots=live.current.bay?[pos,{x:.2,y:.62},{x:.81,y:.62},{x:.39,y:.13},{x:.62,y:.13},{x:.07,y:.2},{x:.94,y:.2}]:[pos,{x:.22,y:.64},{x:.82,y:.77},{x:.39,y:.22},{x:.59,y:.23},{x:.37,y:.94},{x:.64,y:.93}]
      const clear=spots.find(p=>data.others.every((o:Player)=>o.room!==live.current.bay||Math.hypot(p.x-o.x,(p.y-o.y)*.57)>.21))
      if(clear&&clear!==pos){live.current.pos=clear;setPos(clear);again=true}
    }
    placed=session
    setOthers(data.others);status(data.others.length+1);failed=0
   }catch{sent?.finish('Delivery unconfirmed. Check your connection.');if(!done&&++failed>=2){status(null);setOthers([])}}
   finally{pending=false;if(again&&!done){again=false;void sync(true)}}
  }
  send.current=()=>void sync(true)
  void sync()
  const interval=setInterval(sync,170)
  const resume=()=>{if(!document.hidden)void sync(true)}
  document.addEventListener('visibilitychange',resume);window.addEventListener('pagehide',leave)
  return ()=>{done=true;clearInterval(interval);document.removeEventListener('visibilitychange',resume);window.removeEventListener('pagehide',leave);leave()}
 },[profile,status])
 useEffect(()=>{
  const pressed=new Set<string>()
  const keydown=(e:KeyboardEvent)=>{
    if(live.current.paused||typing.current||e.isComposing||e.target instanceof HTMLInputElement)return
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){e.preventDefault();target.current=null;arrival.current=null;pressed.add(e.code)}
    if(!e.repeat&&/^[1-5]$/.test(e.key))emote(Number(e.key))
  }
  const keyup=(e:KeyboardEvent)=>pressed.delete(e.code)
  const reset=()=>pressed.clear()
  window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',reset)
  let frame=0,last=performance.now(),walking=false
  const tick=(now:number)=>{
    const dt=Math.min(.05,(now-last)/1000);last=now
    const {pos,wafer,paused}=live.current
    if(paused||typing.current)pressed.clear()
    const dest=target.current
    if(field.current&&!paused&&(pressed.size||dest||walking)){
     const w=field.current.clientWidth,h=field.current.clientHeight
     const dx=dest?(dest.x-pos.x)*w:Number(pressed.has('ArrowRight')||pressed.has('KeyD'))-Number(pressed.has('ArrowLeft')||pressed.has('KeyA'))
     const dy=dest?(dest.y-pos.y)*h:Number(pressed.has('ArrowDown')||pressed.has('KeyS'))-Number(pressed.has('ArrowUp')||pressed.has('KeyW'))
     const distance=Math.hypot(dx,dy)
     const step=dt*limit(w*.41,200,530)
     const k=distance?(dest?Math.min(step,distance):step)/distance:0
     const p=live.current.bay?{x:limit(pos.x+dx*k/w),y:limit(pos.y+dy*k/h)}:fence(pos.x+dx*k/w,pos.y+dy*k/h)
     if(dest&&distance<=step+.01){target.current=null;const done=arrival.current;arrival.current=null;done?.()}
     const moved=p.x!==pos.x||p.y!==pos.y
     if(moved){
      live.current.pos=p;setPos(p);setHint(false)
      if(!live.current.bay&&Math.hypot((p.x-wafer.x)*w,(p.y-wafer.y)*h)<Math.min(56,w*.11)){
       const next={x:wafer.x>.5?.09+Math.random()*.29:.62+Math.random()*.29,y:.39+Math.random()*.52}
       live.current.wafer=next;setWafer(next);account.change({type:'earn',amount:1});live.current.play(640,880,1320)
      }
     }
     if(moved!==walking){walking=moved;setMoving(moved);if(!moved)send.current()}
    }
    frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>{cancelAnimationFrame(frame);if(timer.current)clearTimeout(timer.current);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',reset)}
 },[emote,account.change])
 return <section className={'room bay'+bay} aria-label="Cleanroom">
   {bay!==0&&<div aria-hidden className="lab-bg" style={{backgroundImage:'url(/bay'+bay+'.png)'}}/>}
   <Chat key={bay} room={bay} blocked={paused} people={1+others.filter(p=>p.room===bay).length} lines={lines} me={me} muted={muted} mute={toggleMute}
    submit={submit} typing={v=>{typing.current=v;if(v)setHint(false)}}/>
   <Tour account={account} suit={profile.suit} bay={bay} player={profile.name} play={play} counts={rooms.map((_,b)=>others.filter(o=>o.room===b).length+Number(bay===b))} go={go} pause={pause} help={help}/>
   <div className="surface" onPointerDown={e=>{
     if(!field.current||paused)return
     const r=field.current.getBoundingClientRect()
     arrival.current=null
     const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
     target.current=bay?{x:limit(x),y:limit(y)}:fence(x,y)
   }}>
    <div className="field" ref={field}>
     {bay===0&&<div className="prize" style={coords(wafer)}><Wafer/><Star/></div>}
     {others.filter(p=>p.room===bay).map(p=><Person key={p.id} person={p} speech={speech.get(p.id)}/>)}
     <Person person={{...profile,...pos,action,gear,id:'me',room:bay}} me moving={moving} speech={speech.get(me)}/>
    </div>
   </div>
   {hint&&<div className="hint">Tap to move · M for map · E for next step</div>}
   <div className="toolbar">
    <button className="square" onClick={exit} aria-label="Back to lobby" title="Back to lobby"><LogOut size={21}/></button>
    <div className="emotes">{reactions.slice(1).map((v,i)=><button aria-label={phrases[i+1]} title={phrases[i+1]+' ('+(i+1)+')'} key={i} onClick={()=>emote(i+1)}>{v}</button>)}</div>
    <button className="square" aria-label="Copy invite link" title="Copy invite link" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/');setCopied(true);setTimeout(()=>setCopied(false),2500)}catch{setCopyFail(true)}}}>{copied?<Check/>:<Link2/>}</button>
   </div>
   {copied&&<div className="toast" role="status">Invite link copied!</div>}
   {copyFail&&<div className="toast"><input readOnly value={location.origin+'/'} aria-label="Invite link" onFocus={e=>e.target.select()}/><button onClick={()=>setCopyFail(false)} aria-label="Close"><X/></button></div>}
 </section>
}
export default function Page(){
 const [profile,setProfile]=useState<{name:string,suit:number}|null>(null)
 const [sound,setSound]=useState(true), [online,status]=useState<number|null>(0)
 const help=useRef<HTMLDialogElement>(null)
 const [paused,pause]=useState(false)
 const play=useCallback((...notes:number[])=>{if(sound)chime(notes)},[sound])
 useEffect(()=>{
  if(profile)return
  let active=true
  async function check(){
   try{const res=await fetch('/api/room',{cache:'no-store'}); const data=await res.json() as {total:number};if(active)status(data.total??null)}catch{if(active)status(null)}
  }
  void check()
  const interval=setInterval(check,12000)
  return ()=>{active=false;clearInterval(interval)}
 },[profile])
 return <main className={profile?'playing':'choosing'}>
  <header>
    <div className="badge">{online===null?<span>Connecting…</span>:<><span className="dot"/>{online} online</>}</div>
    <div className="options">
     <button className="square" onClick={()=>{if(!sound)chime([640]);setSound(!sound)}} aria-label={sound?'Mute sounds':'Enable sounds'} title={sound?'Mute sounds':'Enable sounds'}>{sound?<Volume2/>:<VolumeX/>}</button>
     <button className="square" aria-label="Help" title="Help" onClick={()=>{pause(true);help.current?.showModal()}}><svg viewBox="0 0 9 12" width="18" height="24" aria-hidden><path fill="currentColor" d="M2 0H7V1H9V5H7V6H6V8H3V5H5V4H6V2H3V4H0V1H2ZM3 9H6V12H3Z"/></svg></button>
    </div>
  </header>
  {profile?<Room profile={profile} status={status} play={play} paused={paused} exit={()=>{play(660,440);setProfile(null)}}/>:<Lobby play={play} join={(suit,name)=>{play(523,659,784,1046);try{sessionStorage.setItem('club-avatar',JSON.stringify({suit,name}))}catch{}setProfile({suit,name})}}/>}
  <dialog ref={help} onClose={()=>pause(false)} onClick={e=>{if(e.target===help.current)help.current.close()}}>
   <article className="panel"><button aria-label="Close help" className="close" onClick={()=>help.current?.close()}><X/></button>
   <h2>How to play</h2>
   <p className="about-snf">Welcome to an unofficial game inspired by the Stanford Nanofabrication Facility in Allen L107.</p>
   <h3><Users size={20}/> Meet friends</h3>
   <p>Choose a suit and a display name. Use the link button to invite friends. Everyone in your room can see your name.</p>
   <h3><Gamepad2 size={20}/> Move and react</h3>
   <p>Tap the floor or use WASD or the arrow keys. Tap an emoji or press 1–5 to react. </p>
   <h3><Wafer/> Stockroom</h3>
   <p>Collect Wafer Coins in the Main Hall or earn two per minigame win, including replays. Open Stockroom to buy gear. Press B for My kit. Your gear is cosmetic, visible to others and saved with your coins by name in this browser.</p>
   <h3>Room chat</h3><p>Press Enter to open chat or send a message. Press Esc to close it. Use the speaker beside a name to mute that player.</p>
   <h3><Wafer/> Make a wafer</h3>
   <p>Open the map with M and pick a station, or press E to find your next step. Play all nine stages. Each retry gives you a new pattern. Progress is saved by name in this browser.</p>
   <p className="reference">Tool names come from the <a target="_blank" rel="noopener noreferrer" href="https://nanoguide.stanford.edu/snf/badger-area/snf-photolithography">SNF guide</a>. The layout and challenges are for play only. Never use them to operate equipment.</p>
   <button className="enter" onClick={()=>help.current?.close()}>Got it</button>
   </article>
  </dialog>
 </main>
}
