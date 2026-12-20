import {equipped,slot,supplies} from './inventory'
const ink='#142750'
export function PixelItem({id,wafer=-1}:{id:number,wafer?:number}){
 const [,,,base,shade,shine]=supplies[id]
 switch(slot(id)){
 case 0:return <g>
  <path fill={ink} d="M10 2H22V4H24V7H29V9H31V28H29V30H3V28H1V9H3V7H8V4H10ZM12 5V7H20V5Z" fillRule="evenodd"/>
  <path fill={shade} d="M3 9H29V28H3Z"/>
  <path fill={base} d="M3 9H28V25H3ZM10 4H22V5H10Z"/>
  <path fill={shine} d="M3 9H28V11H5V25H3Z"/>
  <path fill={ink} d="M3 15H29V17H3ZM4 14H7V20H4ZM25 14H28V20H25Z"/>
  <path fill="white" d="M4 14H7V17H4ZM25 14H28V17H25Z"/>
  {wafer>=0?<g transform="translate(6 8) scale(.625)"><PixelItem id={wafer}/></g>:<><circle cx="16" cy="18" r="8" fill={ink}/><circle cx="16" cy="18" r="6" fill={shade}/><path fill={shine} d="M12 17H20V19H12ZM15 14H17V22H15Z"/></>}
 </g>
 case 1:return <g>
  <path fill={ink} d="M11 2H21V4H25V7H28V11H30V21H28V25H25V28H22V30H10V28H7V25H4V21H2V11H4V7H7V4H11Z"/>
  <path fill={shade} d="M11 4H21V6H24V8H26V11H28V21H26V24H24V26H21V28H11V26H8V24H6V21H4V11H6V8H8V6H11Z"/>
  <path fill={base} d="M11 4H20V6H24V8H26V12H27V18H25V22H22V25H12V23H8V20H6V12H7V8H11Z"/>
  <path fill={shine} d="M22 6H24V8H26V11L11 26H8V24H6V22ZM16 5H20L5 20V16Z"/>
  <path fill="white" d="M11 5H16V7H11V9H9V11H7V8H9V6H11ZM8 21L22 7L23 8L9 22Z"/>
  <path fill="#fff" opacity=".45" d="M9 10H24V11H9ZM5 16H27V17H5ZM8 22H24V23H8ZM10 7H11V24H10ZM16 5H17V26H16ZM22 7H23V24H22Z"/>
 </g>
 case 2:return <g>
  <path d="M2 27L6 19L22 3H27L29 5V10L13 26L5 30L10 23L21 11L9 22Z" fill={base} stroke={ink} strokeWidth="3" paintOrder="stroke"/>
  <path d="M3 26L6 19L22 3H25L8 20ZM6 29L11 23L27 7L28 9L12 25Z" fill={shine}/>
  <path d="M12 14L21 5M17 19L26 10" stroke={shade} strokeWidth="2"/>
  <path d="M13 12L15 14M16 9L18 11M19 6L21 8" stroke={shine}/>
 </g>
 default:return <g>
  <path fill={ink} d="M0 10H2V8H30V10H32V19H30V22H28V24H20V22H18V19H14V22H12V24H4V22H2V19H0Z"/>
  <path fill={base} d="M2 11H4V10H28V11H30V18H28V21H26V22H21V20H19V17H13V20H11V22H6V21H4V18H2Z"/>
  <path fill={shade} d="M4 12H14V16H12V19H10V20H6V18H4ZM18 12H28V18H26V20H22V19H20V16H18Z"/>
  <path fill={shine} d="M4 10H28V11H4ZM5 12H11L5 18ZM19 12H25L19 18Z"/>
  <path fill="white" d="M5 12H8V14H5ZM19 12H22V14H19Z"/>
 </g>
 }
}
export function Worn({gear,mini}:{gear:number,mini:boolean}){
 const box=equipped(gear,0),wafer=equipped(gear,1),tips=equipped(gear,2),lens=supplies[equipped(gear,3)]
 return <>
  {lens&&<g>
   <path d="M6 18H9V16H31V18H34V22H31V25H29V27H23V26H21V23H19V26H17V27H11V25H9V22H6Z" fill={lens[3]} stroke={ink} strokeWidth="1.5" paintOrder="stroke"/>
   <path d="M10 18H18V24H16V25H12V24H10ZM22 18H30V24H28V25H24V24H22Z" fill={ink}/>
   <path d="M10 17H30V18H10ZM11 19H15L11 23ZM25 19H29L25 23Z" fill={lens[5]}/>
   <path className="eyes" d="M15 20H17V24H15ZM23 20H25V24H23Z" fill="white"/>
  </g>}
  {!mini&&(box>=0||wafer>=0)&&<g transform="translate(-2 34) scale(.48)"><PixelItem id={box>=0?box:wafer} wafer={wafer}/></g>}
  {!mini&&tips>=0&&<g transform="translate(27 28) scale(.52)"><PixelItem id={tips}/></g>}
 </>
}
