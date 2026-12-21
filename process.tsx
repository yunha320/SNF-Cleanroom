import {Setup,EditSettings,RunLog} from './settings'
import {type Recipe,type Machine,type Method,restoreRecipe,defaults,withMethod,withMachine,fields,setting,etchers,deposition,metals,resists,plasma,targets,sweepMs,filmNm,depthNm} from './recipe'
import {Stockroom,Wafer,type Account} from './stockroom'
import {reward} from './inventory'
import {Backpack,Store} from 'lucide-react'
import {useEffect,useRef,useState, type ReactNode} from 'react'
import {Map as MapIcon,Check,LockKeyhole,RotateCcw, X, Trophy, Cpu, Droplet, Thermometer, Gamepad2, Minus, Plus, Crosshair, CirclePlay, Info, ArrowLeft, ArrowRight, ExternalLink} from 'lucide-react'
import {nextRound, type Round} from './rounds'
export const rooms=['Main Hall','Litho A','Litho B','Metal Lab','Wet Lab','Dry Etch','Stockroom']
export const stages=[
 ['Resist Coating','Spin coat','Headway · headway2','Move the nozzle over the green ring at the center of the wafer. Then dispense the resist.','Spinning spread the resist into a thin film.'],
 ['Soft Bake','Soft bake','Prebake oven','Start heating. Stop when the marker reaches the green zone.','The soft bake removed some solvent from the resist.'],
 ['Maskless Exposure','Laser writing','Heidelberg MLA 150','Align the pink design with the cyan outline using the arrows. Then write the pattern.','The Heidelberg laser wrote your design directly into the resist without a photomask.'],
 ['Post-Exposure Bake','Balance heat','PEB Hot Plate · Virtual','Adjust all three heaters to the green lines. The second number is the target.','Even heating helped the exposed resist react.'],
 ['Develop','Develop','SVG · svgdev2','Tap every cyan star to dissolve the exposed positive resist. Leave the other tiles in place.','The developer cleared the exposed areas, opening a path to the wafer.'],
 ['Hard Bake','Bake profile','Post-bake oven','Follow the graph from left to right. Tap Heat, Hold or Cool for each segment. You can reuse buttons.','The patterned resist is ready for metal deposition.'],
 ['Metallization','Metal deposition','AJA2','Reach the film target in three shots. You can reuse any duration.','Metal coated the resist and the exposed wafer.'],
 ['Lift-off','Lift-off','wbflexsolv','Tap the raised resist to lift it off with the metal on top. Keep the low metal strips.','Only the metal deposited directly on the wafer remains.'],
 ['ICP-RIE','Plasma etch','Ox-gen','Tap the glowing tiles in number order. The mask protects the covered areas.','Plasma removed material from the open areas.']
]
const number=(i:number)=>String(i+1).padStart(2,'0')
type Sound=(...notes:number[])=>void
const snippets=['Spin coat','Soft bake','Laser writing','Balance heat','Develop','Bake profile','Deposit metal','Lift-off','Plasma etch']
const featured:Record<number,string>={2:'Heidelberg',6:'2 tools',8:'3 tools'}
const areas=['Allen L107 · Central aisle','Photolithography · Coat & Expose','Photolithography · Develop & Bake','Metallization','Wet Benches','Dry Etching','Supplies & personal gear']
const stations=[[],[0,1,2],[3,4,5],[6,6,-1],[-1,7,-1],[8,8,8]]
const nano='https://nanoguide.stanford.edu/guide/equipment/'
const guide='https://snfguide.stanford.edu/guide/equipment/'
const oven='https://snfguide.stanford.edu/equipment/lithography_oven_summary'
const wet=nano+'wet-bench-flexible-solvents-wbflexsolv'
const methods:Method[]=['Lesker2','AJA2']
const machines:Machine[]=['PT-MTL','Ox-gen','PT-Ox']
const configurable=(i:number)=>i===0||!!fields[i]
const tools=[
 ['Headway Manual Resist Spinner · headway2',nano+'headway-manual-resist-spinner-headway2'],
 ['Prebake Oven',oven],
 ['Heidelberg MLA 150 · heidelberg',guide+'heidelberg-mla-150-heidelberg'],
 ['PEB Hot Plate · Virtual tool',''],
 ['SVG Develop Track 2 · svgdev2',guide+'svg-develop-track-2-svgdev2'],
 ['Post-bake Oven',oven],
 ['AJA2 Evaporator · aja2-evap',guide+'aja2-evaporator-aja2-evap'],
 ['Wet Bench Flexible Solvents · wbflexsolv',wet],
 ['Oxford Plasma Pro ICP-RIE · Ox-gen',guide+'oxford-plasma-pro-icp-rie-ox-gen']
]
const exhibits=[
 ['Wafer log','Cross section','Your wafer after the last stage you cleared.',''],
 ['Ultrasonic baths','wbflexsolv-1','This solvent bench has two ultrasonic baths. Sound waves in the liquid help dislodge residue from surfaces.',wet],
 ['Hot plate','wbflexsolv-2','This solvent bench has a hot plate. Try the middle station to see how the resist lifts away with the metal on top.',wet],
]
function Source({name,url}:{name:string,url:string}){
 return url?<a className="tool-link" target="_blank" rel="noreferrer" href={url}>{name}<ExternalLink size={14}/></a>:<span className="tool-link">{name}</span>
}
function Dialog({children,close,label}:{children:ReactNode,close:()=>void,label:string}){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 return <dialog className="fab-dialog" ref={ref} onCancel={e=>{e.preventDefault();close()}} aria-label={label} onClick={e=>{if(e.target===ref.current)close()}}>
  <article className="panel"><button className="close" onClick={close} aria-label="Close"><X/></button>{children}</article>
 </dialog>
}
function colors(r:Recipe){
 return {'--resist':resists[r.resist].color,'--metal':metals[r.metal][1],'--plasma':plasma[r.gas],'--target':targets[r.material]} as React.CSSProperties
}
function Plot({stage,section,r}:{stage:number,section:number,r:Recipe}){
 const open=stage>=5
 const pieces=[0,1,2,3,4,5,6]
 return <div className="plot" style={colors(stage===9?r:{...r,material:'Si'})}>
 <svg viewBox="0 0 308 82" role="img" aria-label="Wafer cross section" shapeRendering="crispEdges">
 <defs><pattern id="baseGrid" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill={stage===9?targets[r.material]:"#648ed4"}/><path stroke="#82a2e7" strokeWidth="3" d="M0 12L12 0"/></pattern></defs>
 {pieces.map(i=>{
 const patterned=Boolean(section&(1<<i))
 const pr=stage>0&&stage<8&&(!open||!patterned)
 const visible=stage>=3&&patterned, level=stage===9&&!visible?46+Math.min(24,6+Math.sqrt(r.depth)):46
 const top=46-resists[r.resist].height-(stage===1?7:0)
 const film=Math.min(14,5+Math.sqrt(r.thickness))
 return <g key={i} transform={'translate('+i*44+' 0)'}>
 <rect y={level} width="44" height={77-level} fill="url(#baseGrid)"/><rect y={level} width="44" height="4" fill="#b9deff"/>
 {pr&&<><rect y={top} width="44" height={46-top} fill={visible?'#36ccf4':resists[r.resist].color}/><rect y={top} width="44" height="4" fill={visible?'#a9f9ff':'#ffffff88'}/></>}
 {stage>=7&&(visible||pr)&&<><rect y={(pr?top:46)-film} height={film} width="44" fill={metals[r.metal][1]}/><rect y={(pr?top:46)-film} height="4" width="44" fill="#ffffff88"/></>}
 </g>})}
 </svg>
 <div><span>{stage===9?r.material:'Silicon'}</span>{stage>0&&stage<8&&<span>{r.resist}</span>}{stage>=7&&<span className="goldkey">{r.metal}</span>}{stage>=3&&stage<5&&<span className="exposedkey">Exposed</span>}</div>
 </div>
}
function Stopwatch({round,onWin,feedback,play,temp}:{round:Round,temp:number,onWin:()=>void,feedback:(t:string)=>void,play:Sound}){
 const {low,high}=round
 const speed=round.speed*180/(90+temp)
 const [running,start]=useState(false),[amount,set]=useState(0)
 const ref=useRef(0)
 useEffect(()=>{
  if(!running)return
  const t=performance.now()
  let f=0
  const step=(n:number)=>{const value=100-Math.abs(100-(n-t)/speed%200);ref.current=value;set(value);f=requestAnimationFrame(step)}
  f=requestAnimationFrame(step)
  return ()=>cancelAnimationFrame(f)
 },[running,speed])
 return <>
  <div className="lab-screen bake">
   <div className="oven" style={{'--heat':amount/100} as React.CSSProperties}><span/><span/><span/></div>
   <div className="meter" style={{background:`linear-gradient(90deg,#6487c4 ${low}%,#46e8ad ${low}% ${high}%,#ff7668 ${high}%)`}}><b style={{left:amount+'%'}}/></div>
   <div className="readout">Heat {Math.round(amount)} · Target {low}–{high}</div>
  </div>
  <button className="enter" onClick={()=>{
    if(!running){play(480);feedback('');set(0);ref.current=0;start(true)}
    else {start(false);const stop=Math.round(ref.current);if(stop>=low&&stop<=high)onWin();else feedback(stop<low?'Too cool. Stop inside the green zone.':'Too hot. Stop inside the green zone.')}
  }}><Thermometer/>{running?'Stop heating':'Start heating'}</button>
 </>
}
function Puzzle({i,round,retry,win,play,r,edit}:{r:Recipe,edit:()=>void,i:number,round:Round,retry:()=>void,win:()=>void,play:Sound}){
 const {center,target,mask,path,design:glyph,curve,cards,thickness,doses,resist}=round
 const [v,set]=useState(round.nozzle),[offset,move]=useState(round.offset)
 const [values,adjust]=useState(round.heat)
 const [picked,pick]=useState<number[]>([]),[message,note]=useState('')
 const [coating,spin]=useState(false)
 const [writing,write]=useState(false)
 const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 const warn=(s:string)=>{note(s);if(s)play(196,147)}
 const good=()=>{note('');play(660)}
 function mark(id:number,total:number){
  if(picked.includes(id))return
  good();pick([...picked,id]);if(picked.length+1===total)win()
 }
 const total=picked.reduce((a,b)=>a+b,0)
 const shifted=offset.some(x=>x!==0)
 const tune=(dx:number,dy:number)=>{
  good();move(offset.map((s,k)=>Math.min(3,Math.max(-3,s+(k===0?dx:dy)))))
 }
 useEffect(()=>{
  if(i!==2||writing||message)return
  function keys(e:KeyboardEvent){
   const n=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key)
   if(n<0)return
   e.preventDefault()
   tune([-1,0,0,1][n],[0,-1,1,0][n])
  }
  window.addEventListener('keydown',keys)
  return ()=>window.removeEventListener('keydown',keys)
 })
 const actions=['Heat','Hold','Cool']
 const pieces=[0,1,2,3,4,5,6]
 const sputter=r.method==='Lesker2'
 const nm=(units:number)=>filmNm(r.growth,units)
 return <div className="puzzle" style={colors(r)}>
  {configurable(i)&&<EditSettings r={r} i={i} edit={edit}/>}
  <p>{stages[i][3]}</p>
  <fieldset disabled={!!message}>
  {i===0&&<>
   <div className="lab-screen coat">
    <svg viewBox="0 0 300 160" aria-hidden>
     <g transform={'translate('+(50+center*2)+' 111) scale(1 .36)'}>
      <circle r="110" fill="#336694" stroke="#8cd0ff" strokeWidth="7"/>
      <circle r="98" fill="#5287c6" stroke="#deffff" strokeWidth="4"/>
      <path stroke="#91dfff" strokeDasharray="5 4" strokeWidth="2" d="M-96 0H96M0 -98V98"/>
      <circle r="18" fill="none" stroke="#69ffd0" strokeWidth="5"/>
      {coating&&<circle r="97" className="resist" fill="var(--resist)"/>}
     </g>
     <g transform={'translate('+(50+v*2)+' 0)'}>
      <path fill="#a1bae4" stroke="#5478bc" strokeWidth="3" d="M-13 0H13V29H7V42H3V54H-3V42H-7V29H-13Z"/>
      <rect x="-10" width="20" y="7" height="9" fill="#ecfaff"/>
      <path fill="var(--resist)" className={coating?'drop':''} d="M0 56Q-13 74 0 74Q13 74 0 56"/>
      <path stroke="#dbaeff" strokeDasharray="3 3" d="M0 77V110"/>
     </g>
    </svg>
    <input type="range" min="0" max="100" value={v} disabled={coating} onChange={e=>{note('');set(+e.target.value)}} aria-label="Nozzle position"/>
    <div className="readout">{coating?'Spin coating…':Math.abs(v-center)<=6?'Centered':'Nozzle position '+v+' / 100'}</div>
   </div>
   <button className="enter" disabled={coating} onClick={()=>{if(Math.abs(v-center)>6)return warn('Off center. Aim the dotted line at the green ring.');spin(true);play(440,550);timer.current=setTimeout(win,950)}}><Droplet/>{coating?'Coating…':'Dispense resist'}</button>
  </>}
  {i===1&&<Stopwatch temp={r.soft} round={round} onWin={win} feedback={warn} play={play}/>}
  {i===2&&<>
   <div className="lab-screen">
    <svg viewBox="0 0 300 176" className="aligner" role="img" aria-label="Digital pattern and alignment marks on the wafer">
     <g transform="translate(150 88)">
      <circle r="83" fill="#19375a" stroke="#42648b" strokeWidth="3"/>
      <path stroke="#78a1bd" strokeDasharray="3 4" d="M-100 0H100M0 -85V85"/>
      <path d={glyph} stroke="#64f6ff" fill="#65deff44" strokeWidth="4"/>
      <path d="M-73 -8V8M-81 0H-65M73 -8V8M65 0H81" stroke="#b6deff" strokeWidth="3"/>
      {writing?<g>
        <clipPath id="write-area"><rect className="sweep" style={{animationDuration:sweepMs(r.dose)+"ms"}} x="-48" y="-132" width="96" height="90"/></clipPath>
        <path d={glyph} fill="#67edff" clipPath="url(#write-area)"/>
        <g className="sweep" style={{animationDuration:sweepMs(r.dose)+"ms"}}><rect x="-56" y="-46" width="112" height="9" fill="#cd8aff" opacity=".6"/><path d="M-57 -42H57" stroke="white" strokeWidth="3"/></g>
      </g>:<path d={glyph} transform={'translate('+offset[0]*13+' '+offset[1]*13+')'} stroke={shifted?'#ff89ce':'#64ffd3'} fill={shifted?'#e564a566':'#42ffc777'} strokeWidth="3"/>}
     </g>
    </svg>
    <div className="readout" aria-live="polite">{writing?'Writing pattern…':shifted?'X ' +offset[0]+'　 Y '+(-offset[1]):'Aligned'}</div>
   </div>
   <div className="keys">{['Left','Up','Down','Right'].map((s,n)=><button key={s} disabled={writing} onClick={()=>tune([-1,0,0,1][n],[0,-1,1,0][n])}>{s}</button>)}</div>
   <button className="enter" disabled={writing} onClick={()=>{
    if(shifted)return warn('Misaligned. Both X and Y must read zero.')
    good();write(true);timer.current=setTimeout(win,sweepMs(r.dose)+100)
   }}><Crosshair/>{writing?'Writing…':'Write pattern'}</button>
  </>}
  {i===3&&<>
   <div className="lab-screen heatgrid">{values.map((val,k)=><div key={k}>
     <div className="heatbar"><i style={{height:val*12.5+'%'}}/><b style={{bottom:'calc('+target*12.5+'% - 2px)'}}/></div>
     <strong>{r.peb+2*(val-target)} / {r.peb}°</strong>
     <div className="keys">{[-1,1].map(a=><button key={a} aria-label={(a===1?'Raise':'Lower')+' zone '+(k+1)} onClick={()=>{good();adjust(values.map((t,j)=>k===j?Math.min(8,Math.max(0,t+a)):t))}}>{a===1?<Plus size={18}/>:<Minus size={18}/>}</button>)}</div>
    </div>)}</div>
   <button className="enter" onClick={()=>values.every(x=>x===target)?win():warn('All three heaters must reach the target.')}><Thermometer/>Check heaters</button>
  </>}
  {(i===4||i===8)&&<div className="lab-screen">
   {i===8&&<div className="plasma-band" aria-hidden>{resist.map(x=><span key={x} style={{gridColumn:x+1}}>↓</span>)}</div>}
   <div className="chip-grid">{Array.from({length:21},(_,k)=>{
    const gone=picked.includes(k),active=i===4?mask.includes(k):path.includes(k),rank=path.indexOf(k)
    const now=i===8&&rank===picked.length
    return <button key={k} disabled={gone} className={gone?'gone':i===4?active?'lit':'purple':active?now?'next-cell':'exterior':'metal'}
     aria-label={i===4?(active?'Exposed tile ':'Resist tile ')+(k+1):active?'Etch '+(rank+1):'Metal mask '+(k+1)}
     onClick={()=>{
       if(i===4){if(!active)return warn('Keep the unexposed resist intact.');mark(k,mask.length)}
       else {if(!now)return warn('Follow the numbers. Tile '+(picked.length+1)+' was next.');mark(k,path.length)}
     }}>{gone?<Check size={18}/>:i===8&&active?rank+1:i===4&&active?'✦':''}</button>
    })}</div>
    <div className="readout">{i===4?r.resist:r.material+' · '+depthNm(r.rate,picked.length)+' nm'}　{picked.length} / {i===4?mask.length:path.length}</div>
  </div>}
  {i===5&&<>
    <div className="lab-screen curve">
     <div className="readout">{Math.round(25+(r.hard-25)*curve[picked.length]/2)} °C · Peak {r.hard} °C</div>
     <svg viewBox="0 0 300 124" role="img" aria-label={'Temperature profile. '+curve.slice(1).map((v,k)=>actions[Math.sign(curve[k]-v)+1]).join(', ')}>
      <path stroke="#728bb1" fill="none" strokeWidth="2" d="M12 5V112H292"/>
      {curve.map((v,k)=><g key={k}>
       {k>0&&<path d={'M'+(18+(k-1)*53)+' '+(99-curve[k-1]*41)+'L'+(18+k*53)+' '+(99-v*41)} stroke={k<=picked.length?'#76ffce':k===picked.length+1?'#ffda47':'#98b4da'} strokeDasharray={k>picked.length+1?'5 4':undefined} strokeWidth="5"/>}
       <circle cx={18+k*53} cy={99-v*41} r="5" fill={k<=picked.length?'#76ffce':'#e0edff'}/>
      </g>)}
     </svg>
     <div className="slots">{curve.slice(1).map((_,n)=><span key={n}>{n<picked.length?actions[picked[n]]:n+1}</span>)}</div>
    </div>
    <div className="keys">{cards.map(n=><button key={n} onClick={()=>{
      const k=picked.length
      if(n!==1+Math.sign(curve[k]-curve[k+1]))return warn('Read the yellow line. Rising means heat, flat means hold, falling means cool.')
      good();pick([...picked,n]);if(k+2===curve.length)win()
    }}>{actions[n]}</button>)}</div>
  </>}
  {i===6&&<>
    <div className="lab-screen shutter">
     <div className="readout">{r.metal} · {nm(total)} / {nm(thickness)} nm</div>
     <svg className="evap-source" viewBox="0 0 300 78" role="img" aria-label={sputter?'Plasma sputters metal onto the wafer':'An electron beam evaporates metal onto a wafer'}>
      <defs><linearGradient id="vapor" x1="0" y1="1" x2="0" y2="0"><stop stopColor="var(--metal)"/><stop offset="1" stopColor="var(--metal)" stopOpacity=".14"/></linearGradient></defs>
      <path d="M138 60L59 12H241L162 60Z" fill="url(#vapor)"/>
      <path d="M46 6H254" stroke="#83b4f5" strokeWidth="9"/>
      {total>0&&<path d="M46 11H254" stroke="var(--metal)" strokeWidth={1+Math.min(total,thickness)*.5}/>}
      {sputter?<g>
       <path d="M61 59H239V72H61Z" fill="var(--metal)" stroke="#deeaff" strokeWidth="3"/>
       {[82,115,148,181,214].map(x=><path key={x} transform={'translate('+x+' 37)'} d="M0 -6V14M-5 9L0 14L5 9" fill="none" stroke="#8dfaff" strokeWidth="3"/>)}
      </g>:<>
      <path d="M50 66Q90 -6 150 61" stroke="#8dfaff" strokeWidth="3" fill="none"/>
      <path d="M125 59H175L168 75H132Z" fill="#9caac4"/>
      <path d="M131 59H169" stroke="#ffff9d" strokeWidth="5"/>
      <path d="M30 71L51 49L63 61L48 76H30Z" fill="#5595de"/></>}
      <g key={picked.length} className={total?'plume':''} fill="#fff6a4">{[-2,-1,0,1,2].map(x=><circle key={x} cx={150+18*x} cy={38+5*(x%2)} r="2.5"/>)}</g>
     </svg>
     <div className="film">{Array.from({length:thickness},(_,n)=><b key={n} className={n<total?'plated':''}/>)}</div>
     <div className="slots">{[0,1,2].map(k=><span key={k}>{picked[k]?'+'+nm(picked[k])+' nm':'?'}</span>)}</div>
    </div>
    <div className="keys">{doses.map(n=><button key={n} disabled={picked.length>=3} onClick={()=>{
     good();pick([...picked,n]);if(picked.length===2){if(total+n===thickness)win();else warn('Deposited '+nm(total+n)+' nm. Target: '+nm(thickness)+' nm.')}
    }}>{n*10} s<small>+{nm(n)} nm</small></button>)}</div>
  </>}
  {i===7&&<div className="lab-screen lift">
    <div className="layers">{pieces.map(n=><button key={n} className={resist.includes(n)?'remove':'keep'} aria-label={(resist.includes(n)?'Lift resist ':'Keep metal ')+(n+1)} disabled={picked.includes(n)} onClick={()=>resist.includes(n)?mark(n,resist.length):warn('Leave the low metal strips on the wafer.')}><b/></button>)}</div>
    <div className="readout">Lifted {picked.length} / {resist.length}</div>
  </div>}
  </fieldset>
  {message&&<div className="notice" role="alert">{message}</div>}
  <button className={message?'enter':'secondary'} disabled={writing||coating} onClick={retry}><RotateCcw size={17}/>{message?'Try again · New pattern':'New pattern'}</button>
 </div>
}
type TourProps={account:Account,suit:number,bay:number,go:(b:number,spot?:number,arrive?:()=>void)=>void,play:Sound,player:string,counts:number[],pause:(v:boolean)=>void,help:boolean}
const zone=(n:number)=>stations.findIndex(spots=>spots.includes(n))
export function Tour({account,suit,bay,go,play,player,counts,pause,help}:TourProps){
 const [modal,show]=useState<'setup'|'map'|'game'|'done'|'lock'|'end'|'info'|'shop'|'kit'|null>(null)
 const [won,setWon]=useState(false)
 const [detail,inspect]=useState(0)
 const exhibit=exhibits[detail]
 const [stage,select]=useState(0)
 const key='cleanroom-tour-v1-'+player
 const [recipe,save]=useState(()=>{
  try{return restoreRecipe(localStorage.getItem('snf-recipe-v1-'+player))}catch{return defaults}
 })
 const [draft,change]=useState(recipe)
 const active=modal==='setup'||modal==='game'?draft:recipe
 const tool=stage===6?[active.method+' · '+deposition[active.method].name,guide+deposition[active.method].slug]:
  stage===8?[active.machine+' · ICP-RIE',guide+etchers[active.machine].slug]:tools[stage]
 const [round,setRound]=useState<Round|null>(null)
 const [section,setSection]=useState(()=>{
  try{const n=Number(localStorage.getItem('snf-section-'+player));if(Number.isInteger(n)&&n>0&&n<127)return n}catch{}
  return 42
 })
 const [progress,update]=useState(()=>{
  try{const n=Number(localStorage.getItem(key));return Number.isInteger(n)&&n>=0&&n<=9?n:0}catch{return 0}
 })
 const current=Math.min(8,progress)
 function open(view:typeof modal){pause(!!view);show(view)}
 function close(){open(null)}
 function travel(b:number){close();go(b);play(523,784)}
 function startGame(i:number){
  setRound(nextRound(i))
  open('game')
  play(523,660)
 }
 function enter(i:number,spot?:number){
  select(i);play(620)
  if(i>progress){open('lock');return}
  close()
  const slot=spot??(i===6?methods.indexOf(recipe.method):i===8?machines.indexOf(recipe.machine):stations[zone(i)].indexOf(i))
  change(i===6?withMethod(recipe,methods[slot]):i===8?withMachine(recipe,machines[slot]):recipe)
  go(zone(i),slot,()=>configurable(i)?open('setup'):startGame(i))
 }
 function shop(kit=false){
   if(!kit)go(6)
   open(kit?'kit':'shop')
   play(659,880)
 }
 function viewWafer(){setWon(false);open('end')}
 function win(){
   account.change({type:'earn',amount:reward})
   setWon(true)
   if(round&&configurable(stage)){
    const completed=stage===6?{...draft,thickness:filmNm(draft.growth,round.thickness)}:
     stage===8?{...draft,depth:depthNm(draft.rate,round.path.length)}:draft
    const result={...completed,applied:completed.applied|(1<<stage)}
    save(result)
    try{localStorage.setItem('snf-recipe-v1-'+player,JSON.stringify(result))}catch{}
   }
   const next=Math.max(progress,stage+1)
   update(next)
   if(round&&stage+1===next&&[2,4,7,8].includes(stage)){
     setSection(round.section)
     try{localStorage.setItem('snf-section-'+player,String(round.section))}catch{}
   }
   try{localStorage.setItem(key,String(next))}catch{}
   play(523,659,784,1047)
   open(stage===8?'end':'done')
 }
 useEffect(()=>{
  function onKey(e:KeyboardEvent){
    if(e.isComposing||e.target instanceof HTMLInputElement||modal||help||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
    if(e.code==='KeyM'){open('map');return}
    if(e.code==='KeyB'){shop(true);return}
    if(e.code==='KeyE'){
     if(bay===6){shop();return}
     if(!bay||zone(current)!==bay)travel(zone(current))
     else enter(current)
    }
  }
  window.addEventListener('keydown',onKey)
  return ()=>window.removeEventListener('keydown',onKey)
 })
 return <>
  <button className="fab-map" onClick={()=>open('map')} aria-label="Process map" title="Process map (M)"><MapIcon size={21}/><span>{bay?rooms[bay]:'L107 Map'}</span><b>{progress}/9</b></button>
  <div className="wallet-bar">
   <button className="badge" onClick={()=>shop()} aria-label={'Stockroom, '+account.wallet.coins+' Wafer Coins'} title="Stockroom">
    <Wafer/>{account.wallet.coins}<span><Store size={18}/><strong>Stockroom</strong></span>
   </button>
   <button className="square" onClick={()=>shop(true)} aria-label="My kit" title="My kit (B)"><Backpack size={22}/></button>
  </div>
  {bay===6?<button className="portal counter" onClick={()=>shop()}><Store/>Browse supplies</button>:!bay?<>
    <button className="way left" onClick={()=>travel(1)}><ArrowLeft size={20}/>Litho A</button>
    <button className="way right" onClick={()=>travel(3)}>Metal Lab<ArrowRight size={20}/></button>
    <button className="portal" onClick={()=>progress===9?viewWafer():travel(zone(current))}><Cpu size={26}/>{progress===9?'View wafer':progress?'Continue run':'Start wafer run'}</button></>:
   <div className="stations">{[0,1,2].map(n=>{
     const i=stations[bay][n]
     if(i<0){
      const index=bay===3?0:1+n/2
      const [label,id]=exhibits[index]
      return <button key={id} className="machine exhibit" onClick={()=>{inspect(index);go(bay,n,()=>{open('info');play(523,784)})}}>
       <span className="machine-sign"><b><Info size={18}/></b><span><strong>{label}</strong><small>{id}</small></span></span>
      </button>
     }
     const machine=i===6?methods[n]:i===8?machines[n]:stages[i][2]
     const title=i===6?(n===0?'Sputtering':'Evaporation'):i===8?['Metal etch','Plasma etch','Dielectric etch'][n]:stages[i][1]
     return <button key={n} className={'machine '+(i===progress?'ready':i<progress?'cleared':'locked')} onClick={()=>enter(i,n)} aria-label={number(i)+' '+title+' '+machine}>
      <span className="machine-sign"><b>{i<progress?<Check size={17}/>:i>progress?<LockKeyhole size={15}/>:number(i)}</b><span><strong>{title}</strong><small>{machine}</small></span></span>
      {i===progress&&<span className="beacon"/>}
     </button>
    })}</div>}
  {bay!==0&&<div className="fab-next">
    <button onClick={()=>travel(0)}>Main hall</button>
    <button onClick={()=>progress===9?viewWafer():zone(progress)===bay?enter(progress):travel(zone(progress))}><Gamepad2 size={19}/>{progress===9?'View wafer':zone(progress)===bay?number(progress)+' '+snippets[progress]:rooms[zone(progress)]+' →'}</button>
  </div>}
  {modal&&<Dialog key={modal} close={close} label={modal==='shop'||modal==='kit'?'Stockroom':modal==='info'?exhibit[0]:modal==='map'?'Process map':modal==='end'?'Wafer complete':stages[stage][0]}>
   {modal==='shop'||modal==='kit'?<Stockroom kit={modal==='kit'} account={account} play={play} suit={suit} hall={()=>travel(0)}/>:modal==='map'?<>
    <div className="eyebrow">STANFORD SNF · ALLEN L107</div>
    <h2>Process map</h2>
    <p>Pick a room to explore or a step to play.</p>
    <div className="directory">
     {rooms.map((r,j)=><div key={r}>
      <button className={'destination '+(bay===j?'here':'')} onClick={()=>travel(j)}><span style={{backgroundImage:'url(/'+(j?'bay'+j:'cleanroom')+'.png)'}}/><strong>{r}{j===bay&&<em>Here</em>}<small>{areas[j]}</small></strong><b aria-label={counts[j]+' online'}>{counts[j]} online</b></button>
      {j===6?<div className="routes shop-route"><button onClick={()=>shop()}>Shop supplies</button><button onClick={()=>shop(true)}>My kit</button></div>:j>0&&<div className="routes">{stations[j].filter((i,n,a)=>i>=0&&a.indexOf(i)===n).map(i=>{return <button key={i} className={i===progress?'active':i<progress?'ok':''} onClick={()=>enter(i)}><span>{i<progress?<Check size={15}/>:i>progress?<LockKeyhole size={13}/>:<CirclePlay size={16}/>} {number(i)} {['Coat','Bake','Expose','PEB','Develop','Bake','Deposit','Lift-off','Etch'][i]}</span>{featured[i]&&<small>{featured[i]}</small>}</button>})}</div>}
     </div>)}
    </div>
    <button className="enter" onClick={()=>progress===9?viewWafer():enter(current)}>{progress===9?'View wafer':'Start '+number(current)+' · '+stages[current][1]}</button>
   </>:modal==='info'?<>
    <div className="eyebrow">{areas[bay]}</div>
    <h2>{exhibit[0]}</h2>
    {exhibit[3]?<Source name={exhibit[1]+' · SNF tool guide'} url={exhibit[3]}/>:<><Plot r={recipe} stage={progress} section={section}/><RunLog r={recipe} progress={progress}/></>}
    <p>{exhibit[2]}</p>
    <button className="enter" onClick={close}>Back to lab</button>
   </>:modal==='end'?<>
    <div className="victory"><Trophy size={46}/></div><h2>Wafer complete!</h2>
    <p><b>{player}</b>, you cleared all nine stages!</p>
    {won&&<div className="coin-bonus"><Wafer/>+{reward} Wafer Coins</div>}
    <Plot r={recipe} stage={9} section={section}/>
    <p>{recipe.depth?recipe.machine+' etched '+recipe.depth+' nm of '+recipe.material+' with '+recipe.gas+'.':stages[8][4]}</p>
    <RunLog r={recipe} progress={9}/>
    <button className="enter" onClick={()=>travel(0)}>Back to main hall</button>
    <button className="secondary" onClick={()=>shop()}><Store size={17}/>Visit Stockroom</button>
    <button className="secondary" onClick={()=>enter(8)}><RotateCcw size={17}/>Replay etch</button>
    <button className="secondary" onClick={()=>open('map')}><MapIcon size={17}/>Choose a stage</button>
   </>:<>
    <div className="eyebrow">{number(stage)} / 09　{stages[stage][0]}</div>
    <h2>{stages[stage][1]}{modal==='done'?' complete':''}</h2>
    <Source name={tool[0]} url={tool[1]}/>
    {modal==='setup'?<Setup i={stage} r={draft} change={change} start={()=>startGame(stage)}/>:modal==='lock'?<>
      <p>This station is locked. Complete step {number(current)} first.</p>
      <button className="enter" onClick={()=>enter(current)}>Start {stages[current][1]}</button>
    </>:modal==='done'?<>
      <div className="coin-bonus"><Wafer/>+{reward} Wafer Coins</div>
      <Plot r={recipe} stage={stage+1} section={round&&[2,4,7,8].includes(stage)?round.section:section}/>
      <p>{configurable(stage)&&<><b>{setting(stage,recipe)}{stage===6?' · '+recipe.thickness+' nm':''}</b><br/></>}{stages[stage][4]}</p>
      <button className="enter" onClick={()=>enter(stage+1)}><CirclePlay size={22}/>Next · {number(stage+1)} {stages[stage+1][1]}</button>
      <button className="secondary" onClick={()=>enter(stage)}><RotateCcw size={17}/>Replay with new pattern</button>
      <button className="secondary" onClick={close}>Back to lab</button>
    </>:round&&<Puzzle r={draft} edit={()=>open('setup')} key={stage+"-"+round.key} round={round} retry={()=>startGame(stage)} i={stage} win={win} play={play}/>}
   </>}
   {modal!=='done'&&modal!=='end'&&modal!=='shop'&&modal!=='kit'&&<small className="sim">{modal==='map'?'Unofficial game map · Layout adapted for play':'Simulation only · Not operating instructions'}</small>}
  </Dialog>}
 </>
}
