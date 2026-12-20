// A round is drawn once, when the player reaches a tool or requests a retry.
// Each key identifies a visible part of the challenge, not just a random seed.
const range=(n:number)=>Array.from({length:n},(_,i)=>i)
function pick<T>(items:T[]):T{return items[Math.floor(Math.random()*items.length)]}
function shuffle<T>(items:T[]){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
const columns=range(7)
const count=(bits:number)=>columns.filter(c=>bits&(1<<c)).length
const layouts=range(128).filter(bits=>[3,4].includes(count(bits)))
const curves=[
 [0,1,2,2,1,0], [0,1,1,2,2,0], [0,2,2,1,1,0], [0,1,2,2,2,0],
 [0,2,2,2,1,0], [0,1,1,1,2,0], [0,2,1,1,2,0], [0,1,2,1,1,0]
]
const glyphs=[
 ['01110','01010','11011','10001','11111'],
 ['11111','00100','10101','11111','10001'],
 ['10001','01010','00100','01010','10001'],
 ['10101','10101','11111','00100','01110'],
 ['11111','10000','10111','10001','11111'],
 ['01110','11011','10001','11011','01110'],
 ['10101','11111','00100','11111','10101'],
 ['10001','11011','01110','00100','00100'],
 ['01010','11111','01010','11111','01010'],
 ['10101','10101','10101','10101','10101']
]
const options=[
 [34,39,44,50,56,61,66], [22,30,38,46,54,62,70], range(glyphs.length),
 [2,3,4,5,6], layouts, range(curves.length), [7,8,9,10,11,12,13,14,15], layouts, layouts
]
export function drawRound(stage:number,previous=-1){
 const key=pick(options[stage].filter(x=>x!==previous))
 const center=stage===0?key:50
 const nozzle=pick(range(101).filter(x=>Math.abs(x-center)>=18))
 const low=stage===1?key:44,high=low+pick([18,20,22])
 const offset=[pick([-2,-1,1,2]),pick([-2,-1,1,2])]
 const glyph=glyphs[stage===2?key:0]
 const design=glyph.map((row,y)=>[...row].map((v,x)=>v==='1'?'M'+(x*17-42)+' '+(y*16-39)+'h15v14h-15Z':'').join('')).join('')
 const target=stage===3?key:4
 const heat=shuffle([target-pick([1,2]),target+pick([1,2]),target+pick([-2,-1,1,2])])
 // Set bits represent the exposed resist or the metal left after lift-off.
 const section=stage===2?parseInt([...glyph[2]].reverse().join(''),2)*2:
   [4,7,8].includes(stage)?key:42
 const rows=[pick(layouts),section,pick(layouts)]
 const mask=range(21).filter(i=>rows[Math.floor(i/7)]&(1<<(i%7)))
 const path=shuffle(range(21).filter(i=>!mask.includes(i)))
 const curve=curves[stage===5?key:0]
 const cards=shuffle([0,1,2])
 const thickness=stage===6?key:11
 // Keep only shutter settings that can hit the target in exactly three shots.
 const sets=[[1,3,4],[1,3,5],[2,3,5],[2,4,5],[2,4,6],[3,4,6],[2,5,6]]
 const doses=pick(sets.filter(a=>a.some(x=>a.some(y=>a.includes(thickness-x-y)))))
 const resist=columns.filter(i=>!(section&(1<<i)))
 return {key,center,nozzle,low,high,speed:pick([24,27,30,33]),offset,design,target,heat,section,mask,path,curve,cards,thickness,doses,resist}
}
export type Round=ReturnType<typeof drawRound>
const last=new Map<number,number>()
export function nextRound(stage:number){
 const id='snf-pattern-v1-'+stage
 let previous=last.get(stage)
 try{const v=localStorage.getItem(id);if(v!==null)previous=Number(v)}catch{}
 const round=drawRound(stage,previous)
 last.set(stage,round.key)
 try{localStorage.setItem(id,String(round.key))}catch{}
 return round
}
