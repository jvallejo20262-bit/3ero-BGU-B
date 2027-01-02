/* Detalle de cada entrenamiento subido: pesa, así que no viaja con el resto de datos. Se pide al abrirlo.
   Si no hay señal, espera aquí y sale con la próxima sincronía. */
import AsyncStorage from '@react-native-async-storage/async-storage';import type {SupabaseClient} from '@supabase/supabase-js';import type {Traza} from '../dominio/actividad.ts';
const K='vrc2-traza|',COLA='vrc2-trazas-cola',MEM=new Map<string,Traza>();let cola:string[]=[],sb:SupabaseClient|null=null,club=()=>'';const UU=36;
const fila=(id:string)=>({atleta_id:id.slice(0,UU),clave:id}),anotar=()=>AsyncStorage.setItem(COLA,JSON.stringify(cola)).catch(()=>{}),recordar=(id:string,t:Traza)=>{MEM.delete(id);MEM.set(id,t);if(MEM.size>30)for(const k of MEM.keys())if(!cola.includes(k)){MEM.delete(k);break}};
export const conectar=(c:SupabaseClient,f:()=>string)=>{sb=c;club=f};
const lista=AsyncStorage.getItem(COLA).then(t=>{if(t)cola=[...new Set([...JSON.parse(t) as string[],...cola])]}).catch(()=>{});
export async function guardar(id:string,t:Traza){await lista;recordar(id,t);if(sb&&!cola.includes(id))cola.push(id);try{await AsyncStorage.setItem(K+id,JSON.stringify(t))}catch{if(!sb)throw new Error('No hay espacio en este equipo para guardar el detalle.')}await anotar()}
/** null: no existe. Sin conexión: lanza. */
export async function traer(id:string):Promise<Traza|null>{const m=MEM.get(id);if(m)return m;const l=await AsyncStorage.getItem(K+id).catch(()=>null);if(l){const t=JSON.parse(l) as Traza;recordar(id,t);return t}if(!sb)return null;const{data,error}=await sb.from('trazas').select('valor').match(fila(id)).maybeSingle();if(error)throw new Error('No hay conexión para traer el detalle.');if(!data)return null;recordar(id,data.valor as Traza);return data.valor as Traza}
export async function quitar(id:string){await lista;MEM.delete(id);cola=cola.filter(x=>x!==id);await AsyncStorage.removeItem(K+id).catch(()=>{});await anotar()}
export async function subir(){await lista;if(!sb)return;for(const id of[...cola]){const t=MEM.get(id)??await AsyncStorage.getItem(K+id).then(x=>x?JSON.parse(x) as Traza:null).catch(()=>null);if(t){const{error}=await sb.from('trazas').upsert({club_id:club(),...fila(id),valor:t},{onConflict:'atleta_id,clave'});if(error&&!/^(42501|2[23])/.test(error.code??''))throw new Error('No hay conexión con el servidor.')}cola=cola.filter(x=>x!==id);await AsyncStorage.removeItem(K+id).catch(()=>{});await anotar()}}
export const enCola=()=>cola.length;
/** Al entrar otra persona en el mismo equipo. */
export async function vaciar(){await lista;const L=[...new Set([...cola,...MEM.keys()])];MEM.clear();cola=[];await Promise.all([...L.map(x=>AsyncStorage.removeItem(K+x)),AsyncStorage.removeItem(COLA)]).catch(()=>{})}
