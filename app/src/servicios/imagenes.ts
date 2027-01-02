/* Fotos de perfil y de la comunidad. Se reducen en el teléfono, sin ubicación ni datos de la cámara, y se guardan en el servidor del club.
   No viajan con el resto de datos: cada una se pide al mostrarla y queda en la memoria del equipo para verla sin señal. */
import {Platform} from 'react-native';import type {SupabaseClient} from '@supabase/supabase-js';import {getDocumentAsync} from 'expo-document-picker';import {ImageManipulator,SaveFormat} from 'expo-image-manipulator';import {Directory,File,Paths} from 'expo-file-system';
export type Uso='perfil'|'club';export type Elegida={uri:string;ancho:number;alto:number};
const MEM=new Map<string,string>(),PID=new Map<string,Promise<string|null>>(),web=Platform.OS==='web',CAJA='fotos-del-club',uri=(d:string)=>'data:image/jpeg;base64,'+d;let sb:SupabaseClient|null=null,club=()=>'';
export const conectar=(c:SupabaseClient,f:()=>string)=>{sb=c;club=f};
/* copia en el equipo: caché del navegador en la web, carpeta temporal en la app */
const dir=()=>new Directory(Paths.cache,CAJA),ruta=(id:string)=>`./${CAJA}/${id}`;
const lee=async(id:string):Promise<string|null>=>{try{if(web){const r=await(await caches.open(CAJA)).match(ruta(id));return r?await r.text():null}const f=new File(dir(),id);return f.exists?await f.text():null}catch{return null}};
const anota=async(id:string,d:string)=>{try{if(web)await(await caches.open(CAJA)).put(ruta(id),new Response(d));else{const c=dir();if(!c.exists)c.create({intermediates:true});new File(c,id).write(d)}}catch{/* sin espacio: se volverá a pedir */}};
export async function vaciar(){MEM.clear();PID.clear();try{if(web)await caches.delete(CAJA);else if(dir().exists)dir().delete()}catch{/* no había nada */}}
const recuerda=(id:string,d:string)=>{MEM.delete(id);MEM.set(id,uri(d));if(MEM.size>60)MEM.delete(MEM.keys().next().value!)};
export const ya=(id:string)=>MEM.get(id);
/** null: no está disponible (se quitó o no hay señal). */
export const traer=(id:string):Promise<string|null>=>{const m=MEM.get(id);if(m)return Promise.resolve(m);let p=PID.get(id);if(!p){p=(async()=>{let d=await lee(id);if(!d&&sb){const r=await sb.from('imagenes').select('dato').eq('club_id',club()).eq('id',id).maybeSingle();d=(r.data?.dato as string|undefined)??null;if(d)await anota(id,d)}if(d)recuerda(id,d);return d?uri(d):null})().catch(()=>null).finally(()=>PID.delete(id));PID.set(id,p)}return p};
/** Abre la galería o la cámara del teléfono, o los archivos en la computadora. */
export async function elegir(varias=false):Promise<Elegida[]>{const r=await getDocumentAsync({type:web?['image/jpeg','image/png','image/webp']:'image/*',multiple:varias,copyToCacheDirectory:true,base64:false});if(r.canceled)return[];const o:Elegida[]=[];for(const a of r.assets){if((a.size??0)>30*1024*1024)throw new Error('La foto pesa demasiado. El máximo es 30 MB.');
  const u=web&&a.file?URL.createObjectURL(a.file):a.uri;try{const i=await ImageManipulator.manipulate(u).renderAsync(),m=Math.min(1,1600/Math.max(i.width,i.height));if(!i.width)throw 0;const x=await(await ImageManipulator.manipulate(u).resize({width:Math.round(i.width*m)}).renderAsync()).saveAsync({format:SaveFormat.JPEG,compress:.9});o.push({uri:x.uri,ancho:x.width,alto:x.height})}catch{throw new Error('No se pudo abrir esa foto. Usa una imagen JPG o PNG.')}}return o}
/** Reduce y guarda. `corte`: cuadro en píxeles de la foto elegida. Devuelve el identificador. */
export async function guardar(e:Elegida,uso:Uso,corte?:{x:number;y:number;lado:number}):Promise<string>{const tope=uso==='perfil'?120000:700000;let d='';for(const[lado,cal]of uso==='perfil'?[[384,.84],[320,.7]] as const:[[1400,.8],[1200,.66],[900,.55]] as const){let c=ImageManipulator.manipulate(e.uri);
  if(corte){const l=Math.floor(Math.min(corte.lado,e.ancho,e.alto));c=c.crop({originX:Math.max(0,Math.min(e.ancho-l,Math.round(corte.x))),originY:Math.max(0,Math.min(e.alto-l,Math.round(corte.y))),width:l,height:l}).resize({width:Math.min(lado,l),height:Math.min(lado,l)})}else{const m=Math.min(1,lado/Math.max(e.ancho,e.alto));c=c.resize({width:Math.round(e.ancho*m),height:Math.round(e.alto*m)})}
  d=((await(await c.renderAsync()).saveAsync({format:SaveFormat.JPEG,compress:cal,base64:true})).base64??'').replace(/^data:[^,]*,/,'').replace(/\s/g,'');if(d&&d.length<=tope)break}
 if(!d.startsWith('/9j/')||d.length>tope)throw new Error('No se pudo preparar esa foto. Prueba con otra.');
 const id='i'+Date.now().toString(36)+Math.random().toString(36).slice(2,12).padEnd(10,'0');if(sb){const{error}=await sb.from('imagenes').insert({club_id:club(),id,uso,dato:d});if(error)throw new Error(/tope_diario/.test(error.message)?'Llegaste al máximo de fotos por hoy.':error.code==='42501'?'No tienes permiso para subir esa foto.':'No se pudo subir la foto. Revisa tu conexión e inténtalo de nuevo.')}
 await anota(id,d);recuerda(id,d);return id}
