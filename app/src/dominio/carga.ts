/* Planificar por vatios, ritmo, pulso o cadencia, y estimar la carga (TSS, rTSS, sTSS, hrTSS) desde los umbrales de la persona.
   100 = una hora al umbral. Es una previsión del plan, no una medición ni un diagnóstico. */
import type {Bloque,Meta,Plantilla,TipoMeta,Umbrales} from './tipos.ts';import {num,repeticiones,segundos} from './sesiones.ts';
export type Dep='bici'|'carrera'|'nado'|null;
export const DEP:Record<string,Dep>={ciclismo:'bici',running:'carrera',trail:'carrera',atletismo:'carrera',natacion:'nado'};
export const depDe=(p:Pick<Plantilla,'deporte'>,b:Bloque):Dep=>p.deporte!=='triatlon'?DEP[p.deporte]??null:b.dep??(/bici|pedal|rodillo/i.test(b.nombre)?'bici':/nado|brazada|agua|piscina/i.test(b.nombre)?'nado':/carrera|trote|corr/i.test(b.nombre)?'carrera':null);
export const METAS:Record<'bici'|'carrera'|'nado',TipoMeta[]>={bici:['vatios','pulso','cadencia'],carrera:['ritmo','pulso','cadencia'],nado:['ritmo','pulso','cadencia']};
export const NOMBRE:Record<TipoMeta,string>={vatios:'Vatios',ritmo:'Ritmo',pulso:'Pulso',cadencia:'Cadencia'};
export const UMBRAL:Record<keyof Umbrales,string>={ftp:'FTP',pulso:'pulso umbral',carrera:'ritmo umbral',css:'ritmo crítico (CSS)'};
export const unidad=(t:TipoMeta,d:Dep)=>t==='vatios'?'W':t==='pulso'?'ppm':t==='ritmo'?d==='nado'?'por 100 m':'por km':d==='bici'?'rpm':d==='nado'?'brazadas/min':'pasos/min';
export const claveUmbral=(t:TipoMeta,d:Dep):keyof Umbrales|null=>t==='vatios'?'ftp':t==='pulso'?'pulso':t==='ritmo'?d==='nado'?'css':'carrera':null;
export const reloj=(s:number)=>`${Math.floor(Math.round(s)/60)}:${String(Math.round(s)%60).padStart(2,'0')}`;
/** "430" o "4:30" → 270 s */
export const leerRitmo=(t:string)=>{const n=t.replace(/\D/g,'');if(n.length<3)return 0;const s=+n.slice(-2);return s>59?0:+n.slice(0,-2)*60+s};
export const escribirRitmo=(t:string)=>{const n=t.replace(/\D/g,'').replace(/^0+/,'').slice(0,4);return n.length<3?n:`${n.slice(0,-2)}:${n.slice(-2)}`};
/** valor real de un número de la meta; un % de ritmo es de velocidad: más % es más rápido */
const real=(x:number,m:Meta,u:number)=>!m.pct?x:m.t==='ritmo'?u/(x/100):u*x/100;
export const completa=(m:Meta)=>m.de>0;
const extremos=(m:Meta)=>m.a&&m.a!==m.de?[m.de,m.a]:[m.de];
export function textoMeta(m:Meta,d:Dep,U:Umbrales={}):string{const k=claveUmbral(m.t,d),u=k?U[k]:undefined,f=(x:number)=>m.t==='ritmo'?reloj(x):num(x),une=(L:number[],rit:boolean)=>[...L].sort((x,y)=>rit?y-x:x-y).map(x=>rit?f(x):num(x)).join(' a '),un=unidad(m.t,d);
 if(!m.pct)return`${une(extremos(m),m.t==='ritmo')} ${un}`;const p=`${une(extremos(m),false)} % del ${UMBRAL[k!]}`;return u?`${une(extremos(m).map(x=>m.t==='ritmo'?real(x,m,u):Math.round(real(x,m,u))),m.t==='ritmo')} ${un} (${p})`:p}
export const metasDe=(p:Pick<Plantilla,'deporte'>,b:Bloque)=>{const d=depDe(p,b);return d?(b.metas??[]).filter(m=>completa(m)&&METAS[d].includes(m.t)):[]};
export const textoMetas=(p:Pick<Plantilla,'deporte'>,b:Bloque,U?:Umbrales)=>metasDe(p,b).map(m=>textoMeta(m,depDe(p,b),U)).join(' · ');
/* intensidad relativa al umbral cuando solo hay zona */
const IFZ:Record<'bici'|'carrera'|'nado',number[]>={bici:[0,.5,.66,.83,.98,1.13,1.35],carrera:[0,.7,.82,.91,.98,1.06,1.15],nado:[0,.75,.85,.92,.98,1.05,1.12]};
/* puntos de referencia pulso/umbral → intensidad */
const PUL:[number,number][]=[[.6,.35],[.7,.5],[.85,.7],[.9,.8],[.95,.9],[1,1],[1.06,1.12]];
export const interp=(x:number)=>{if(x<=PUL[0]![0])return PUL[0]![1];for(let i=1;i<PUL.length;i++){const[a,b]=PUL[i-1]!,[c,d]=PUL[i]!;if(x<=c)return b+(x-a)/(c-a)*(d-b)}return PUL.at(-1)![1]};
export const CORTE:Record<'bici'|'carrera'|'nado',number[]>={bici:[.555,.755,.905,1.055,1.205],carrera:[.775,.877,.943,1.005,1.1],nado:[.8,.885,.95,1.005,1.1]};
/** Intensidad de un bloque y de dónde sale. */
export function intensidad(p:Pick<Plantilla,'deporte'>,b:Bloque,U:Umbrales):{f:number|null;por:TipoMeta|'zona'|null;falta:(keyof Umbrales)[]}{const d=depDe(p,b),falta:(keyof Umbrales)[]=[];if(!d)return{f:null,por:null,falta};const M=metasDe(p,b);
 for(const t of['vatios','ritmo','pulso'] as TipoMeta[]){const m=M.find(x=>x.t===t);if(!m)continue;const k=claveUmbral(t,d)!,u=U[k],E=extremos(m),r=(x:number)=>m.pct?x/100:t==='ritmo'?u!/x:x/u!;if(!m.pct&&!u){falta.push(k);continue}const x=E.map(r).reduce((a,c)=>a+c,0)/E.length;return{f:t==='pulso'?interp(x):x,por:t,falta}}
 return{f:IFZ[d][b.zona]||null,por:b.zona?'zona':null,falta}}
export function zonaDe(p:Pick<Plantilla,'deporte'>,b:Bloque,U:Umbrales):number|null{const d=depDe(p,b),x=intensidad(p,b,U);if(!d||x.f==null||x.por==='zona')return null;const i=CORTE[d].findIndex(c=>x.f!<c);return i<0?6:i+1};
/* TSS por hora según el esfuerzo percibido, para fuerza y tramos sin zona ni objetivo */
export const RPEH=[20,20,30,40,50,60,70,80,100,120,140];
export type Carga={tss:number;nombre:string;partes:Partial<Record<'bici'|'carrera'|'nado'|'otro',number>>;falta:(keyof Umbrales)[]};
/** TSS que resulta de los bloques. En bicicleta pesa más lo intenso (potencia normalizada); en natación la intensidad va al cubo. */
export function calcular(p:Plantilla,U:Umbrales={}):Carga{const t={bici:0,carrera:0,nado:0,otro:0},bici={h:0,p4:0},falta=new Set<keyof Umbrales>();let pulso=0,otra=0;
 for(const b of p.bloques){const d=depDe(p,b),I=intensidad(p,b,U),n=repeticiones(b.series),r=segundos(b.descanso)/60,rec=n>1&&r?Math.min(r*n,b.min*.6):0,h=(b.min-rec)/60,hr=rec/60;I.falta.forEach(x=>falta.add(x));
  if(!d||I.f==null){t.otro+=b.min/60*(b.fase===1?RPEH[Math.max(0,Math.min(10,p.rpe))]!:20);continue}if(b.fase===1)I.por==='pulso'?pulso++:otra++;
  if(d==='bici'){bici.h+=h+hr;bici.p4+=h*I.f**4+hr*.5**4}else if(d==='nado')t.nado+=h*I.f**3*100;else t.carrera+=(h*I.f**2+hr*.5**2)*100}
 if(bici.h)t.bici=bici.h*Math.sqrt(bici.p4/bici.h)*100;const partes=Object.fromEntries(Object.entries(t).filter(([,v])=>v>=.5).map(([k,v])=>[k,Math.round(v)]));
 return{tss:Math.round(t.bici+t.carrera+t.nado+t.otro),nombre:pulso&&!otra?'hrTSS':nombreTss(p.deporte),partes,falta:[...falta]}}
export const nombreTss=(k:string)=>({bici:'TSS',carrera:'rTSS',nado:'sTSS'} as Record<string,string>)[DEP[k]??'']??'TSS';
/** La carga del plan: la que fijó el entrenador o, si no, la calculada. */
export const tssPlan=(p:Plantilla,U?:Umbrales)=>p.tss??calcular(p,U).tss;
/** Cambia los minutos de los tramos continuos principales («40 min») para acercarse a una carga. null: no hay tramos así. */
export function ajustar<P extends Plantilla>(p:P,meta:number,U:Umbrales):P|null{const es=(b:Bloque)=>b.fase===1&&/^(\d+\s*min)?$/.test(b.series.trim())&&!!depDe(p,b);if(!p.bloques.some(es)||!(meta>0))return null;const con=(f:number):P=>{const bloques=p.bloques.map(b=>{if(!es(b))return b;const min=Math.max(5,Math.min(360,Math.round(b.min*f)));return{...b,min,series:b.series.trim()?`${min} min`:b.series}});return{...p,bloques,min:bloques.reduce((a,b)=>a+b.min,0),tss:undefined}};
 let a=.05,z=30;for(let i=0;i<40;i++){const m=(a+z)/2;if(calcular(con(m),U).tss<meta)a=m;else z=m}return con(z)}
/** Pasa los valores absolutos a % del umbral para que sirvan a otra persona. Sin umbral: se quitan o se dejan. */
export const relativo=<P extends Plantilla>(p:P,U:Umbrales,quitar:boolean):P=>({...p,bloques:p.bloques.map(b=>{if(!b.metas)return b;const d=depDe(p,b);return{...b,metas:b.metas.flatMap(m=>{const k=claveUmbral(m.t,d),u=k&&U[k];if(m.pct||!k)return[m];if(!u)return quitar?[]:[m];const f=(x:number)=>x?Math.round((m.t==='ritmo'?u/x:x/u)*100):0;return[{...m,de:f(m.de),a:f(m.a),pct:true}]})}})});
export const revisarMetas=(b:Bloque):string|null=>{for(const m of b.metas??[]){if(!completa(m))return`Completa ${NOMBRE[m.t].toLowerCase()} en «${b.nombre||'ejercicio'}» o quítalo.`;const[lo,hi]=m.pct?[30,250]:m.t==='vatios'?[20,2000]:m.t==='pulso'?[40,230]:m.t==='ritmo'?[40,1200]:[10,260];if([m.de,m.a||m.de].some(x=>x<lo!||x>hi!))return`Revisa ${NOMBRE[m.t].toLowerCase()} en «${b.nombre||'ejercicio'}»: el valor no parece correcto.`}return null};
/** Minutos que dicen las series: «40 min», «4 × 8 min», «45 s» o, con ritmo, «10 × 100 m». Incluye los descansos. null: no se puede saber. */
export function minutosDe(p:Pick<Plantilla,'deporte'>,b:Bloque,U:Umbrales):number|null{if(/lado/i.test(b.series))return null;const t=b.series.replace(/(\d)\s(?=\d{3})/g,'$1').trim(),x=/^(?:(\d+)\s*[×x]\s*)?(\d+(?:[.,]\d+)?)\s*(min|s|km|m|h)$/i.exec(t);if(!x)return null;const n=Math.min(100,+(x[1]??1)),v=+x[2]!.replace(',','.'),un=x[3]!.toLowerCase();let s=un==='h'?v*3600:un==='min'?v*60:un==='s'?v:0;
 if(!s){const d=depDe(p,b),m=metasDe(p,b).find(y=>y.t==='ritmo'),k=d&&claveUmbral('ritmo',d),u=k?U[k]:undefined;if(!m||(m.pct&&!u))return null;const E=extremos(m).map(y=>real(y,m,u??0)),r=E.reduce((a,c)=>a+c,0)/E.length;s=v*(un==='km'?1000:1)/(d==='nado'?100:1000)*r}
 const tot=(s*n+(n>1?segundos(b.descanso)*n:0))/60;return tot>0&&tot<=360?Math.max(1,Math.round(tot)):null}
