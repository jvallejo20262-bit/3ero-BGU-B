/* Lista de compras y suma de lo registrado. La lista sale del plan publicado; no agrega ni quita nada. */
import type {Comida,Registro} from './tipos.ts';import {num} from './sesiones.ts';
export type Articulo={k:string;t:string;cuanto:string;veces:number};
const may=(x:string)=>x[0]!.toUpperCase()+x.slice(1),norma=(x:string)=>x.trim().toLowerCase().replace(/\s+/g,' ');
/** «Arroz 95 g» → nombre, cantidad y unidad. Sin número, se cuenta cuántas veces aparece. */
export function partir(t:string):{n:string;v:number;u:string}{const m=/^(.*?)[\s:,(]+(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|u|unidades|unidad)\b\.?\)?\s*$/i.exec(t.trim()),d=m?null:/^(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l|u|unidades|unidad)\s+(?:de\s+)?(.+)$/i.exec(t.trim());if(!m&&!d)return{n:norma(t),v:0,u:''};let v=+(m?m[2]!:d![1]!).replace(',','.'),u=(m?m[3]!:d![2]!).toLowerCase();if(u==='kg'){v*=1000;u='g'}else if(u==='l'){v*=1000;u='ml'}else if(u.startsWith('u'))u='u';return{n:norma(m?m[1]!:d![3]!),v,u}}
const cantidad=(v:number,u:string)=>u==='g'&&v>=1000?`${num(v/1000,2)} kg`:u==='ml'&&v>=1000?`${num(v/1000,2)} L`:u==='u'?`${num(v,1)} ${v===1?'unidad':'unidades'}`:`${num(v)} ${u}`;
export function compras(D:Comida[][]):Articulo[]{const M=new Map<string,{n:string;s:Record<string,number>;veces:number}>();for(const d of D)for(const m of d)if(m.nombre)for(const i of m.ingredientes){const x=partir(i);if(!x.n)continue;const a=M.get(x.n)??{n:x.n,s:{},veces:0};a.veces++;if(x.v)a.s[x.u]=(a.s[x.u]??0)+x.v;M.set(x.n,a)}
 return[...M.values()].map(a=>({k:a.n,t:may(a.n),cuanto:Object.entries(a.s).map(([u,v])=>cantidad(v,u)).join(' + '),veces:a.veces})).sort((a,b)=>a.t.localeCompare(b.t,'es'))}
/** Suma solo lo que la persona anotó; `sin`: registros sin valores, que no se pueden sumar. */
export const sumar=(L:Registro[])=>L.reduce((a,x)=>({kcal:a.kcal+(x.kcal??0),p:a.p+(x.p??0),c:a.c+(x.c??0),g:a.g+(x.g??0),sin:a.sin+(x.kcal||x.p||x.c||x.g?0:1)}),{kcal:0,p:0,c:0,g:0,sin:0});
