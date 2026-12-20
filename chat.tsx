import {useState,useEffect,useRef} from 'react'
import {MessageCircleMore,SendHorizontal,X,VolumeX,Volume2,Users} from 'lucide-react'
import {Suit} from './art'
import {rooms} from './process'

export type Line={seq:number,sender:string,name:string,suit:number,message:string,sent:number}
export type ChatResult={messages:Line[],me:string,accepted?:boolean,now:number}
export type Outgoing={room:number,text:string,finish:(problem:string)=>void}
type Props={
 room:number,people:number,blocked:boolean,lines:Line[],me:string,muted:Set<string>,
 mute:(id:string)=>void,submit:(message:string)=>Promise<string>,typing:(v:boolean)=>void
}
const time=new Intl.DateTimeFormat('en-US',{hour:'2-digit',minute:'2-digit',hour12:false})
export function Chat({room,people,blocked,lines,me,muted,mute,submit,typing}:Props){
 const [shown,display]=useState(false)
 const [draft,edit]=useState(''),[error,warn]=useState(''),[pending,wait]=useState(false)
 const [read,seen]=useState(0)
 const input=useRef<HTMLInputElement>(null),feed=useRef<HTMLDivElement>(null)
 const composing=useRef(false)
 const follow=useRef(true)
 const latest=lines.at(-1)?.seq??0
 const unread=lines.filter(l=>l.seq>read&&l.sender!==me&&!muted.has(l.sender)).length
 function close(){display(false);typing(false)}
 useEffect(()=>{
  if(blocked)close()
 },[blocked])
 useEffect(()=>{
  if(!shown)return
  follow.current=true
  input.current?.focus({preventScroll:true})
 },[shown])
 useEffect(()=>{
  if(!shown||!feed.current)return
  seen(latest)
  if(follow.current||lines.at(-1)?.sender===me)feed.current.scrollTop=feed.current.scrollHeight
 },[shown,latest,me])
 useEffect(()=>{
  function hotkey(e:KeyboardEvent){
   if(blocked||e.defaultPrevented||e.isComposing||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
   if(e.key==='Escape'&&shown){e.preventDefault();close();return}
   if(e.key!=='Enter'||e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement)return
   e.preventDefault();display(true);input.current?.focus()
  }
  window.addEventListener('keydown',hotkey)
  return ()=>window.removeEventListener('keydown',hotkey)
 })
 async function post(){
  const message=draft.trim()
  if(pending||!message||composing.current)return
  if(!message.replace(/[\p{Cf}\s]/gu,'')){warn('Type a message first.');return}
  warn('');wait(true)
  input.current?.focus({preventScroll:true})
  const problem=await submit(message)
  if(problem)warn(problem)
  else edit(t=>t.trim()===message?'':t)
  wait(false)
 }
 return <>
  <button className={'chat-toggle square'+(shown?' expanded':'')} aria-label={shown?'Close chat panel':'Open chat'} title="Chat (Enter)" aria-expanded={shown} onClick={()=>shown?close():display(true)}>
    <MessageCircleMore size={23}/><span>Chat</span>{!shown&&unread>0&&<b>{unread>9?'9+':unread}</b>}
  </button>
  {shown&&<section className="chat-box" aria-label="Room chat" onKeyDown={e=>{if(e.key!=='Escape'||composing.current||e.nativeEvent.isComposing)e.stopPropagation()}}>
   <div className="chat-top"><MessageCircleMore size={20}/><strong>{rooms[room]}</strong><span><Users size={15}/> {people}</span><button title="Close (Esc)" aria-label="Close chat" onClick={close}><X size={21}/></button></div>
   <div className="chat-info">This room only · Up to 10 min of chat after you join</div>
   <div className="chat-feed" ref={feed} role="log" aria-live="polite" aria-label="Chat history" onScroll={e=>{const d=e.currentTarget;follow.current=d.scrollHeight-d.scrollTop-d.clientHeight<45}}>
    {!lines.length&&<div className="chat-empty"><div><Suit n={0} mini/></div><b>Say hello!</b><span>Messages also appear above your suit.</span></div>}
    {lines.map(l=>{
      const self=l.sender===me,hidden=muted.has(l.sender)
      const label=(hidden?'Unmute ':'Mute ')+l.name
      return <div key={l.seq} className={'chat-row'+(self?' mine':'')}>
       <div className="chat-face"><Suit n={l.suit} mini/></div>
       <div className="chat-entry">
        <div className="chat-author"><b dir="auto">{l.name}</b>{self&&<em>You</em>}<time>{time.format(l.sent)}</time>
          {!self&&<button aria-label={label} title={label} onClick={()=>mute(l.sender)}>{hidden?<Volume2 size={15}/>:<VolumeX size={15}/>}</button>}
        </div>
        <div className={'chat-line'+(hidden?' muted':'')} dir="auto">{hidden?'Message hidden':l.message}</div>
       </div>
      </div>
    })}
   </div>
   {error&&<div className="chat-error" role="alert">{error}</div>}
   <form className="compose" onSubmit={e=>{e.preventDefault();void post()}}>
    <div><input ref={input} value={draft} onChange={e=>{edit(e.target.value.replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069]/gu,''));warn('')}}
     onFocus={()=>typing(true)} onBlur={()=>{composing.current=false;typing(false)}}
     onCompositionStart={()=>{composing.current=true}} onCompositionEnd={()=>{composing.current=false}}
     onKeyDown={e=>{if(e.key==='Enter'&&(e.nativeEvent.isComposing||e.nativeEvent.keyCode===229||composing.current))e.preventDefault()}}
     maxLength={120} enterKeyHint="send" aria-label="Chat message" placeholder="Type a message" autoComplete="off"/>
     <small>{draft.length}/120</small></div>
    <button type="submit" aria-label="Send message" disabled={!draft.trim()||pending} onMouseDown={e=>e.preventDefault()}><SendHorizontal size={21}/></button>
   </form>
  </section>}
 </>
}
