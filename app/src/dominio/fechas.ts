/* Fechas de calendario como texto local AAAA-MM-DD: nunca se convierten a UTC, así no cambian de día. */
const p=(n:number)=>String(n).padStart(2,'0');
export const iso=(d:Date)=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
export const deIso=(s:string)=>{const[a,m,d]=s.split('-').map(Number);return new Date(a!,m!-1,d!,12)};
export const sumar=(s:string,n:number)=>{const d=deIso(s);d.setDate(d.getDate()+n);return iso(d)};
export const hoy=()=>iso(new Date());
/** 0 = lunes */
export const diaSemana=(s:string)=>(deIso(s).getDay()+6)%7;
export const lunes=(s:string)=>sumar(s,-diaSemana(s));
export const semana=(s:string)=>Array.from({length:7},(_,i)=>sumar(lunes(s),i));
export const entre=(a:string,b:string)=>Math.round((deIso(b).getTime()-deIso(a).getTime())/864e5);
export const DIAS=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'],INICIAL='LMXJVSD';
export const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export const larga=(s:string)=>`${DIAS[diaSemana(s)]}, ${deIso(s).getDate()} de ${MESES[deIso(s).getMonth()]}`;
export const corta=(s:string)=>`${deIso(s).getDate()} ${MESES[deIso(s).getMonth()]!.slice(0,3)}`;
