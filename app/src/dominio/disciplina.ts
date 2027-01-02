/* Rendimiento por disciplina. Cada número sale de actividades registradas; si falta un dato no se estima sin decirlo. */
import type {Actividad,Serie} from './actividad.ts';import {sumar} from './fechas.ts';
export type Punto={f:string;v:number;id:string};
const orden=(a:Punto,b:Punto)=>a.f<b.f?-1:a.f>b.f?1:0;
/** Evolución de una marca: todas las actividades que la cubren. menor: gana el valor más bajo. */
export function evolucion(L:Actividad[],d:'bici'|'carrera',t:string):{P:Punto[];mejor:Punto|null}{const P=L.filter(a=>a.dep===d).flatMap(a=>a.mejores.filter(m=>m[0]===t).map(m=>({f:a.fecha,v:m[1],id:a.id}))).sort(orden),mejor=P.reduce<Punto|null>((m,x)=>!m||(d==='bici'?x.v>m.v:x.v<m.v)?x:m,null);return{P,mejor}}
/** Mejor potencia por duración: en todo el historial y desde una fecha. */
export const TIEMPOS=['5 s','1 min','5 min','20 min','1 h'];
export const curva=(L:Actividad[],desde:string)=>TIEMPOS.map(t=>{const V=L.filter(a=>a.dep==='bici').flatMap(a=>a.mejores.filter(m=>m[0]===t).map(m=>({f:a.fecha,v:m[1]}))),mx=(x:typeof V)=>x.length?Math.max(...x.map(y=>y.v)):null;return{t,todo:mx(V),per:mx(V.filter(x=>x.f>=desde))}});
/** FTP estimado de cada mes: 95 % de la mejor potencia de 20 minutos. */
export function ftpMes(L:Actividad[]):{m:string;v:number}[]{const M=new Map<string,number>();for(const a of L)if(a.dep==='bici')for(const[t,v]of a.mejores)if(t==='20 min'){const m=a.fecha.slice(0,7);M.set(m,Math.max(M.get(m)??0,v))}return[...M].map(([m,v])=>({m,v:Math.round(v*.95)})).sort((a,b)=>a.m<b.m?-1:1)}
/** SWOLF: segundos + brazadas por largo. Solo en piscina y con brazadas. */
export const swolf=(a:Actividad)=>{if(a.dep!=='nado'||!a.piscina||!a.v||!a.cad)return null;const s=a.piscina/a.v;return Math.round(s+a.cad*s/60)};
/** Metros por brazada. */
export const porBrazada=(a:Actividad)=>a.dep==='nado'&&a.v&&a.cad?a.v*60/a.cad:null;
export const serieDe=(L:Actividad[],f:(a:Actividad)=>number|null|undefined,minSeg=600):Punto[]=>L.filter(a=>a.seg>=minSeg).map(a=>({f:a.fecha,v:f(a)??NaN,id:a.id})).filter(x=>isFinite(x.v)&&x.v>0).sort(orden);
/** Volumen de fuerza: repeticiones × kilos. sin: series sin peso o sin repeticiones, que no suman. */
export type Fuerza={vol:number;series:number;reps:number;sin:number;E:{n:string;kg:number;reps:number;series:number;/** Epley: kg × (1 + reps/30), hasta 12 repeticiones */rm:number|null}[]};
export function fuerza(S:Serie[]):Fuerza{const M=new Map<string,Fuerza['E'][number]>(),o={vol:0,series:S.length,reps:0,sin:0};for(const x of S){o.reps+=x.reps??0;if(x.reps&&x.kg)o.vol+=x.reps*x.kg;else o.sin++;const e=M.get(x.nombre)??{n:x.nombre,kg:0,reps:0,series:0,rm:null};e.series++;if((x.kg??0)>e.kg){e.kg=x.kg!;e.reps=x.reps??0}if(x.kg&&x.reps&&x.reps<=12)e.rm=Math.max(e.rm??0,x.reps===1?x.kg:x.kg*(1+x.reps/30));M.set(x.nombre,e)}return{...o,E:[...M.values()].sort((a,b)=>b.kg-a.kg)}}
/** Dos periodos iguales y seguidos. */
export type Total={n:number;seg:number;km:number;sube:number;kcal:number};
export function periodos(L:Actividad[],hoy:string,dias:number):[Total,Total]{const t=(d:string,h:string)=>L.filter(a=>a.fecha>=d&&a.fecha<=h).reduce<Total>((o,a)=>({n:o.n+1,seg:o.seg+a.seg,km:o.km+a.km,sube:o.sube+(a.sube??0),kcal:o.kcal+(a.kcal??0)}),{n:0,seg:0,km:0,sube:0,kcal:0}),i=sumar(hoy,-dias+1);return[t(i,hoy),t(sumar(i,-dias),sumar(i,-1))]}
/** CSV que abren Excel y Hojas de cálculo en español: punto y coma y coma decimal. Las fórmulas se neutralizan. */
export const csv=(F:(string|number|undefined|null)[][])=>'\uFEFF'+F.map(r=>r.map(x=>{if(x==null)return'';if(typeof x==='number')return String(Math.round(x*100)/100).replace('.',',');const t=/^[=+\-@\t\r]/.test(x)?`'${x}`:x;return/[;"\n]/.test(t)?`"${t.replace(/"/g,'""')}"`:t}).join(';')).join('\r\n');
