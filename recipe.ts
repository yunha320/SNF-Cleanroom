// Game parameters. The available combinations and timing are illustrative.
export const resists:Record<string,{color:string,height:number}>={
 'Shipley 3612':{color:'#b58aff',height:20},
 'SPR 220-3':{color:'#fa8cbd',height:27},
 'AZ 5214E':{color:'#58d5bb',height:23}
}
export const metals:Record<string,[string,string]>={
 Au:['Gold','#ffca46'],Al:['Aluminum','#d3e7fc'],Ti:['Titanium','#98adcb'],
 Cr:['Chromium','#b8d1e3'],Pt:['Platinum','#e5e2ef'],Ni:['Nickel','#abc6b8'],
 Cu:['Copper','#ff985b'],Ag:['Silver','#e7f7ff'],Pd:['Palladium','#b9c5ed'],
 Mo:['Molybdenum','#90a2bc'],W:['Tungsten','#a4aec2'],Ta:['Tantalum','#a5a4d0']
}
export const deposition={
 AJA2:{name:'E-beam evaporation',metals:['Au','Al','Ti','Cr','Pt','Ni','Cu','Ag','Pd'],slug:'aja2-evaporator-aja2-evap'},
 Lesker2:{name:'Sputtering',metals:['Al','Ti','Cr','Ag','Pd','Mo','W','Ta'],slug:'lesker2-sputter-lesker2-sputter'}
}
export const etchers={
 'Ox-gen':{materials:['Si','SiGe'],gases:['SF₆','CF₄'],slug:'oxford-plasma-pro-icp-rie-ox-gen'},
 'PT-MTL':{materials:['Al','GaN'],gases:['Cl₂','BCl₃'],slug:'plasma-therm-versaline-ll-icp-metal-etcher-pt-mtl'},
 'PT-Ox':{materials:['SiO₂','Si₃N₄','SiC'],gases:['CF₄','CHF₃','C₄F₈'],slug:'plasma-therm-versaline-ll-icp-dielectric-etcher-pt-ox'}
}
export const plasma:Record<string,string>={'SF₆':'#de8dff','CF₄':'#64d6ff','Cl₂':'#98ffd2','BCl₃':'#ff92cb','CHF₃':'#a9a4ff','C₄F₈':'#ffb983'}
export const targets:Record<string,string>={Si:'#648ed4',SiGe:'#a984de',Al:'#a2bbcd',GaN:'#35b5b0','SiO₂':'#5fb7ed','Si₃N₄':'#938fca',SiC:'#778ca6'}
export type Method=keyof typeof deposition
export type Machine=keyof typeof etchers
export type Recipe={resist:string,soft:number,peb:number,hard:number,dose:number,method:Method,metal:string,growth:number,machine:Machine,material:string,gas:string,rate:number,thickness:number,depth:number,applied:number}
export const defaults:Recipe={resist:'Shipley 3612',soft:90,peb:100,hard:110,dose:100,method:'AJA2',metal:'Au',growth:1,machine:'Ox-gen',material:'Si',gas:'SF₆',rate:100,thickness:0,depth:0,applied:0}
type Field='soft'|'peb'|'hard'|'dose'|'growth'|'rate'
export const fields:Partial<Record<number,[Field,string,string,number,number,number]>>={
 1:['soft','Soft bake temperature','°C',50,200,1],
 2:['dose','Exposure dose','mJ/cm²',1,1000,1],
 3:['peb','Post-exposure temperature','°C',50,200,1],
 5:['hard','Hard bake temperature','°C',50,200,1],
 6:['growth','Growth rate','Å/s',0.1,20,0.1],
 8:['rate','Etch rate','nm/min',1,1000,1]
}
function choose(list:string[],v:string){return list.includes(v)?v:list[0]}
export function withMethod(r:Recipe,method:Method){
 return {...r,method,metal:choose(deposition[method].metals,r.metal)}
}
export function withMachine(r:Recipe,machine:Machine){
 const {materials,gases}=etchers[machine]
 return {...r,machine,gas:choose(gases,r.gas),material:choose(materials,r.material)}
}
export function restoreRecipe(raw:string|null):Recipe{
 try{
  const data=JSON.parse(raw||'{}')
  const r={...defaults}
  for(const field of Object.values(fields)){
   if(!field)continue
   const [key,,,min,max,step]=field
   const n=data[key]
   if(Number.isFinite(n)&&n>=min&&n<=max&&Math.abs(Math.round(n/step)*step-n)<1e-8)r[key]=n
  }
  for(const key of ['depth','thickness'] as const)if(Number.isFinite(data[key])&&data[key]>=0)r[key]=data[key]
  if(Number.isInteger(data.applied))r.applied=data.applied&511
  r.resist=choose(Object.keys(resists),data.resist)
  const method=choose(Object.keys(deposition),data.method) as Method
  const machine=choose(Object.keys(etchers),data.machine) as Machine
  return withMachine(withMethod({...r,gas:data.gas,material:data.material,metal:data.metal},method),machine)
 }catch{return {...defaults}}
}
// One shutter unit is ten seconds. A plasma tile represents six seconds.
export const filmNm=(growth:number,units:number)=>Math.round(growth*units*10)/10
export const depthNm=(rate:number,tiles:number)=>rate*tiles/10
export const sweepMs=(dose:number)=>550+2*dose
export function setting(i:number,r:Recipe){
 return [r.resist,r.soft+' °C',r.dose+' mJ/cm²',r.peb+' °C','',r.hard+' °C',
  r.method+' · '+r.metal+' · '+r.growth+' Å/s','',r.machine+' · '+r.material+' · '+r.gas+' · '+r.rate+' nm/min'][i]
}
