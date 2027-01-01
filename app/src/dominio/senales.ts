import type {Clave} from './tipos.ts';
/* Rango habitual: promedio de los días previos de la misma persona ± 1,5 desviaciones típicas, con un margen mínimo por señal.
   Hacen falta 7 días previos. Solo se marca la dirección que pide atención. No es una puntuación ni un diagnóstico. */
export const SENAL:Record<Clave,{nombre:string;unidad:string;mala:1|-1;margen:number;dec:number}>={
 sueno:{nombre:'Sueño',unidad:'h',mala:-1,margen:.75,dec:1},pulso:{nombre:'Pulso en reposo',unidad:'lpm',mala:1,margen:4,dec:0},vfc:{nombre:'Variabilidad',unidad:'ms',mala:-1,margen:7,dec:0},energia:{nombre:'Energía',unidad:'de 10',mala:-1,margen:1.5,dec:0},estres:{nombre:'Estrés',unidad:'de 10',mala:1,margen:1.5,dec:0}};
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
