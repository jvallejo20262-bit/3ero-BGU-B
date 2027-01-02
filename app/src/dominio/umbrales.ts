/* Umbrales para calcular la carga aunque nadie los haya puesto. Mandan los que fija el entrenador; lo que falte se estima con los archivos de la persona y se dice que es estimado. */
import type {Umbrales} from './tipos.ts';import type {Actividad} from './actividad.ts';import {corta,sumar} from './fechas.ts';
export type Origen='reloj'|'archivos';export type UmbralesE=Umbrales&{/** los que no puso nadie a mano */de?:Partial<Record<keyof Umbrales,Origen>>;/** de qué dato sale cada uno */por?:Partial<Record<keyof Umbrales,string>>;/** pulso más alto visto un minuto o más */max?:number};
const DIAS=90,MED=(L:number[])=>{const o=[...L].sort((a,b)=>a-b);return o[Math.floor(o.length/2)]!};
/** Nivel de pulso sostenido al menos `seg` segundos en una actividad. */
const sostenido=(H:Record<string,number>,seg:number)=>{let t=0;for(const k of Object.keys(H).map(Number).sort((a,b)=>b-a)){t+=H[k]!;if(t>=seg)return k}return 0};
export function estimar(L:Actividad[]):UmbralesE{const o:UmbralesE={de:{},por:{}},ult=L.reduce((m,x)=>x.fecha>m?x.fecha:m,''),R=L.filter(x=>x.fecha>sumar(ult||'2000-01-01',-DIAS)),pon=(k:keyof Umbrales,v:number,d:Origen,min:number,max:number,por:string)=>{if(v>=min&&v<=max){o[k]=Math.round(v);o.de![k]=d;o.por![k]=por}},hms=(s:number)=>`${s>=3600?Math.floor(s/3600)+':':''}${String(Math.floor(s%3600/60)).padStart(s>=3600?2:1,'0')}:${String(Math.round(s)%60).padStart(2,'0')}`;
 /* el reloj calcula su TSS con su propio FTP: horas × (NP/FTP)² × 100. De ahí se despeja. Un aparato mal configurado se descarta: el FTP no puede ser menor que lo que ya sostuvo. */
 const B=R.filter(x=>x.dep==='bici'),mj=(t:string)=>Math.max(0,...B.flatMap(x=>x.mejores.filter(m=>m[0]===t).map(m=>m[1]))),m20=mj('20 min'),piso=Math.max(mj('1 h'),m20*.93),f=B.filter(x=>x.tss&&x.tss>=10&&x.np&&x.seg>=1200).sort((x,y)=>x.inicio<y.inicio?1:-1).map(x=>x.np!*Math.sqrt(x.seg/36/x.tss!)).filter(x=>x>=piso).slice(0,5);
 if(f.length)pon('ftp',MED(f),'reloj',50,600,'El FTP que usa el reloj, acorde con sus vatios');if(!o.ftp&&m20)pon('ftp',m20*.95,'archivos',50,600,`Mejor 20 min: ${m20} W`);
 /* Riegel: velocidad que mantendría una hora según su mejor 5, 10 o 21 km */
 const KM:Record<string,number>={'5 km':5000,'10 km':10000,'21,1 km':21097},C=R.filter(x=>x.dep==='carrera'&&x.deporte!=='trail').flatMap(x=>x.mejores.filter(m=>KM[m[0]]).map(m=>({v:KM[m[0]]!/m[1]*(m[1]/3600)**.06,t:`Mejor ${m[0]}: ${hms(m[1])}, ${corta(x.fecha)}`}))).sort((a,b)=>b.v-a.v)[0];if(C)pon('carrera',1000/C.v,'archivos',140,720,C.t);
 /* pulso más alto que sostuvo 20 minutos, entre el 88 y el 95 % de su máximo visto (un minuto, para descartar picos del sensor) */
 const P=R.filter(x=>x.hz?.hfc),mx=Math.max(0,...P.map(x=>sostenido(x.hz!.hfc!,60)));if(mx)o.max=mx;if(mx)pon('pulso',Math.min(mx*.95,Math.max(mx*.88,...P.map(x=>sostenido(x.hz!.hfc!,1200)))),'archivos',90,220,'Pulso alto sostenido 20 min');
 /* la sesión de nado más rápida de 15 minutos o más se toma como el 95 % del ritmo crítico, porque incluye descansos */
 const n=R.filter(x=>x.dep==='nado'&&x.seg>=900&&x.km>=.4&&x.v).sort((a,b)=>b.v!-a.v!)[0];if(n)pon('css',95/n.v!,'archivos',50,300,`Nado más rápido: ${Math.round(n.km*1000)} m, ${corta(n.fecha)}`);return o}
/** Los puestos a mano, completados con los estimados. */
export function completar(U:Umbrales|undefined,E:UmbralesE):UmbralesE{const de={...E.de};for(const k in U)if(U[k as keyof Umbrales])delete de[k as keyof Umbrales];return{...E,...Object.fromEntries(Object.entries(U??{}).filter(([,v])=>v)),de}}
/** Solo los puestos a mano: el plan no se receta con estimaciones. */
export const firmes=(U:UmbralesE):Umbrales=>{const{de,por:_p,max:_m,...x}=U;if(de)for(const k in de)delete x[k as keyof Umbrales];return x};
