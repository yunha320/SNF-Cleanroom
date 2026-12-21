import {useState} from 'react'
import {CirclePlay,Check,SlidersHorizontal} from 'lucide-react'
import {resists,metals,deposition,etchers,withMethod,withMachine,fields,setting,filmNm,sweepMs,type Recipe,type Method,type Machine} from './recipe'

function Choices({label,items,value,onPick,kind=''}:{label:string,items:string[],value:string,onPick:(s:string)=>void,kind?:string}){
 return <section>
  <strong>{label}{kind==='metals'&&<small>{metals[value][0]}</small>}</strong>
  <div role="group" aria-label={label} className={'choices '+kind}>
   {items.map(x=><button type="button" key={x} aria-pressed={x===value} onClick={()=>onPick(x)} title={kind==='metals'?metals[x][0]:x}>
    {kind==='bottles'&&<svg viewBox="0 0 32 36" width="34" height="38" aria-hidden shapeRendering="crispEdges">
     <path fill="#1e3962" d="M9 1h14v8h-2v2h4v3h3v20H4V14h3v-3h4V9H9Z"/>
     <path fill={resists[x].color} d="M13 9h6v5h4v2h2v15H7V16h2v-2h4Z"/>
     <path fill="white" d="M11 3h10v3H11zM8 19h16v8H8z"/><path fill="#375283" d="M12 22h8v2h-8z"/>
    </svg>}
    {kind==='metals'&&<i style={{background:metals[x][1]}}/>}
    {x}{kind==='methods'&&<small>{deposition[x as Method].name}</small>}
    {kind==='bottles'&&x===value&&<Check size={16}/>}
   </button>)}
  </div>
 </section>
}
export function Setup({i,r,change,start}:{i:number,r:Recipe,change:(r:Recipe)=>void,start:()=>void}){
 const field=fields[i]
 const [raw,set]=useState(field?String(r[field[0]]):'')
 const [key,label,unit,min,max,step]=field||['soft','','',0,0,1]
 const valid=!field||(raw!==''&&+raw>=min&&+raw<=max&&Math.abs(Math.round(+raw/step)*step- +raw)<1e-8)
 function update(s:string){
  set(s)
  if(s!==''&&+s>=min&&+s<=max)change({...r,[key]:+s})
 }
 const etcher=etchers[r.machine]
 const hint=[
  'Positive tone · Exposed areas will dissolve during development.',
  'Higher temperatures move the heat marker faster.',
  'Laser sweep · '+(sweepMs(r.dose)/1000).toFixed(2)+' s',
  'Balance all three zones at '+r.peb+' °C.','',
  'Follow the heating curve up to '+r.hard+' °C.',
  '10 s of deposition adds '+filmNm(r.growth,1)+' nm of '+r.metal+'.','',
  '6 s per tile · '+r.rate/10+' nm of '+r.material+' etched per tile.'
 ][i]
 return <form className="setup" onSubmit={e=>{e.preventDefault();if(valid)start()}}>
  {i===0&&<Choices label="Photoresist" items={Object.keys(resists)} value={r.resist} onPick={resist=>change({...r,resist})} kind="bottles"/>}
  {i===6&&<>
   <Choices label="Deposition method" items={Object.keys(deposition)} value={r.method} onPick={x=>change(withMethod(r,x as Method))} kind="methods"/>
   <Choices label="Metal" items={deposition[r.method].metals} value={r.metal} onPick={metal=>change({...r,metal})} kind="metals"/>
  </>}
  {i===8&&<>
   <Choices label="Etching machine" items={Object.keys(etchers)} value={r.machine} onPick={x=>change(withMachine(r,x as Machine))}/>
   <Choices label="Material to etch" items={etcher.materials} value={r.material} onPick={material=>change({...r,material})}/>
   <Choices label="Process gas" items={etcher.gases} value={r.gas} onPick={gas=>change({...r,gas})}/>
  </>}
  {field&&<section className="dial">
   <label htmlFor="setting-value">{label}</label>
   <div><input id="setting-value" aria-invalid={!valid} type="number" inputMode={step<1?'decimal':'numeric'} required value={raw} min={min} max={max} step={step} onChange={e=>update(e.target.value)}/><b>{unit}</b></div>
   <input type="range" aria-label={label+' slider'} min={min} max={max} step={step} value={r[key]} onChange={e=>update(e.target.value)}/>
   <small><span>{min} {unit}</span><span>{max} {unit}</span></small>
  </section>}
  <div className="setting-hint" aria-live="polite">{valid?hint:'Enter '+min+'–'+max+' '+unit+' in steps of '+step+'.'}</div>
  <button className="enter" disabled={!valid}><CirclePlay size={22}/>Start challenge</button>
 </form>
}
export function EditSettings({i,r,edit}:{i:number,r:Recipe,edit:()=>void}){
 return <button className="edit-setting" onClick={edit}><SlidersHorizontal size={16}/>{setting(i,r)}<b>Edit</b></button>
}
export function RunLog({r,progress}:{r:Recipe,progress:number}){
 const names=['Resist','Soft bake','Dose','PEB','','Hard bake','Metal','','Etch']
 return <dl className="run-log">{names.map((name,i)=>i<progress&&Boolean(r.applied&(1<<i))&&name&&<div key={name}>
  <dt>{name}</dt><dd>{setting(i,r)}{i===6&&r.thickness>0?' · '+r.thickness+' nm':''}{i===8&&r.depth>0?' · '+r.depth+' nm':''}</dd>
 </div>)}</dl>
}
