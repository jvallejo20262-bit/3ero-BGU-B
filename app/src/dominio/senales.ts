import type {Clave} from './tipos.ts';
/* Rango habitual: promedio de los días previos de la misma persona ± 1,5 desviaciones típicas, con un margen mínimo por señal.
   Hacen falta 7 días previos. Solo se marca la dirección que pide atención. No es una puntuación ni un diagnóstico. */
export const SENAL:Record<Clave,{nombre:string;unidad:string;mala:1|-1;margen:number;dec:number}>={
 sueno:{nombre:'Sueño',unidad:'h',mala:-1,margen:.75,dec:1},pulso:{nombre:'Pulso en reposo',unidad:'lpm',mala:1,margen:4,dec:0},vfc:{nombre:'Variabilidad',unidad:'ms',mala:-1,margen:7,dec:0},energia:{nombre:'Energía',unidad:'de 10',mala:-1,margen:1.5,dec:0},estres:{nombre:'Estrés',unidad:'de 10',mala:1,margen:1.5,dec:0},fatiga:{nombre:'Cansancio muscular',unidad:'de 10',mala:1,margen:1.5,dec:0}};
export const CLAVES=Object.keys(SENAL) as Clave[];
export const MINIMO=7;
export type Lectura={clave:Clave;valor:number|null;previos:number[];min:number|null;max:number|null;estado:'bien'|'fuera'|'sin'};
export const promedio=(v:number[])=>v.reduce((a,b)=>a+b,0)/(v.length||1);
export function leer(clave:Clave,previos:number[],valor:number|null):Lectura{
 if(valor==null||previos.length<MINIMO)return{clave,valor,previos,min:null,max:null,estado:'sin'};
 const m=promedio(previos),s=Math.sqrt(promedio(previos.map(x=>(x-m)**2))),w=Math.max(SENAL[clave].margen,1.5*s),min=m-w,max=m+w;
 return{clave,valor,previos,min,max,estado:(SENAL[clave].mala>0?valor>max:valor<min)?'fuera':'bien'}}
export function resumen(L:Lectura[],dolor:number|null){const con=L.filter(x=>x.estado!=='sin'),fuera=con.filter(x=>x.estado==='fuera'),d=dolor!=null&&dolor>=4;
 const total=con.length+(dolor==null?0:1),mal=fuera.length+(d?1:0);return{total,bien:total-mal,fuera,dolor:d,nivel:total<3?'sin' as const:d||mal>2?'atencion' as const:mal?'revisar' as const:'bien' as const}}

/* Índice de recuperación, de 0 a 100. Cada señal de hoy se compara con los días previos de la misma persona:
   50 es su día normal y cada desviación típica a favor o en contra mueve 20 puntos, con tope en 0 y 100. El índice es el promedio simple.
   Hacen falta 3 señales con 7 días previos cada una. El dolor no entra: se muestra aparte. Orienta; no diagnostica ni decide el entrenamiento. */
export const SENALES_INDICE=3;
export function puntos(l:Lectura):number|null{if(l.valor==null||l.estado==='sin')return null;const m=promedio(l.previos),s=Math.max(SENAL[l.clave].margen/1.5,Math.sqrt(promedio(l.previos.map(x=>(x-m)**2))));return Math.max(0,Math.min(100,50-SENAL[l.clave].mala*(l.valor-m)/s*20))}
export function indice(L:Lectura[]):{v:number|null;con:number}{const P=L.map(puntos).filter((x):x is number=>x!=null);return{v:P.length>=SENALES_INDICE?Math.round(promedio(P)):null,con:P.length}}
export const lecturaIndice=(v:number)=>v>=65?'Mejor que tu día normal':v>=40?'Como un día normal':v>=25?'Por debajo de lo habitual':'Muy por debajo de lo habitual';
