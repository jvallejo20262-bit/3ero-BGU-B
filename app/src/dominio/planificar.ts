/* Reglas para armar y publicar semanas. Sin interfaz ni almacenamiento. */
import type {Bloque,Comida,Plantilla,Sesion} from './tipos.ts';import {diaSemana,entre,sumar} from './fechas.ts';import {relativo,revisarMetas} from './carga.ts';import type {Umbrales} from './tipos.ts';
export const minutos=(p:Plantilla)=>p.bloques.reduce((a,b)=>a+b.min,0);
/** Ordena por fase sin perder el orden dentro de cada una y calcula la duración. */
export const ordenar=<P extends Plantilla>(p:P):P=>{const bloques=[0,1,2].flatMap(f=>p.bloques.filter(b=>b.fase===f));return{...p,bloques,min:bloques.reduce((a,b)=>a+b.min,0)}};
/** Los valores son de cada persona: al pasar a otra quedan en % de su umbral, o en blanco si no se conoce. */
export const sinObjetivos=<P extends Plantilla>(p:P,U:Umbrales={}):P=>({...p,bloques:relativo(p,U,true).bloques.map(b=>({...b,objetivo:''}))});
export const bloqueVacio=(fase:number):Bloque=>({nombre:'',series:'',intensidad:'',descanso:'',nota:'',fase,min:10,zona:fase===1?3:1,objetivo:''});
export function revisarSesion(p:Plantilla):string|null{if(!p.nombre.trim())return'Escribe el nombre de la sesión.';if(!p.bloques.some(b=>b.fase===1))return'Falta al menos un ejercicio en el bloque principal.';const i=p.bloques.findIndex(b=>!b.nombre.trim());if(i>=0)return'Hay un ejercicio sin nombre.';if(p.bloques.some(b=>!(b.min>0)))return'Cada ejercicio necesita minutos.';const m=p.bloques.map(revisarMetas).find(Boolean);if(m)return m;if(minutos(p)>720)return'La sesión supera las 12 horas.';return null}
export const avisosSesion=(p:Plantilla)=>[...(!p.bloques.some(b=>b.fase===0)?['No tiene calentamiento.']:[]),...(!p.bloques.some(b=>b.fase===2)?['No tiene vuelta a la calma.']:[])];
/** Qué cambia al publicar. Lo ya hecho y los días pasados no se tocan. null = quitar. */
export function cambiosSemana(actual:Sesion[],plan:Sesion[],hoy:string):Record<string,Sesion|null>{const o:Record<string,Sesion|null>={},fijas=new Set(actual.filter(s=>s.real||s.fecha<hoy).map(s=>s.id));for(const s of actual)if(!fijas.has(s.id)&&!plan.some(p=>p.id===s.id&&p.fecha>=hoy))o[s.id]=null;for(const p of plan)if(p.fecha>=hoy&&!fijas.has(p.id)){const{real:_,...r}=p;o[p.id]=r}return o}
/** Lleva las sesiones a otra semana conservando el día. */
export const trasladar=(plan:Sesion[],atleta:string,lunes:string,id:()=>string,mismo:boolean,U:Umbrales={}):Sesion[]=>plan.map(({real:_,...s})=>({...(mismo?s:sinObjetivos(s,U)),id:id(),atleta,fecha:sumar(lunes,diaSemana(s.fecha))}));
export const semanasEntre=(a:string,b:string)=>Math.round(entre(a,b)/7);
/* ───── nutrición ───── */
export const SIN:Comida={nombre:'',ingredientes:[],kcal:0,p:0,c:0,g:0,foto:null};
export const energia=(m:{p:number;c:number;g:number})=>Math.round(m.p*4+m.c*4+m.g*9);
/** Multiplica gramos, mililitros y unidades de cada ingrediente, y sus valores. */
export function escalar(m:Comida,f:number):Comida{const n=(x:number)=>Math.round(x*f);return{...m,ingredientes:m.ingredientes.map(t=>t.replace(/(\d+(?:[.,]\d+)?)(\s*(?:g|ml|u)\b)/g,(_,a:string,u:string)=>{const v=+a.replace(',','.')*f;return String(/u/.test(u)?Math.max(.5,Math.round(v*2)/2):Math.max(5,Math.round(v/5)*5)).replace('.',',')+u})),p:n(m.p),c:n(m.c),g:n(m.g),kcal:n(m.kcal)}}
export const sumaDia=(M:Comida[])=>M.reduce((a,m)=>({kcal:a.kcal+m.kcal,p:a.p+m.p,c:a.c+m.c,g:a.g+m.g}),{kcal:0,p:0,c:0,g:0});
/* [contiene, salvo que diga] */
export const ALERGIAS:Record<string,[RegExp,RegExp?]>={Lactosa:[/leche|yogur|queso|mantequilla|crema/i,/sin lactosa|de (?:almendra|man[ií]|soya|coco|avena)/i],Gluten:[/(?:^|[^a-zá-ú])pan(?:$|[^a-zá-ú])|pasta|avena|trigo|fideo|galleta|granola/i,/sin gluten/i],'Maní':[/man[ií]/i],'Frutos secos':[/almendra|nuez|nueces|avellana|granola/i],Huevo:[/huevo/i],Pescado:[/pescado|at[uú]n|trucha|salm[oó]n/i],Mariscos:[/camar[oó]n|marisco|concha|calamar/i],Soya:[/soya|tofu/i]};
/** Revisa ingrediente por ingrediente, o el nombre si no hay lista. Es una ayuda: no reemplaza leer la etiqueta. */
export const alergenosDe=(al:string[],m:Comida)=>al.filter(x=>{const[si,no]=ALERGIAS[x]??[new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')];return[...(m.ingredientes.length?m.ingredientes:[m.nombre]),...(m.nota??'').split(/[\n.;,]/)].some(t=>si.test(t)&&!no?.test(t))});
