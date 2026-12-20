import {useState,useEffect,useCallback,useRef} from 'react'
import {Store,Backpack,Check} from 'lucide-react'
import {Suit,Pad} from './art'
import {PixelItem} from './gear'
import {categories,equip,equipped,loadWallet,reward,slot,supplies,transact,type Change} from './inventory'

export function useAccount(name:string){
 const key='snf-kit-v1-'+name
 const [wallet,setWallet]=useState(()=>{
  try{return loadWallet(localStorage.getItem(key),Number(localStorage.getItem('cleanroom-tour-v1-'+name)))}
  catch{return loadWallet(null,0)}
 })
 const [temporary,warn]=useState(false)
 const current=useRef(wallet)
 const local=useRef(true)
 const save=useCallback((next:typeof wallet)=>{
  current.current=next
  setWallet(next)
  try{localStorage.setItem(key,JSON.stringify(next))}
  catch{local.current=false;warn(true)}
 },[key])
 useEffect(()=>{
  save(current.current)
  function sync(e:StorageEvent){
   if(e.key===key&&local.current){
    current.current=loadWallet(e.newValue,0)
    setWallet(current.current)
   }
  }
  window.addEventListener('storage',sync)
  return ()=>window.removeEventListener('storage',sync)
 },[key,save])
 const change=useCallback((action:Change)=>{
  let before=current.current
  if(local.current)try{before=loadWallet(localStorage.getItem(key),0)}catch{}
  const next=transact(before,action)
  save(next)
  return next!==before
 },[key,save])
 return {wallet,change,temporary}
}
export type Account=ReturnType<typeof useAccount>
type ShopProps={account:Account,suit:number,kit:boolean,play:(...notes:number[])=>void,hall:()=>void}
export function Stockroom({account,suit,kit,play,hall}:ShopProps){
 const {coins,gear,owned}=account.wallet
 const [bag,showBag]=useState(kit)
 const [chosen,setChosen]=useState(kit?owned[0]??0:0)
 const [notice,tell]=useState('')
 const category=slot(chosen)
 const items=bag?owned:[category*3,category*3+1,category*3+2]
 const selected=bag&&!items.includes(chosen)?items[0]??0:chosen
 const [label,detail,price]=supplies[selected]
 const ownedItem=owned.includes(selected)
 const wearing=equipped(gear,slot(selected))===selected
 const short=!ownedItem&&coins<price
 function pick(id:number){tell('');setChosen(id);play(510)}
 function tab(b:boolean){showBag(b);pick(b&&!ownedItem?owned[0]??0:selected)}
 function act(){
  const success=account.change({type:wearing?'remove':ownedItem?'equip':'buy',id:selected})
  if(success){
   tell(label+(wearing?' removed':ownedItem?' equipped':' purchased and equipped'))
   play(660,880,1100)
  }
 }
 return <div className="shop">
  <div className="shop-head"><h2><Store size={24}/>Stockroom</h2><b aria-label={coins+' Wafer Coins'}><Wafer/>{coins}</b></div>
  <div className="shop-tabs">
   <button aria-pressed={!bag} onClick={()=>tab(false)}>Supplies</button>
   <button aria-pressed={bag} onClick={()=>tab(true)}><Backpack size={18}/>My kit ({owned.length})</button>
  </div>
  {!bag&&<div className="shelves">{categories.map((c,i)=><button key={c} aria-pressed={i===category} onClick={()=>pick(i*3)}>{c}</button>)}</div>}
  {items.length?<>
   <div className="catalog">{items.map(id=>{
    const on=equipped(gear,slot(id))===id
    return <button key={id} aria-pressed={selected===id} onClick={()=>pick(id)}>
     <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden><PixelItem id={id}/></svg>
     <strong>{supplies[id][0]}</strong>
     <span>{on?<><Check size={14} strokeWidth={3}/>Equipped</>:owned.includes(id)?'Owned':<><Wafer/>{supplies[id][2]}</>}</span>
    </button>
   })}</div>
   <div className="fitting">
    <div className="mannequin"><Pad/><Suit n={suit} gear={equip(gear,selected)}/></div>
    <div><small>{wearing?'EQUIPPED':'PREVIEW'}</small><strong>{label}</strong><span>{detail}</span>
    <button className="enter" onClick={act} disabled={short}>{wearing?'Unequip':ownedItem?'Equip':short?<>Need {price-coins} more <Wafer/></>:<>Buy &amp; equip <Wafer/>{price}</>}</button></div>
   </div>
   <div className="receipt" role="status">{notice||(short?'Collect more Wafer Coins to buy this item.':'Gear changes your look only.')}</div>
  </>:<div className="empty-kit"><Backpack size={48}/><strong>Your kit is empty</strong><button className="enter" onClick={()=>tab(false)}>Browse supplies</button></div>}
  <div className="earning">Find Wafer Coins in the <button onClick={hall}>Main Hall</button> or earn {reward} per win, including replays.</div>
  <small className="shop-save">{account.temporary?'Storage unavailable. This kit lasts until you leave.':'Coins and gear are saved by name in this browser.'}</small>
 </div>
}
export function Wafer(){return <svg className="wafer" viewBox="0 0 20 20" aria-hidden shapeRendering="crispEdges">
 <path fill="#472e43" d="M6 0H14V1H16V3H18V5H19V7H20V13H19V15H18V17H16V19H14V20H6V19H4V17H2V15H1V13H0V7H1V5H2V3H4V1H6Z"/>
 <path fill="#ed8526" d="M6 2H14V3H16V5H18V8H19V12H18V15H16V17H14V18H6V17H4V15H2V12H1V8H2V5H4V3H6Z"/>
 <path fill="#ffda45" d="M6 2H14V3H16V5H17V12H16V14H14V16H6V15H4V13H3V6H4V4H6Z"/>
 <path stroke="#f2981e" strokeWidth="1" d="M6.5 3V16M10.5 2V16M14.5 3V15M3 5.5H17M2 9.5H18M3 13.5H17"/>
 <path fill="#fff9b2" d="M6 2H11V3H7V4H5V6H4V9H2V6H3V4H4V3H6Z"/>
 </svg>}
