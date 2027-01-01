/* Estado local. Cada registro lleva deportista y fecha para poder enviarse luego al servidor sin chocar. */
import {useSyncExternalStore} from 'react';import AsyncStorage from '@react-native-async-storage/async-storage';
import type {Real,Rol,Bienestar,Sesion,Atleta,Plantilla,Comida} from '../dominio/tipos.ts';import {type Cuenta} from '../datos/base.ts';import {leer,resumen,CLAVES,type Lectura} from '../dominio/senales.ts';import {hoy} from '../dominio/fechas.ts';
export type Mensaje={de:string;texto:string;cuando:string};export type Grupo={id:string;nombre:string;atletas:string[]};
export type Perfil=Cuenta&{creadoPor:string;estado:'invitado'|'activo';codigo?:string;vence?:string;clave?:{sal:string;huella:string};pausado?:boolean};
export type Publicacion={id:string;autor:string;rol:string;fecha:string;foto:string;tipo:string;texto:string};
export type Metas={agua:number;p:number;c:number;g:number;alergias:string[];nota:string};
export type Ficha={nombre?:string;area?:string;sobre?:string};
export type Estado={version:1;cuenta:string|null;rol:Rol|null;club:{nombre:string;color:string;portada:string};grupos:Grupo[];real:Record<string,Real|null>;comidas:Record<string,boolean>;agua:Record<string,number>;bienestar:Record<string,Bienestar>;gustas:Record<string,boolean>;comentarios:Record<string,Mensaje[]>;mensajes:Record<string,Mensaje[]>;leidos:Record<string,number>;revisadas:Record<string,boolean>;solicitudes:{id:string;atleta:string;texto:string;estado:'pendiente'|'aprobada'|'rechazada'}[];perfiles:Perfil[];nuevos:Atleta[];asignado:Record<string,string>;fichas:Record<string,Ficha>;/** cambios publicados sobre el plan; null = quitada */sesiones:Record<string,Sesion|null>;borradores:Record<string,Sesion[]>;plantillas:{autor:string;p:Plantilla}[];/** atleta|fecha */menus:Record<string,Comida[]>;borradoresMenu:Record<string,Comida[][]>;metas:Record<string,Metas>;recetas:{autor:string;m:Comida}[];novedades:Record<string,string>;eventos:Record<string,{nombre:string;fecha:string}>;publicaciones:Publicacion[];inactivas:Record<string,boolean>;reto:Record<string,boolean>};
export const inicial=():Estado=>({version:1,cuenta:null,rol:null,club:{nombre:'VRC Training',color:'#FF572E',portada:'pista'},grupos:[],real:{},comidas:{},agua:{},bienestar:{},gustas:{},comentarios:{},mensajes:{},leidos:{},revisadas:{},solicitudes:[],perfiles:[],nuevos:[],asignado:{},fichas:{},sesiones:{},borradores:{},plantillas:[],menus:{},borradoresMenu:{},metas:{},recetas:[],novedades:{},eventos:{},publicaciones:[],inactivas:{},reto:{}});
const LLAVE=process.env.EXPO_PUBLIC_SUPABASE_URL?'vrc2-servidor-v1':'vrc2-equipo-v1';let S=inicial();const O=new Set<()=>void>();let aviso:(t:string)=>void=()=>{};export const alFallar=(f:(t:string)=>void)=>{aviso=f};
export const estado=()=>S;
export function cambiar(f:(s:Estado)=>Partial<Estado>){S={...S,...f(S)};O.forEach(x=>x());AsyncStorage.setItem(LLAVE,JSON.stringify(S)).catch(()=>aviso('No se pudo guardar en este equipo. Libera espacio e inténtalo de nuevo.'))}
export async function cargar(){try{const t=await AsyncStorage.getItem(LLAVE);if(t){const x=JSON.parse(t);if(x?.version===1)S={...inicial(),...x}}}catch{/* datos ilegibles: se empieza de cero sin borrar lo guardado hasta el próximo cambio */}O.forEach(x=>x())}
export const useEstado=()=>useSyncExternalStore(f=>{O.add(f);return()=>O.delete(f)},()=>S,()=>S);
/* ───── consultas ───── */
/** Deportista recién creado: sin historial, plan ni metas. Nada se inventa. */
export const atletaVacio=(x:{id:string;nombre:string;deporte:string;prueba:string;edad:number;representante:string;entrenador:string;alergias:string[]}):Atleta=>({...x,meta:'',evento:'',agua:0,aguaHoy:0,dolor:{zona:'Ninguna',nivel:null},historial:{sueno:[],pulso:[],vfc:[],energia:[],estres:[]},objetivo:{nombre:'',desde:0,hoy:0,hasta:0,unidad:'',tipo:''},macros:{p:0,c:0,g:0},plan:Array(7).fill(null),comidas:Array.from({length:7},()=>[]),semilla:0,nuevo:true});
export const atletas=(s:Estado):Atleta[]=>s.nuevos.map(a=>{const e=s.asignado[a.id],p=s.perfiles.find(x=>x.atleta===a.id),n=p&&s.fichas[p.id]?.nombre;const m=s.metas[a.id];return e||n||m?{...a,entrenador:e??a.entrenador,nombre:n??a.nombre,...(m?{agua:m.agua,alergias:m.alergias,macros:{p:m.p,c:m.c,g:m.g}}:{})}:a});
export const atleta=(id:string)=>atletas(S).find(a=>a.id===id)!;
export const cuentas=(s:Estado):Cuenta[]=>s.perfiles.filter(p=>p.estado==='activo').map(c=>{const f=s.fichas[c.id];return f?{...c,nombre:f.nombre??c.nombre,area:f.area??c.area}:c});
export const cuentaDe=(s:Estado):Cuenta|undefined=>cuentas(s).find(c=>c.id===s.cuenta);
/** Personal del club, con y sin cuenta activa. */
export type Personal=Pick<Cuenta,'id'|'nombre'|'roles'|'area'>&{correo?:string;estado:'activo'|'invitado';vence?:string};
export const profes=(s:Estado):Personal[]=>[...cuentas(s).filter(c=>!c.roles.includes('deportista')).map(c=>({...c,estado:'activo' as const})),...s.perfiles.filter(p=>p.estado==='invitado'&&!p.roles.includes('deportista'))];
export const nombreProfe=(s:Estado,id:string)=>profes(s).find(p=>p.id===id)?.nombre??'Sin asignar';
export const nutriDe=(s:Estado)=>profes(s).find(p=>p.roles.includes('nutricionista')&&p.estado==='activo')?.id??'';
export const sesionesDe=(s:Estado,a:string):Sesion[]=>Object.values(s.sesiones).filter((x):x is Sesion=>!!x&&x.atleta===a).map(x=>x.id in s.real?{...x,real:s.real[x.id]??undefined}:x).sort((x,y)=>x.fecha<y.fecha?-1:x.fecha>y.fecha?1:0);
export const sesionPorId=(s:Estado,id:string):Sesion|undefined=>{const x=s.sesiones[id];return x?(id in s.real?{...x,real:s.real[id]??undefined}:x):undefined};
/** Comidas publicadas para un día. Un hueco tiene nombre vacío. */
export const comidasDe=(s:Estado,a:string,f:string):Comida[]=>{const M=s.menus[`${a}|${f}`]??[];return M.some(m=>m.nombre)?M:[]};
export const comidaHecha=(s:Estado,a:string,f:string,i:number)=>!!s.comidas[`${a}|${f}|${i}`];
export const aguaDe=(s:Estado,a:string)=>s.agua[`${a}|${hoy()}`]??atleta(a).aguaHoy;
export function cuerpo(s:Estado,a:string){const A=atleta(a),b=s.bienestar[`${a}|${hoy()}`];const L:Lectura[]=CLAVES.map(k=>{const H=A.historial[k],pr=k==='energia'||k==='estres',dias=pr&&A.nuevo?Object.keys(s.bienestar).filter(x=>x.startsWith(a+'|')&&x<`${a}|${hoy()}`).sort().slice(-28).map(x=>s.bienestar[x]![k as 'energia']):[],v=b&&pr?b[k as 'energia']:H.at(-1)??null;return leer(k,[...H.slice(0,-1),...dias],v)});const molestia=b?b.dolor:A.dolor.nivel,zona=b?b.zona:A.dolor.zona;return{L,molestia:molestia??0,zona,manual:!!b,...resumen(L,molestia)}}
export const visibles=(s:Estado)=>{const c=cuentaDe(s);return atletas(s).filter(a=>!s.inactivas[a.id]&&(s.rol==='deportista'?a.id===c?.atleta:s.rol==='entrenador'?a.entrenador===c?.id:true))};
export const sinLeer=(s:Estado,hilo:string,yo:string)=>(s.mensajes[hilo]??[]).slice(s.leidos[`${hilo}|${yo}`]??0).filter(m=>m.de!==yo).length;
