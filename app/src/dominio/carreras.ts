/* Preparación de una competencia. Las fases son la división clásica por semanas; el entrenador manda. */
import {entre} from './fechas.ts';
export type FaseP={t:string;d:string;/** semanas que faltan al empezar la fase */desde:number};
export const FASESP:FaseP[]=[{t:'Base',d:'Volumen suave y fuerza general',desde:16},{t:'Construcción',d:'Más intensidad y volumen estable',desde:10},{t:'Específica',d:'Ritmos y terreno de la competencia',desde:6},{t:'Puesta a punto',d:'Baja el volumen y mantiene el ritmo',desde:2}];
/** Índice de la fase de hoy; -1 si aún es pronto o ya pasó. */
export const faseDe=(hoy:string,f:string)=>{const d=entre(hoy,f);if(d<0)return-1;let i=-1;FASESP.forEach((x,k)=>{if(d<=x.desde*7)i=k});return i};
/* Riegel (1981): t2 = t1 × (d2/d1)^1,06. Sirve entre 1,5 km y maratón, con una marca reciente y de esfuerzo parecido. */
export type Estimada={seg:number;min:number;max:number;de:string;lejos:boolean};
export const KMS:Record<string,number>={'1 km':1,'5 km':5,'10 km':10,'21,1 km':21.0975,'42,2 km':42.195};
/** Usa la marca de distancia más parecida. Rango: exponentes 1,04 y 1,10. `lejos`: más del triple de distancia, poco fiable. */
export function estimar(M:{t:string;v:number}[],km:number):Estimada|null{if(km<1.5||km>43)return null;const C=M.filter(m=>KMS[m.t]&&KMS[m.t]!>=1&&m.v>0).sort((a,b)=>Math.abs(Math.log(KMS[a.t]!/km))-Math.abs(Math.log(KMS[b.t]!/km)))[0];if(!C)return null;const r=km/KMS[C.t]!,f=(e:number)=>C.v*r**e,x=[f(1.04),f(1.1)].sort((a,b)=>a-b);return{seg:f(1.06),min:x[0]!,max:x[1]!,de:C.t,lejos:r>3||r<1/3}}
export const EQUIPO:Record<string,string[]>={running:['Zapatillas','Dorsal','Reloj cargado','Medias','Gel o comida probada','Ropa para después'],natacion:['Traje','Gafas','Gafas de repuesto','Gorro','Toalla','Ropa para después'],ciclismo:['Casco','Bicicleta revisada','Zapatillas de ciclismo','Cámara y bomba','Caramañolas','Luces'],triatlon:['Traje de triatlón','Gafas y gorro','Casco','Bicicleta revisada','Zapatillas de ciclismo','Zapatillas de correr','Portadorsal','Caramañolas y geles','Toalla para la transición'],otro:['Documento','Dorsal','Ropa de competencia','Hidratación']};
/** «45:10», «1:32:05» → segundos; 0 si no se entiende */
export const aSegundos=(t:string)=>{const p=t.trim().split(':').map(Number);if(p.length<2||p.length>3||p.some(x=>!Number.isInteger(x)||x<0)||p.slice(1).some(x=>x>59))return 0;return p.reduce((a,x)=>a*60+x,0)};
