import type {Bloque,Sesion,Plantilla} from './tipos.ts';import {deporte,type Metrica} from './deportes.ts';import {lunes,sumar,entre} from './fechas.ts';
export const num=(x:number,d=0)=>{const[a,b]=x.toFixed(d).split('.');const e=a!.replace(/\B(?=(\d{3})+(?!\d))/g,' ');return b&&+b?`${e},${b.replace(/0+$/,'')}`:e};
export const dur=(m:number)=>{m=Math.round(m);const h=Math.floor(m/60);return h?`${h} h${m%60?` ${m%60} min`:''}`:`${m} min`};
/** "10 × 100 m" → 10 */
export const repeticiones=(s:string)=>Math.min(40,Number(/^(\d+)\s*[×x]/.exec(s)?.[1]??1));
/** Tramos para dibujar la sesión. El descanso ocupa una parte del bloque según lo que dice el plan. */
export type Tramo={bloque:number;fase:number;min:number;altura:number};
export const esfuerzoDe=(b:Bloque)=>b.zona?b.zona/5:({Suave:.25,Moderada:.5,Media:.5,Fuerte:.8,Alta:.8} as Record<string,number>)[b.intensidad]??(b.fase===1?.7:.3);
export const segundos=(t:string)=>{const m=/(\d+)(?::(\d+))?\s*(min|s)?/.exec(t);return m?(m[3]==='s'?+m[1]!:+m[1]!*60+ +(m[2]??0)):0};
export function tramos(p:Plantilla):Tramo[]{return p.bloques.flatMap((b,i)=>{const n=repeticiones(b.series),h=Math.min(1,esfuerzoDe(b)),d=segundos(b.descanso)/60;if(n<2||!d)return[{bloque:i,fase:b.fase,min:b.min,altura:h}];
 const rec=Math.min(d,b.min/n*.6),tr=b.min/n-rec;return Array.from({length:n},()=>[{bloque:i,fase:b.fase,min:tr,altura:h},{bloque:i,fase:3,min:rec,altura:.14}]).flat()})}
export const FASES=['Calentamiento','Bloque principal','Vuelta a la calma','Recuperación'];
export function metricas(s:Plantilla):[string,string][]{const M=s.bloques.filter(b=>b.fase===1),d=deporte(s.deporte),obj=M.find(b=>b.objetivo)?.objetivo??'',z=Math.max(0,...M.map(b=>b.zona));
 const V:Record<Metrica,[string,string]>={duracion:['Duración',dur(s.min)],distancia:['Distancia',s.km?num(s.km,1)+' km':''],metros:['Metros',s.km?num(s.km*1000):''],ritmo:[d.objetivo,obj],potencia:[d.objetivo,obj],series:['Series',String(M.reduce((a,b)=>a+repeticiones(b.series),0)||'')],ejercicios:['Ejercicios',String(M.length||'')],esfuerzo:['Esfuerzo',`${s.rpe} de 10`]};
 const o=d.metricas.map(k=>V[k]).filter(x=>x[1]);if(z&&o.length<5)o.push(['Zona',`Z${z}`]);return o}
/** Carga de la sesión: minutos × esfuerzo percibido (método session-RPE de Foster). */
export const carga=(s:Sesion)=>s.real?s.real.min*s.real.rpe:0,cargaPlan=(s:Sesion)=>s.min*s.rpe;
export const vencidas=(L:Sesion[],desde:string,hoy:string)=>L.filter(s=>s.fecha>=desde&&s.fecha<=hoy&&(s.fecha<hoy||s.real));
/** Parte del plan vencido que se cumplió. Los descansos no son sesiones, así que nunca restan. */
export const cumplimiento=(L:Sesion[],desde:string,hoy:string)=>{const v=vencidas(L,desde,hoy);return v.length?v.filter(s=>s.real).length/v.length:null};
/** Plan de esta semana frente al promedio hecho en las 4 anteriores. Describe un cambio; no predice lesiones. */
export function cambioCarga(L:Sesion[],hoy:string){const l=lunes(hoy),W=[1,2,3,4].map(k=>L.filter(s=>s.fecha>=sumar(l,-7*k)&&s.fecha<sumar(l,-7*k+7)).reduce((a,s)=>a+carga(s),0));if(W.some(x=>!x))return null;
 const a=L.filter(s=>s.fecha>=l&&s.fecha<sumar(l,7)).reduce((x,s)=>x+(s.real?carga(s):s.fecha<hoy?0:cargaPlan(s)),0);return a/(W.reduce((x,y)=>x+y,0)/4)-1}
/** Días seguidos cumpliendo lo previsto. Un descanso programado mantiene la racha; hoy no la rompe. */
export function racha(L:Sesion[],hoy:string){if(!L.length)return 0;const ini=L.reduce((a,s)=>s.fecha<a?s.fecha:a,hoy);let n=0;for(let f=hoy;f>=ini;f=sumar(f,-1)){const D=L.filter(s=>s.fecha===f);if(D.length&&!D.some(s=>s.real)){if(f===hoy)continue;break}n++}return n}
export const semanas=(L:Sesion[],hoy:string,n:number)=>Array.from({length:n},(_,i)=>{const d=sumar(lunes(hoy),-7*(n-1-i)),S=L.filter(s=>s.fecha>=d&&s.fecha<sumar(d,7));return{desde:d,plan:S.reduce((a,s)=>a+s.min,0),hecho:S.reduce((a,s)=>a+(s.real?.min??0),0),km:S.reduce((a,s)=>a+(s.real?.km??0),0),sesiones:S.filter(s=>s.real).length}});
export function marcas(L:Sesion[]){const R=L.filter(s=>s.real),o:{titulo:string;valor:string;sesion:Sesion}[]=[];for(const k of new Set(R.map(s=>s.deporte))){const d=deporte(k),G=R.filter(s=>s.deporte===k);if(d.distancia){const s=G.reduce((a,b)=>b.real!.km>a.real!.km?b:a);if(s.real!.km)o.push({titulo:`Mayor distancia, ${d.nombre.toLowerCase()}`,valor:d.distancia==='m'?num(s.real!.km*1000)+' m':num(s.real!.km,1)+' km',sesion:s})}}
 if(R.length){const s=R.reduce((a,b)=>b.real!.min>a.real!.min?b:a);o.push({titulo:'Sesión más larga',valor:dur(s.real!.min),sesion:s})}return o}
export const diasPara=(hoy:string,f:string)=>entre(hoy,f);
