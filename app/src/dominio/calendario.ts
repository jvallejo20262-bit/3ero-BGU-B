/* Un mes de calendario: lo planificado y lo que se hizo por fuera del plan, juntos. */
import type {Sesion} from './tipos.ts';import {deIso,iso,lunes,sumar} from './fechas.ts';
/** libre: se hizo sin estar en el plan. sin: ya pasó y nadie la registró. */
export type Estado='hecha'|'parcial'|'sin'|'pendiente'|'libre';
export const estadoDe=(x:Sesion,hoy:string,libre=false):Estado=>libre?'libre':x.real?(x.real.min<x.min*.8?'parcial':'hecha'):x.fecha<hoy?'sin':'pendiente';
/** Primer día del mes que está a n meses de una fecha. */
export const mesDe=(f:string,n=0)=>{const d=deIso(f);return iso(new Date(d.getFullYear(),d.getMonth()+n,1,12))};
/** Semanas completas que cubren el mes: 4, 5 o 6. */
export function semanasDelMes(mes:string):string[][]{const fin=sumar(mesDe(mes,1),-1),o:string[][]=[];for(let l=lunes(mesDe(mes));l<=fin;l=sumar(l,7))o.push(Array.from({length:7},(_,i)=>sumar(l,i)));return o}
export type Pieza={x:Sesion;e:Estado};
export function porDia(plan:Sesion[],libres:Sesion[],hoy:string,deporte=''):Map<string,Pieza[]>{const M=new Map<string,Pieza[]>();for(const[L,l]of[[plan,false],[libres,true]] as const)for(const x of L)if(!deporte||x.deporte===deporte){const p={x,e:estadoDe(x,hoy,l)},v=M.get(x.fecha);if(v)v.push(p);else M.set(x.fecha,[p])}return M}
/** Totales de lo hecho en el mes. Lo que falta por hacer no suma. */
export function totales(M:Map<string,Pieza[]>,mes:string,tss:(x:Sesion)=>number){const t={min:0,km:0,tss:0,hechas:0,previstas:0,libres:0},k=mesDe(mes).slice(0,7);for(const[f,L]of M)if(f.slice(0,7)===k)for(const{x,e}of L){if(e==='libre')t.libres++;else t.previstas++;if(x.real){if(e!=='libre')t.hechas++;t.min+=x.real.min;t.km+=x.real.km;t.tss+=tss(x)}}return t}
