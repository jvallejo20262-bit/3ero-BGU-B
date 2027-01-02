/* Lector de archivos .FIT (relojes y ciclocomputadores). Solo lee los mensajes que la app usa; lo demás se salta.
   Acepta también el .zip que entrega Garmin Connect y el .gz de Strava. */
import {gunzipSync,unzipSync} from 'fflate';
export type Msg=Record<number,number|string|number[]>;export type Fit=Record<number,Msg[]>&{cortado?:boolean};
const MAX=60*1024*1024,USA=new Set([0,18,19,20,26,34,225]),EPOCA=631065600;
/* tipo base → [bytes, lector, valor que significa «sin dato»] */
type Lee=(v:DataView,o:number,le:boolean)=>number;const u8:Lee=(v,o)=>v.getUint8(o),u16:Lee=(v,o,l)=>v.getUint16(o,l),u32:Lee=(v,o,l)=>v.getUint32(o,l),b64=(f:'getBigInt64'|'getBigUint64'):Lee=>(v,o,l)=>Number(v[f](o,l));
const TIPO:Record<number,[number,Lee,number]>={0:[1,u8,255],1:[1,(v,o)=>v.getInt8(o),127],2:[1,u8,255],3:[2,(v,o,l)=>v.getInt16(o,l),32767],4:[2,u16,65535],5:[4,(v,o,l)=>v.getInt32(o,l),2147483647],6:[4,u32,4294967295],8:[4,(v,o,l)=>v.getFloat32(o,l),NaN],9:[8,(v,o,l)=>v.getFloat64(o,l),NaN],10:[1,u8,0],11:[2,u16,0],12:[4,u32,0],13:[1,u8,255],14:[8,b64('getBigInt64'),Number(0x7fffffffffffffffn)],15:[8,b64('getBigUint64'),Number(0xffffffffffffffffn)],16:[8,b64('getBigUint64'),0]};
const firma=(b:Uint8Array,o=0)=>b.length>o+12&&b[o+8]===46&&b[o+9]===70&&b[o+10]===73&&b[o+11]===84;
/** Saca el .FIT de un .zip o .gz, o lo devuelve igual. */
export function abrir(b:Uint8Array):Uint8Array{let r:Uint8Array|undefined=b;try{if(b[0]===80&&b[1]===75){const Z=unzipSync(b,{filter:f=>/\.fit$/i.test(f.name)&&f.originalSize<MAX});const L=Object.values(Z).filter(x=>firma(x)).sort((x,y)=>y.length-x.length);if(!L.length)throw 0;if(L.length>1)throw 1;r=L[0]}else if(b[0]===31&&b[1]===139){const n=b.length>4?new DataView(b.buffer,b.byteOffset).getUint32(b.length-4,true):0;if(n>MAX)throw 0;r=gunzipSync(b)}}catch(e){throw new Error(e===1?'Ese .zip trae varios entrenamientos. Ábrelo y sube los archivos .FIT uno por uno.':'Ese archivo comprimido no trae un entrenamiento .FIT.')}
 if(!r||!firma(r)){const t=String.fromCharCode(...b.slice(0,400));throw new Error(/<gpx|TrainingCenterDatabase/i.test(t)?'Ese archivo es GPX o TCX. En Garmin Connect elige «Exportar original» para bajar el .FIT.':'Ese archivo no es un .FIT válido.')}return r}
type Def={n:number;le:boolean;C:[number,number,number][];largo:number};
export function leerFit(b:Uint8Array):Fit{const v=new DataView(b.buffer,b.byteOffset,b.byteLength),R:Fit={};let ini=0;
 /* un archivo puede traer varios .FIT seguidos */
 while(firma(b,ini)){const cab=b[ini]!,tam=v.getUint32(ini+4,true),fin=Math.min(b.length,ini+cab+tam),D:Record<number,Def>={};if(ini+cab+tam>b.length)R.cortado=true;let o=ini+cab,ult=0;
  try{while(o<fin){const h=b[o++]!;
   if(!(h&128)&&h&64){const le=b[o+1]===0,n=v.getUint16(o+2,le),k=b[o+4]!;o+=5;const C:Def['C']=[];let largo=0;for(let i=0;i<k;i++,o+=3){const s=b[o+1]!;C.push([b[o]!,s,b[o+2]!&31]);largo+=s}if(h&32){const q=b[o++]!;for(let i=0;i<q;i++,o+=3)largo+=b[o+1]!}D[h&15]={n,le,C,largo};continue}
   const d=D[h&128?(h>>5)&3:h&15];if(!d)throw new RangeError('definición');if(o+d.largo>fin)throw new RangeError('corto');
   const usa=USA.has(d.n),m:Msg={};let p=o;if(h&128&&ult){ult=ult+(((h&31)-(ult&31)+32)&31);m[253]=ult}
   for(const[f,s,t]of d.C){if(usa||f===253){if(t===7){let x='';for(let i=0;i<s&&b[p+i];i++)x+='%'+b[p+i]!.toString(16).padStart(2,'0');if(x)try{m[f]=decodeURIComponent(x)}catch{/* texto ilegible */}}
     else{const T=TIPO[t];if(T&&s%T[0]===0){const L:number[]=[];for(let i=0;i<s;i+=T[0]){const y=T[1](v,p+i,d.le);if(y!==T[2]&&!Number.isNaN(y))L.push(y)}if(L.length)m[f]=s===T[0]?L[0]!:L}}}p+=s}
   o+=d.largo;if(typeof m[253]==='number')ult=m[253];if(usa)(R[d.n]??=[]).push(m)}}catch(e){if(!(e instanceof RangeError))throw e;R.cortado=true}
  ini=fin+2}
 return R}
export const num=(m:Msg|undefined,f:number,esc=1):number|undefined=>{const x=m?.[f];return typeof x==='number'?x/esc:Array.isArray(x)?x[0]!/esc:undefined};
/** hora del archivo → milisegundos */
export const hora=(t:number)=>(t+EPOCA)*1000;
