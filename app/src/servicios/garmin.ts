/* Trae entrenamientos de la cuenta de Garmin de la persona que entró. La clave vive cifrada en el servidor: aquí solo pasa al conectarla. */
import type {SupabaseClient} from '@supabase/supabase-js';import {actividadesDe,cambiar,estado,sesionesDe} from '../estado/almacen.ts';import {abrir,leerFit} from '../dominio/fit.ts';import {desglosar,propuesta,type Actividad} from '../dominio/actividad.ts';import {hoy,sumar} from '../dominio/fechas.ts';import * as Trazas from './trazas.ts';
export type EstadoGarmin={conectado:boolean;mapa:boolean|null;ultimo:string|null;rechazada:boolean};export type Traidas={nuevas:number;sinArchivo:number};
type S={sb:SupabaseClient;url:string;llave:string;alDia:()=>Promise<void>};let S_:S|null=null,en:Promise<Traidas>|null=null,ultimo=0;
export const preparar=(sb:SupabaseClient,url:string,llave:string,alDia:()=>Promise<void>)=>{S_={sb,url,llave,alDia}},hay=()=>!!S_,olvidar=()=>{ultimo=0};
const RED='No hay conexión con el servidor.';
async function llamar(x:object):Promise<Response>{if(!S_)throw new Error('Garmin necesita el servidor del club.');const t=(await S_.sb.auth.getSession()).data.session?.access_token;if(!t)throw new Error('Tu sesión venció. Entra de nuevo.');try{return await fetch(`${S_.url}/functions/v1/garmin`,{method:'POST',headers:{'Content-Type':'application/json',apikey:S_.llave,Authorization:`Bearer ${t}`},body:JSON.stringify(x)})}catch{throw new Error(RED)}}
const error=async(r:Response)=>{const e=await r.json().catch(()=>null);return Object.assign(new Error((e?.error as string|undefined)??'El servidor no respondió. Inténtalo de nuevo.'),{sinArchivo:!!e?.sinArchivo})};
const rpc=async(f:string,a:object)=>{if(!S_)throw new Error('Garmin necesita el servidor del club.');const{data,error:e}=await S_.sb.rpc(f,a);if(e)throw new Error(RED);return data};
export const verEstado=(a:string)=>rpc('garmin_estado',{p_atleta:a}) as Promise<EstadoGarmin>;
export const desconectar=(a:string)=>rpc('garmin_quitar',{p_atleta:a});
export const omitir=(a:string,id:number)=>rpc('garmin_omitir',{p_atleta:a,p_id:id});
export async function conectar(a:string,clave:string,mapa:boolean){const r=await llamar({hacer:'conectar',atleta:a,clave,mapa});if(!r.ok)throw await error(r)}
/** Trae lo que falta. Una actividad ya subida a mano se reconoce y no se repite. */
export const traer=(a:string,dias=30,va?:(n:number,de:number)=>void):Promise<Traidas>=>en??=(async()=>{const quien=estado().cuenta,sigue=()=>estado().cuenta===quien;await S_?.alDia();
 const L:{id:number;nombre:string}[]=[];let mapa=true;for(let i=0;i<20;i++){const r=await llamar({hacer:'lista',atleta:a,desde:sumar(hoy(),-dias),inicio:i*99});if(!r.ok)throw await error(r);const x=await r.json() as{mapa:boolean;total:number;actividades:{id:number;nombre:string}[]};mapa=x.mapa;L.push(...x.actividades);if(x.total<99)break}
 const ya=new Set(actividadesDe(estado(),a).map(x=>x.garmin)),F=[...new Map(L.map(x=>[x.id,x])).values()].filter(x=>!ya.has(x.id)).reverse();let nuevas=0,sinArchivo=0;
 for(const[i,x]of F.entries()){if(!sigue())break;va?.(i+1,F.length);const r=await llamar({hacer:'archivo',atleta:a,id:x.id});if(!r.ok){const e=await error(r);if(!e.sinArchivo)throw e;await omitir(a,x.id);sinArchivo++;continue}
  const b=new Uint8Array(await r.arrayBuffer());let d:ReturnType<typeof desglosar>;try{d=desglosar(leerFit(abrir(b)),{atleta:a,por:'deportista',mapa})}catch{await omitir(a,x.id);sinArchivo++;continue}
  if(!sigue())break;const v=estado().actividades[d.act.id];if(v){cambiar(s=>({actividades:{...s.actividades,[v.id]:{...v,garmin:x.id}}}));continue}
  const con=new Set(Object.values(estado().actividades).map(y=>y.sesion)),act:Actividad={...d.act,nombre:x.nombre.trim()||d.act.nombre,garmin:x.id,sesion:propuesta(d.act,sesionesDe(estado(),a),id=>!con.has(id))};await Trazas.guardar(act.id,d.traza);if(!sigue())break;cambiar(s=>({actividades:{...s.actividades,[act.id]:act}}));nuevas++}
 ultimo=Date.now();return{nuevas,sinArchivo}})().finally(()=>{en=null});
/** Al abrir la app y cada diez minutos mientras se usa. En silencio: si falla, se ve en Dispositivos. */
export async function auto(a:string):Promise<number>{if(!S_||Date.now()-ultimo<10*6e4)return 0;ultimo=Date.now();try{const e=await verEstado(a);return e.conectado&&!e.rechazada?(await traer(a)).nuevas:0}catch{return 0}}
