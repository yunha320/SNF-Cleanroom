import {Worn} from "./gear"
import React from "react"
const ink='#13254d'
export const suits=[
 ['Bunny','#fcffff','#ccdef8','#8aabdb','#ff99b8','#448bfa'],
 ['Cat','#ffbad7','#f685b2','#c34f8a','#ffefd6','#ee508a'],
 ['Bear','#ffd957','#ffa936','#d57523','#f78245','#e8781b'],
 ['Frog','#90f8ce','#42d9ab','#209b90','#ff98ac','#108876'],
 ['Puppy','#dbbaff','#b894f7','#8264d3','#8962dd','#7542c8']
]
export function Suit({n,mini=false,gear=0}:{n:number,mini?:boolean,gear?:number}){
 const [,base,shade,dark,inner,accent]=suits[n]
 const visor=n===2?'#422247':n===1?'#391c45':'#10254b'
 const eye=n===2?'#fff49a':n===1?'#fff5f9':'#88ffff'
 return <svg className="suit" viewBox={mini?"0 0 40 33":"0 0 40 49"} shapeRendering="crispEdges" aria-hidden>
 {!mini&&<g>
 <path fill={ink} d="M11 28H29V30H31V32H33V35H35V41H33V43H30V47H28V48H21V47H19V48H12V47H10V43H7V41H5V35H7V32H9V30H11Z"/>
 <path fill={dark} d="M11 31H29V33H31V36H33V40H30V39H28V45H22V41H18V45H12V39H10V40H7V36H9V33H11Z"/>
 <path fill={shade} d="M12 31H28V33H30V36H28V35H26V42H24V44H22V40H18V44H13V36H11V35H9V33H12Z"/>
 <path fill={base} d="M12 32H26V35H25V39H22V38H18V40H13V35H11V33H12Z"/>
 <path fill={ink} d="M11 35H13V40H11ZM27 35H29V40H27ZM19 31H21V39H19ZM7 36H11V38H7ZM29 36H33V38H29Z"/>
 <path fill="#519df4" d="M7 38H11V40H10V41H8V40H7ZM29 38H33V40H32V41H30V40H29ZM12 44H18V46H12ZM22 44H28V46H22Z"/>
 <path fill="#a6ffff" d="M7 38H9V40H7ZM29 38H31V40H29ZM12 44H16V45H12ZM22 44H25V45H22Z"/>
 <path fill={accent} d="M22 34H26V37H22Z"/><path fill="white" d="M23 35H25V36H23Z"/>
 </g>}
 {[0,1].map(i=><g key={i} transform={i?'translate(40 0) scale(-1 1)':''}>
 {n===0&&<><path fill={ink} d="M8 0H14V2H16V5H17V14H7V9H6V2H8Z"/><path fill={base} d="M8 2H14V5H15V12H9V9H8Z"/><path fill={inner} d="M10 4H12V6H13V11H10Z"/></>}
 {n===1&&<><path fill={ink} d="M5 15V4H10V5H12V7H14V9H16V16Z"/><path fill={base} d="M7 14V6H9V7H11V9H13V14Z"/><path fill={inner} d="M8 9H10V10H11V13H8Z"/></>}
 {n===2&&<><path fill={ink} d="M6 5H13V7H15V14H13V16H6V14H4V7H6Z"/><path fill={base} d="M6 7H13V14H6Z"/><path fill={inner} d="M8 9H12V14H8Z"/></>}
 {n===3&&<><path fill={ink} d="M8 4H15V6H17V15H6V6H8Z"/><path fill={base} d="M8 6H15V14H8Z"/><path fill="#fff" d="M9 6H14V11H9Z"/><path fill={ink} d="M10 7H13V10H10Z"/></>}
 {n===4&&<><path fill={ink} d="M5 9H13V20H10V24H3V22H1V13H3V11H5Z"/><path fill={inner} d="M5 11H11V18H8V22H3V14H5Z"/></>}
 </g>)}
 <path fill={ink} d="M13 9H27V10H30V12H33V14H35V17H36V26H34V29H31V31H27V32H13V31H9V29H6V26H4V17H5V14H7V12H10V10H13Z"/>
 <path fill={dark} d="M13 11H27V12H30V14H33V17H34V25H32V27H30V29H26V30H14V29H10V27H8V25H6V17H7V14H10V12H13Z"/>
 <path fill={shade} d="M13 11H27V12H30V14H32V17H33V24H31V27H28V28H12V27H9V25H7V23H6V17H7V14H10V12H13Z"/>
 <path fill={base} d="M13 11H26V12H29V14H31V17H29V24H26V26H12V25H8V22H6V17H7V14H10V12H13Z"/>
 <path fill="white" d="M11 13H15V14H11ZM9 14H11V16H9ZM16 12H18V13H16Z"/>
 <path fill={ink} d="M12 15H28V16H31V18H32V25H30V27H27V28H13V27H10V25H8V18H9V16H12Z"/>
 <path fill={visor} d="M12 17H28V18H30V24H28V25H26V26H14V25H12V24H10V18H12Z"/>
 <path fill="#34578a" d="M12 17H28V18H30V20H27V19H13V20H12V22H10V18H12Z"/>
 <path fill="#75bff5" d="M12 17H17V18H14V19H12ZM18 17H20V18H18Z"/>
 <g className="eyes" fill={eye}><path d="M15 20H17V24H15ZM23 20H25V24H23Z"/></g>
 <path fill="#f795b5" d="M12 23H14V24H12ZM26 23H28V24H26Z"/>
 <path fill={shade} d="M15 28H25V29H15Z"/>
 {gear>0&&<Worn gear={gear} mini={mini}/>}
 </svg>
}
const letters:Record<string,string>={
 S:'M1 0H7V2H2V3.5H6V4.5H7V8H6V9H0V7H5V5.5H1V4.5H0V1H1Z',
 F:'M0 0H7V2H2V3.5H6V5.5H2V9H0Z',
 C:'M1 0H6V1H7V3H5V2H2V7H5V6H7V8H6V9H1V8H0V1H1Z',
 L:'M0 0H2V7H7V9H0Z',
 E:'M0 0H7V2H2V3.5H6V5.5H2V7H7V9H0Z',
 A:'M0 9V2H1V1H2V0H5V1H6V2H7V9H5V6H2V9ZM2 2V4H5V2Z',
 N:'M0 0H2V1H3V3H4V4H5V0H7V9H5V8H4V6H3V5H2V9H0Z',
 R:'M0 0H6V1H7V5H5.5V6H6.5V7H7V9H4.7V7H4V6H3V5H2V9H0ZM2 2V3.5H5V2Z',
 O:'M1 0H6V1H7V8H6V9H1V8H0V1H1ZM2 2V7H5V2Z',
 M:'M0 9V0H2V1H3V2H4V1H5V0H7V9H5V4H4.5V5.5H2.5V4H2V9Z',
 U:'M0 0H2V7H5V0H7V8H6V9H1V8H0Z',
 B:'M0 0H6V1H7V4H6V5H7V8H6V9H0ZM2 2V3.5H5V2ZM2 5.5V7H5V5.5Z'
}
export function Logo(){
 return <svg className="logo" viewBox="-5 -2.5 81 31" role="img" aria-label="SNF Cleanroom" shapeRendering="crispEdges">
 <defs>{['#aed7ff','#9d1024'].map((c,i)=><linearGradient key={c} id={'grad'+i} x2="0" y2="100%"><stop offset="0" stopColor={i?'#ff6060':'#ffffff'}/><stop offset=".48" stopColor={i?'#ea3940':'#ffffff'}/><stop offset=".48" stopColor={i?'#c82132':'#daf5ff'}/><stop offset="1" stopColor={c}/></linearGradient>)}</defs>
 {['CLEANROOM','SNF'].map((word,i)=><g key={word} transform={i?'translate(18 0) scale(1.4)':'translate(0 15.4)'}>
 {[3,2,1,0].map(row=><g key={row} transform={'translate(0 '+(row===3?1.32:0)+')'} stroke={row===1&&i?'#fff3d8':row?ink:'none'} strokeWidth={i?(row===1?1.3:2.7):2} fill={row===1&&i?'#fff3d8':row?ink:'url(#grad'+i+')'} fillRule="evenodd">
 {[...word].map((l,k)=><path key={k} d={letters[l]} transform={'translate('+(i?9:8)*k+' 0)'}/>)}</g>)}
 </g>)}
 {[0,1].map(i=><g key={i} transform={i?'translate(71 0) scale(-1 1)':''}>
 <path d="M0 7H13V9H0ZM4 11H13V12.5H4Z" stroke={ink} strokeWidth="1.8"/><path fill="#ffdd59" d="M0 7H13V9H0ZM4 11H13V12.5H4Z"/>
 <path transform="translate(9 2)" stroke={ink} strokeWidth="1.5" paintOrder="stroke" fill="#ffdf4a" d="M0 -3H1V-1H2V0H3.5V1H2V2H1V4H0V2H-1V1H-2.5V0H-1V-1H0Z"/>
 </g>)}
 </svg>
}
export function Star({color='#ffd03a'}:{color?:string}){
 return <svg viewBox="0 0 11 13" className="star" shapeRendering="crispEdges" aria-hidden><path fill={color} d="M5 0H6V3H7V5H9V6H11V7H9V8H7V10H6V13H5V10H4V8H2V7H0V6H2V5H4V3H5Z"/></svg>
}
export function Pad(){
 return <svg viewBox="0 0 80 16" className="pad" shapeRendering="crispEdges" aria-hidden>
 <path fill="#b4d8fb" d="M7 6H73V8H78V12H72V14H64V15H16V14H8V12H2V8H7Z"/>
 <path fill="#25467b" d="M13 1H67V2H73V3H77V5H79V10H76V12H70V13H63V14H17V13H10V12H4V10H1V5H3V3H7V2H13Z"/>
 <path fill="#547eb9" d="M3 6H77V9H74V11H68V12H62V13H18V12H12V11H6V9H3Z"/>
 <path fill="#73fff7" d="M3 5H6V4H10V3H16V2H64V3H70V4H74V5H77V7H73V8H68V9H60V10H20V9H12V8H7V7H3Z"/>
 <path fill="#eaffff" d="M6 5H11V4H17V3H63V4H69V5H74V6H69V7H62V8H18V7H11V6H6Z"/>
 <path fill="#99d7f8" d="M17 5H25V4H55V5H63V6H55V7H25V6H17Z"/>
 <path fill="#7dffff" d="M8 9H12V10H8ZM68 9H72V10H68ZM34 11H46V12H34Z"/>
 </svg>
}
