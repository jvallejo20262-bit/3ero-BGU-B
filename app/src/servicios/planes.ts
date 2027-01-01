/* Publicar planes. Comprueba el permiso igual que lo hará la base de datos. Por ahora guarda en este equipo. */
import {atleta,cambiar,comidasDe,comidaHecha,estado,sesionesDe,type Metas} from '../estado/almacen.ts';import {cambiosSemana,trasladar} from '../dominio/planificar.ts';import {hoy,sumar} from '../dominio/fechas.ts';import type {Comida,Plantilla,Sesion} from '../dominio/tipos.ts';
export const nuevoId=(a:string)=>`${a}-p${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;const en=(l:string)=>(f:string)=>f>=l&&f<=sumar(l,6);
const exige=(a:string,rol:'entrenador'|'nutricionista')=>{const s=estado(),x=atleta(a);if(s.rol!==rol||!x||s.inactivas[a]||(rol==='entrenador'&&x.entrenador!==s.cuenta))throw new Error('No tienes permiso para cambiar este plan.')};
export const semanaDe=(a:string,l:string)=>sesionesDe(estado(),a).filter(x=>en(l)(x.fecha));
export const borrador=(a:string,l:string,plan:Sesion[]|null)=>{exige(a,'entrenador');cambiar(s=>{const b={...s.borradores};if(plan)b[`${a}|${l}`]=plan;else delete b[`${a}|${l}`];return{borradores:b}})};
export function publicar(a:string,l:string,plan:Sesion[]){exige(a,'entrenador');const c=cambiosSemana(semanaDe(a,l),plan,hoy());cambiar(s=>{const b={...s.borradores};delete b[`${a}|${l}`];return{sesiones:{...s.sesiones,...c},borradores:b,novedades:{...s.novedades,[`${a}|entreno`]:hoy()}}})}
export function copiarSemana(plan:Sesion[],de:string,destinos:{a:string;l:string}[]){destinos.forEach(d=>exige(d.a,'entrenador'));for(const d of destinos)publicar(d.a,d.l,trasladar(plan,d.a,d.l,()=>nuevoId(d.a),d.a===de))}
export const guardarPlantilla=(p:Plantilla)=>{const s=estado();if(s.rol!=='entrenador')throw new Error('No tienes permiso.');const{nombre,tipo,deporte,min,km,rpe,bloques}=p;cambiar(s=>({plantillas:[{autor:s.cuenta!,p:{nombre:nombre.trim(),tipo,deporte,min,km,rpe,bloques}},...s.plantillas.filter(x=>!(x.autor===s.cuenta&&x.p.nombre===nombre.trim()&&x.p.deporte===deporte))]}))};
/* ───── nutrición ───── */
export const menuSemana=(a:string,l:string)=>Array.from({length:7},(_,i)=>comidasDe(estado(),a,sumar(l,i)));
export const borradorMenu=(a:string,l:string,M:Comida[][]|null)=>{exige(a,'nutricionista');cambiar(s=>{const b={...s.borradoresMenu};if(M)b[`${a}|${l}`]=M;else delete b[`${a}|${l}`];return{borradoresMenu:b}})};
/** No cambia días pasados ni lo que la persona ya registró hoy. */
export function publicarMenu(a:string,l:string,M:Comida[][]){exige(a,'nutricionista');const s0=estado(),o:Record<string,Comida[]>={};M.forEach((D,i)=>{const f=sumar(l,i);if(f<hoy())return;const v=comidasDe(s0,a,f);o[`${a}|${f}`]=D.map((m,k)=>v[k]?.nombre&&comidaHecha(s0,a,f,k)?v[k]!:m)});cambiar(s=>{const b={...s.borradoresMenu};delete b[`${a}|${l}`];return{menus:{...s.menus,...o},borradoresMenu:b,novedades:{...s.novedades,[`${a}|nutricion`]:hoy()}}})}
export const guardarMetas=(a:string,m:Metas)=>{exige(a,'nutricionista');cambiar(s=>({metas:{...s.metas,[a]:m}}))};
export const guardarReceta=(m:Comida)=>{if(estado().rol!=='nutricionista')throw new Error('No tienes permiso.');cambiar(s=>({recetas:[{autor:s.cuenta!,m},...s.recetas.filter(x=>!(x.autor===s.cuenta&&x.m.nombre===m.nombre))]}))};
