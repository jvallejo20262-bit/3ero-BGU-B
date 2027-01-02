/* Carga a lo largo del tiempo. Modelo de impulso y respuesta (Banister; lo usan TrainingPeaks y otros):
   condición = media exponencial de 42 días del TSS diario (CTL); fatiga = la de 7 días (ATL); forma = condición − fatiga de ayer (TSB).
   Describe la carga registrada. No mide cómo está el cuerpo ni predice lesiones. */
import {firmes,type UmbralesE} from './umbrales.ts';import type {Bienestar,Sesion} from './tipos.ts';import {RPEH,tssPlan} from './carga.ts';import {sumar,lunes,entre} from './fechas.ts';import {DEP} from './carga.ts';import {zonas,type Actividad,type Zonas} from './actividad.ts';
/** TSS de lo hecho. est: no lo midió un archivo ni lo anotó la persona; sale del plan o del esfuerzo. */
export function tssHecho(x:Sesion,U:UmbralesE={}):{tss:number;est:boolean}|null{const r=x.real;if(!r)return null;if(r.tss)return{tss:r.tss,est:!!r.est};if(x.min&&x.bloques.length){return{tss:Math.round(tssPlan(x,firmes(U))*Math.min(2,r.min/x.min)),est:true}}return r.rpe?{tss:Math.round(r.min/60*RPEH[Math.min(10,r.rpe)]!),est:true}:null}
export type Dia={f:string;tss:number;est:boolean;plan:number;ctl:number;atl:number;tsb:number;futuro:boolean};
/** Un punto por día desde la primera sesión hecha. Lo futuro usa el plan publicado. */
export function serie(L:Sesion[],U:UmbralesE,hoy:string,futuro=0):Dia[]{const H=L.filter(x=>x.real).map(x=>x.fecha).sort();if(!H.length)return[];const M=new Map<string,{t:number;e:boolean;p:number}>();for(const x of L){const m=M.get(x.fecha)??{t:0,e:false,p:0},h=tssHecho(x,U);if(h){m.t+=h.tss;m.e||=h.est}if(x.min)m.p+=tssPlan(x,firmes(U));if(!h&&x.fecha>=hoy&&x.min)m.t+=x.fecha>hoy?tssPlan(x,firmes(U)):0;M.set(x.fecha,m)}
 const o:Dia[]=[];let c=0,a=0;for(let f=H[0]!,fin=sumar(hoy,futuro);f<=fin;f=sumar(f,1)){const m=M.get(f),t=m?.t??0,b=c-a;c+=(t-c)/42;a+=(t-a)/7;o.push({f,tss:t,est:!!m?.e,plan:m?.p??0,ctl:c,atl:a,tsb:b,futuro:f>hoy})}return o}
export type Sem={desde:string;tss:number;plan:number;min:number;planMin:number;km:number;sube:number;hechas:number;previstas:number;porDep:Record<'carrera'|'bici'|'nado'|'otro',number>;rpe:number|null};
export const grupoDe=(k:string)=>(DEP[k]??'otro') as keyof Sem['porDep'];
export function semanasDe(L:Sesion[],act:Actividad[],U:UmbralesE,hoy:string,n:number):Sem[]{return Array.from({length:n},(_,i)=>{const d=sumar(lunes(hoy),-7*(n-1-i)),h=sumar(d,7),S=L.filter(x=>x.fecha>=d&&x.fecha<h),R=S.filter(x=>x.real),e=R.filter(x=>x.real!.rpe),P=S.filter(x=>x.min),porDep={carrera:0,bici:0,nado:0,otro:0};for(const x of R){const pa=act.filter(a=>(a.sesion===x.id||a.id===x.id)&&a.partes).flatMap(a=>a.partes!);if(pa.length)for(const p of pa)porDep[p.dep??'otro']+=p.seg/60;else porDep[grupoDe(x.deporte)]+=x.real!.min}
 return{desde:d,tss:R.reduce((a,x)=>a+(tssHecho(x,U)?.tss??0),0),plan:P.reduce((a,x)=>a+tssPlan(x,firmes(U)),0),min:R.reduce((a,x)=>a+x.real!.min,0),planMin:P.reduce((a,x)=>a+x.min,0),km:R.reduce((a,x)=>a+x.real!.km,0),sube:act.filter(x=>x.fecha>=d&&x.fecha<h).reduce((a,x)=>a+(x.sube??0),0),hechas:R.length,previstas:P.length,porDep,rpe:e.length?e.reduce((a,x)=>a+x.real!.rpe,0)/e.length:null}})}
/** Foster: media diaria / desviación de 7 días. Alta = todos los días parecidos. null si faltan datos. */
export function monotonia(D:Dia[]):number|null{const V=D.filter(x=>!x.futuro).slice(-7).map(x=>x.tss);if(V.length<7||V.filter(Boolean).length<2)return null;const m=V.reduce((a,b)=>a+b,0)/7,s=Math.sqrt(V.reduce((a,b)=>a+(b-m)**2,0)/7);return s<.01?null:m/s}
/** Cambio de la condición en 7 días. */
export const rampa=(D:Dia[])=>{const P=D.filter(x=>!x.futuro);return P.length>7?P.at(-1)!.ctl-P.at(-8)!.ctl:null};
/** Lectura de la forma como rango de la condición; orienta, no decide. */
export const lecturaForma=(t:number):string=>t>25?'Muy descansado: la condición puede estar bajando':t>5?'Fresco':t>=-10?'Equilibrio':t>=-30?'Cargando':'Carga muy alta';
export function zonasDe(L:Actividad[],U:UmbralesE):Zonas[]{const M=new Map<Zonas['t'],number[]>();for(const a of L)if(a.hz)for(const z of zonas(a,a.hz,U)){const m=M.get(z.t)??[0,0,0,0,0,0];z.seg.forEach((s,i)=>m[i]!+=s);M.set(z.t,m)}return[...M].map(([t,seg])=>({t,seg}))}
/** Potencia normalizada o velocidad por latido. Sube cuando se hace lo mismo con menos pulso. Solo 20 min o más. */
export const eficiencia=(L:Actividad[],d:'bici'|'carrera')=>L.filter(a=>a.dep===d&&a.fc&&a.seg>=1200&&(d==='bici'?a.np:a.v)&&!(d==='carrera'&&a.km&&(a.sube??0)/a.km>20)).map(a=>({f:a.fecha,id:a.id,v:d==='bici'?a.np!/a.fc!:a.v!*60/a.fc!})).sort((x,y)=>x.f<y.f?-1:1);
export type Marca={t:string;v:number;act:Actividad};
export function mejores(L:Actividad[],d:'bici'|'carrera'):Marca[]{const o:Marca[]=[];for(const a of L)if(a.dep===d)for(const[t,v]of a.mejores){const i=o.findIndex(x=>x.t===t);if(i<0)o.push({t,v,act:a});else if(d==='bici'?v>o[i]!.v:v<o[i]!.v)o[i]={t,v,act:a}}const n=(t:string)=>parseFloat(t.replace(',','.'))*(/km|min/.test(t)?60:/h/.test(t)?3600:1)*(/ m$/.test(t)?.06:1);return o.sort((x,y)=>n(x.t)-n(y.t))}
export const bienestarDe=(B:Record<string,Bienestar>,a:string,desde:string)=>Object.keys(B).filter(k=>k.startsWith(a+'|')&&k.slice(a.length+1)>=desde).sort().map(k=>({f:k.slice(a.length+1),...B[k]!}));
/** Días de historia que hacen falta para que la condición se pueda leer. */
export const madura=(D:Dia[],hoy:string)=>!!D.length&&entre(D[0]!.f,hoy)>=42;

/** TSS de esta semana (hecho y por hacer) frente al promedio de las cuatro anteriores. null si alguna está vacía. */
export function cambioTss(L:Sesion[],U:UmbralesE,hoy:string):number|null{const l=lunes(hoy),W=semanasDe(L,[],U,hoy,5).map(x=>x.tss);if(W.slice(0,4).some(x=>!x))return null;const falta=L.filter(x=>!x.real&&x.min&&x.fecha>=hoy&&x.fecha<sumar(l,7)).reduce((a,x)=>a+tssPlan(x,firmes(U)),0);return(W[4]!+falta)/(W.slice(0,4).reduce((a,x)=>a+x,0)/4)-1}
