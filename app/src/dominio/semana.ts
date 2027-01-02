/* Esta semana frente a las anteriores, contando solo hasta el mismo día de la semana. Así un martes no se compara con una semana entera. */
import type {Sesion} from './tipos.ts';import type {UmbralesE} from './umbrales.ts';import {tssHecho} from './rendimiento.ts';import {diaSemana,lunes,sumar} from './fechas.ts';
export type Comparada={k:'min'|'km'|'sesiones'|'tss';hoy:number;antes:number|null};
const suma=(L:Sesion[],U:UmbralesE,d:string,h:string)=>{const S=L.filter(x=>x.real&&x.fecha>=d&&x.fecha<=h);return{min:S.reduce((a,x)=>a+x.real!.min,0),km:S.reduce((a,x)=>a+x.real!.km,0),sesiones:S.length,tss:S.reduce((a,x)=>a+(tssHecho(x,U)?.tss??0),0)}};
/** antes: promedio de las últimas `n` semanas a esta altura; null si la persona aún no tenía historia. */
export function comparar(L:Sesion[],U:UmbralesE,hoy:string,n=4):Comparada[]{const l=lunes(hoy),i=diaSemana(hoy),ini=L.filter(x=>x.real).reduce((m,x)=>x.fecha<m?x.fecha:m,'9999'),S=Array.from({length:n},(_,k)=>sumar(l,-7*(k+1))).filter(d=>sumar(d,6)>=ini).map(d=>suma(L,U,d,sumar(d,i))),a=suma(L,U,l,hoy);
 return(['min','km','sesiones','tss'] as const).map(k=>({k,hoy:a[k],antes:S.length&&!(k==='tss'&&S.every(x=>!x.tss)&&S.some(x=>x.sesiones))?S.reduce((t,x)=>t+x[k],0)/S.length:null}))}
