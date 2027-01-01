/* Estado local. Cada registro lleva deportista y fecha para poder enviarse luego al servidor sin chocar. */
import {useSyncExternalStore} from 'react';import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Real,Rol,Bienestar,Sesion} from '../dominio/tipos.ts';import {ATLETAS,SESIONES,CUENTAS,type Cuenta} from '../datos/demo.ts';import {leer,resumen,CLAVES,type Lectura} from '../dominio/senales.ts';import {hoy} from '../dominio/fechas.ts';
export type Mensaje={de:string;texto:string;cuando:string};export type Grupo={id:string;nombre:string;atletas:string[]};
export type Invitacion={id:string;correo:string;rol:Rol;vence:string};
export type Estado={version:1;cuenta:string|null;rol:Rol|null;club:{nombre:string;color:string;portada:string};grupos:Grupo[];real:Record<string,Real|null>;comidas:Record<string,boolean>;agua:Record<string,number>;bienestar:Record<string,Bienestar>;gustas:Record<string,boolean>;comentarios:Record<string,Mensaje[]>;mensajes:Record<string,Mensaje[]>;leidos:Record<string,number>;revisadas:Record<string,boolean>;solicitudes:{id:string;atleta:string;texto:string;estado:'pendiente'|'aprobada'|'rechazada'}[];invitaciones:Invitacion[];inactivas:Record<string,boolean>;reto:Record<string,boolean>};
export const inicial=():Estado=>({version:1,cuenta:null,rol:null,club:{nombre:'Club VRC',color:'#FF572E',portada:'pista'},grupos:[{id:'g1',nombre:'Juvenil',atletas:['a1','a4','a8']},{id:'g2',nombre:'Fondo',atletas:['a2','a5','a7']},{id:'g3',nombre:'Sala',atletas:['a3','a6']}],real:{},comidas:{},agua:{},bienestar:{},gustas:{},comentarios:{b1:[{de:'Nicolás Vera',texto:'Ahí estaré.',cuando:'hoy'}]},
 mensajes:{'a1-entrenador':[{de:'p1',texto:'Buen trabajo esta semana. Hoy cuida la técnica antes que el peso.',cuando:'ayer'}],'a4-entrenador':[{de:'a4',texto:'Me molestó la rodilla al bajar gradas. ¿Hago los saltos?',cuando:'ayer'}],'a5-nutricionista':[{de:'a5',texto:'¿Puedo cambiar el arroz del sábado por pasta antes del fondo?',cuando:'ayer'}]},leidos:{},revisadas:{},solicitudes:[{id:'s1',atleta:'a3',texto:'Cambiar la media mañana: no tolera bien el maní',estado:'pendiente'},{id:'s2',atleta:'a7',texto:'Más carbohidrato en el desayuno del fondo largo',estado:'pendiente'}],invitaciones:[],inactivas:{},reto:{}});
const LLAVE='vrc2-demo-v1';let S=inicial();const O=new Set<()=>void>();let aviso:(t:string)=>void=()=>{};export const alFallar=(f:(t:string)=>void)=>{aviso=f};
export const estado=()=>S;
export function cambiar(f:(s:Estado)=>Partial<Estado>){S={...S,...f(S)};O.forEach(x=>x());AsyncStorage.setItem(LLAVE,JSON.stringify(S)).catch(()=>aviso('No se pudo guardar en este equipo. Libera espacio e inténtalo de nuevo.'))}
export async function cargar(){try{const t=await AsyncStorage.getItem(LLAVE);if(t){const x=JSON.parse(t);if(x?.version===1)S={...inicial(),...x}}}catch{/* datos ilegibles: se empieza de cero sin borrar lo guardado hasta el próximo cambio */}O.forEach(x=>x())}
export const useEstado=()=>useSyncExternalStore(f=>{O.add(f);return()=>O.delete(f)},()=>S,()=>S);
/* ───── consultas ───── */
export const ATLETAS_=ATLETAS;
export const atleta=(id:string)=>ATLETAS.find(a=>a.id===id)!;
export const cuentaDe=(s:Estado):Cuenta|undefined=>CUENTAS.find(c=>c.id===s.cuenta);
export const sesionesDe=(s:Estado,a:string):Sesion[]=>SESIONES.filter(x=>x.atleta===a).map(x=>x.id in s.real?{...x,real:s.real[x.id]??undefined}:x);
export const comidaHecha=(s:Estado,a:string,f:string,i:number)=>{const v=s.comidas[`${a}|${f}|${i}`];if(v!==undefined)return v;return f<hoy()?(i*3+ +a.slice(1)+ +f.slice(-2))%7!==0:f===hoy()&&i<=+a.slice(1)%3};
export const aguaDe=(s:Estado,a:string)=>s.agua[`${a}|${hoy()}`]??atleta(a).aguaHoy;
export function cuerpo(s:Estado,a:string){const A=atleta(a),b=s.bienestar[`${a}|${hoy()}`];const L:Lectura[]=CLAVES.map(k=>{const H=A.historial[k],v=b&&(k==='energia'||k==='estres')?b[k]:H.at(-1)!;return leer(k,H.slice(0,-1),v)});const molestia=b?b.dolor:A.dolor.nivel,zona=b?b.zona:A.dolor.zona;return{L,molestia,zona,manual:!!b,...resumen(L,molestia)}}
export const visibles=(s:Estado)=>{const c=cuentaDe(s);return ATLETAS.filter(a=>!s.inactivas[a.id]&&(s.rol==='deportista'?a.id===c?.atleta:s.rol==='entrenador'?a.entrenador===c?.id:true))};
export const sinLeer=(s:Estado,hilo:string,yo:string)=>(s.mensajes[hilo]??[]).slice(s.leidos[`${hilo}|${yo}`]??0).filter(m=>m.de!==yo).length;
