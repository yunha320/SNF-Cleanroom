export const categories=['Wafer cases','Wafers','Tweezers','Safety glasses']
export const supplies=[
 ['Ocean case','Cobalt blue wafer case',2,'#489bff','#173f9b','#8de9ff'],
 ['Berry case','Raspberry pink wafer case',4,'#ff76ac','#a93262','#ffd3de'],
 ['Solar case','Sunrise gold wafer case',6,'#ffb622','#be5214','#fff4a6'],
 ['Si (100)','Silver silicon wafer',2,'#92b7d4','#37547e','#f5ffff'],
 ['Si (111)','Iridescent silicon wafer',4,'#8069f6','#4a309e','#60ffda'],
 ['Oxidized Si','Sunset oxide wafer',6,'#ed79b3','#9a336d','#ffdc80'],
 ['Steel tips','Steel tweezers',1,'#91abc8','#364c75','#f6ffff'],
 ['Ceramic tips','Ceramic tweezers',3,'#19b99e','#105778','#efffff'],
 ['Carbon tips','Carbon tweezers',5,'#8b7ad9','#302661','#e0c3ff'],
 ['Glacier','Aqua safety glasses',2,'#30dbe6','#15609b','#cbffff'],
 ['Amber','Gold safety glasses',4,'#ffb620','#bd500f','#fff8ba'],
 ['Orchid','Violet safety glasses',6,'#c78bff','#7118b6','#ffd0ff']
] as const
export type Wallet={coins:number,owned:number[],gear:number}
export type Change={type:'buy'|'equip'|'remove',id:number}|{type:'earn',amount:1|2}
export const reward=2
export const slot=(id:number)=>Math.floor(id/3)
// Four two-bit selections. Zero leaves a slot empty.
export function equipped(gear:number,category:number){
 const value=(gear>>(category*2))&3
 return value?category*3+value-1:-1
}
export function equip(gear:number,id:number,remove=false){
 const shift=slot(id)*2
 return (gear&~(3<<shift))|((remove?0:1+id%3)<<shift)
}
export function loadWallet(raw:string|null,completed:number):Wallet{
 if(raw!==null)try{
  const w=JSON.parse(raw)
  if(Array.isArray(w?.owned)&&Number.isSafeInteger(w.coins)&&w.coins>=0){
   const owned=supplies.map((_,i)=>i).filter(i=>w.owned.includes(i))
   const gear=owned.reduce((g,id)=>equipped(w.gear,slot(id))===id?equip(g,id):g,0)
   return {owned,gear,coins:w.coins}
  }
 }catch{}
 const steps=Number.isInteger(completed)&&completed>=0&&completed<=9?completed:0
 return {coins:steps*reward,owned:[],gear:0}
}
export function transact(w:Wallet,action:Change):Wallet{
 if(action.type==='earn')return {...w,coins:w.coins+action.amount}
 const {id,type}=action
 if(!Number.isInteger(id)||!supplies[id])return w
 const price=supplies[id][2]
 if(type==='buy'){
   if(w.coins<price||w.owned.includes(id))return w
   return {coins:w.coins-price,owned:[...w.owned,id],gear:equip(w.gear,id)}
 }
 if(!w.owned.includes(id)||(type==='remove'&&equipped(w.gear,slot(id))!==id))return w
 return {...w,gear:equip(w.gear,id,type==='remove')}
}
