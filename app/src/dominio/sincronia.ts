/* Traduce el estado de la app a filas del servidor y de vuelta. Sin red ni pantallas: se prueba solo.
   Una fila se nombra  A|atleta|tipo|clave  (de un deportista) o  C|tipo|clave  (del club). Valor null = borrado. */
import type {Estado} from '../estado/almacen.ts';
export type FilaS={k:string;v:unknown};const UU=36;
export const canon=(x:unknown):string=>x==null?'null':Array.isArray(x)?`[${x.map(canon).join(',')}]`:typeof x==='object'?`{${Object.keys(x).filter(k=>(x as any)[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canon((x as any)[k])).join(',')}}`:JSON.stringify(x);
/** huella corta (53 bits) para saber si algo cambió sin guardar una segunda copia */
export function huella(v:unknown){const t=canon(v);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
const VACIA=huella(null),corte=(k:string):[string,string]=>[k.slice(0,UU),k.slice(UU+1)];
export const partes=(k:string)=>{const p=k.split('|');return p[0]==='A'?{atleta:p[1]!,tipo:p[2]!,clave:p.slice(3).join('|')}:{atleta:null,tipo:p[1]!,clave:p.slice(2).join('|')}};
/* lo que se escribe una vez y ya no se edita: el servidor le pone autor y hora */
const fija=(k:string)=>{const t=partes(k).tipo;return t.startsWith('msg_')||t==='comentario'||t==='publicacion'};
export function filas(s:Estado,yo:string):Map<string,unknown>{const m=new Map<string,unknown>(),at=(t:string,o:Record<string,unknown>)=>{for(const k in o){const[a,c]=corte(k);m.set(`A|${a}|${t}|${c||'1'}`,o[k])}},se=(t:string,o:Record<string,unknown>)=>{for(const k in o){const[a,c]=corte(k);m.set(`A|${a}|${t}|${a}-${c}`,o[k])}},mio=(t:string,o:Record<string,unknown>)=>{for(const k in o)m.set(`C|${t}|${yo}|${k}`,o[k])};
 se('sesion',s.sesiones);se('real',s.real);at('evento',s.eventos);at('comida',s.comidas);at('agua',s.agua);at('bienestar',s.bienestar);at('menu',s.menus);at('metas',s.metas);at('novedad',s.novedades);
 for(const x of s.solicitudes)m.set(`A|${x.atleta}|solicitud|${x.id}`,{texto:x.texto,estado:x.estado});
 for(const h in s.mensajes){const[a,area]=corte(h);for(const x of s.mensajes[h]!)if(x.id)m.set(`A|${a}|msg_${area}|${x.id}`,{texto:x.texto,de:x.de,cuando:x.cuando})}
 for(const p of s.publicaciones){const{id,...v}=p;m.set(`C|publicacion|${id}`,v)}for(const p in s.comentarios)for(const x of s.comentarios[p]!)if(x.id)m.set(`C|comentario|${x.id}`,{pub:p,texto:x.texto,de:x.de,cuando:x.cuando});
 for(const k in s.gustas)m.set(`C|gusta|${k}`,s.gustas[k]);for(const g of s.grupos)m.set(`C|grupo|${g.id}`,{nombre:g.nombre,atletas:g.atletas});for(const k in s.fichas)m.set(`C|ficha|${k}`,s.fichas[k]);
 mio('borrador',s.borradores);mio('borradormenu',s.borradoresMenu);mio('leido',s.leidos);mio('revisada',s.revisadas);mio('reto',s.reto);for(const x of s.plantillas)m.set(`C|plantilla|${x.autor}|${x.p.deporte}|${x.p.nombre}`,x.p);for(const x of s.recetas)m.set(`C|receta|${x.autor}|${x.m.nombre}`,x.m);return m}
/** Filas que este equipo cambió y el servidor aún no tiene. */
export function pendientes(s:Estado,yo:string):FilaS[]{const M=filas(s,yo),o:FilaS[]=[];for(const[k,v]of M){const b=s.base[k];if(fija(k)?b===undefined:huella(v)!==(b??VACIA))o.push({k,v:v??null})}for(const k in s.base)if(!k.startsWith('K|')&&!M.has(k)&&s.base[k]!==VACIA)o.push({k,v:null});return o}
/** Pone filas del servidor en el estado. */
export function aplicar(s:Estado,F:FilaS[],yo:string):Estado{const n={...s,base:{...s.base}},copia=new Set<string>(),obj=(c:string)=>{if(!copia.has(c)){copia.add(c);(n as any)[c]={...(n as any)[c]}}return(n as any)[c] as Record<string,any>},pon=(c:string,k:string,v:unknown,conNull=false)=>{const o=obj(c);if(v==null&&!conNull)delete o[k];else o[k]=v??null};
 const A_:Record<string,string>={evento:'eventos',comida:'comidas',agua:'agua',bienestar:'bienestar',menu:'menus',metas:'metas',novedad:'novedades'},C_:Record<string,string>={borrador:'borradores',borradormenu:'borradoresMenu',leido:'leidos',revisada:'revisadas',reto:'reto'};
 const lista=(c:'solicitudes'|'publicaciones'|'grupos',id:string,v:object|null)=>{const L=n[c] as {id:string}[],i=L.findIndex(x=>x.id===id);(n as any)[c]=v?i<0?[...L,{...v,id}]:L.map(x=>x.id===id?{...v,id}:x):L.filter(x=>x.id!==id)},hilo=(c:'mensajes'|'comentarios',h:string,id:string,v:any)=>{const o=obj(c),L=(o[h]??[]).filter((x:any)=>x.id!==id);o[h]=v?[...L,{...v,id}].sort((x:any,y:any)=>x.cuando<y.cuando?-1:x.cuando>y.cuando?1:0):L};
 for(const{k,v}of F){const{atleta:a,tipo:t,clave:c}=partes(k),x=v as any;n.base[k]=huella(v);
  if(a){if(t==='sesion')pon('sesiones',c,v);else if(t==='real')pon('real',c,v,true);else if(t==='solicitud')lista('solicitudes',c,x&&{...x,atleta:a});else if(t.startsWith('msg_'))hilo('mensajes',`${a}-${t.slice(4)}`,c,x);else if(A_[t])pon(A_[t]!,t==='evento'||t==='metas'?a:`${a}|${c}`,v);continue}
  if(t==='publicacion')lista('publicaciones',c,x);else if(t==='grupo')lista('grupos',c,x);else if(t==='comentario'){if(x)hilo('comentarios',x.pub,c,{texto:x.texto,de:x.de,cuando:x.cuando});else for(const p in n.comentarios)if(n.comentarios[p]!.some(y=>y.id===c))hilo('comentarios',p,c,null)}
  else if(t==='gusta')pon('gustas',c,v);else if(t==='ficha')pon('fichas',c,v);else if(C_[t])pon(C_[t]!,c.slice(UU+1),v);
  else if(t==='plantilla'){const au=c.slice(0,UU),r=c.slice(UU+1);n.plantillas=n.plantillas.filter(y=>!(y.autor===au&&`${y.p.deporte}|${y.p.nombre}`===r));if(x)n.plantillas=[{autor:au,p:x},...n.plantillas]}
  else if(t==='receta'){const au=c.slice(0,UU),r=c.slice(UU+1);n.recetas=n.recetas.filter(y=>!(y.autor===au&&y.m.nombre===r));if(x)n.recetas=[{autor:au,m:x},...n.recetas]}}
 n.publicaciones=[...n.publicaciones].sort((x,y)=>(y.cuando??y.fecha)<(x.cuando??x.fecha)?-1:1);return n}
/** Lo que llegó del servidor, sin pisar lo que este equipo cambió y aún no envía. `completa`: lo que ya no viene, ya no se puede ver y sale de aquí. */
export function recibir(s:Estado,F:FilaS[],yo:string,completa:boolean):Estado{const P=new Set(pendientes(s,yo).map(x=>x.k)),n=aplicar(s,F.filter(x=>!P.has(x.k)&&s.base[x.k]!==huella(x.v)),yo);if(!completa)return n;const V=new Set(F.map(x=>x.k)),f=Object.keys(s.base).filter(k=>!k.startsWith('K|')&&!V.has(k)&&!P.has(k)),r=aplicar(n,f.map(k=>({k,v:null})),yo);for(const k of f)delete r.base[k];return r}
/** Respuesta del servidor a lo enviado. Si mientras tanto la persona volvió a cambiar algo, su cambio sigue pendiente. */
export function confirmar(s:Estado,enviado:FilaS[],F:FilaS[],yo:string):Estado{const M=filas(s,yo),R=new Map(F.map(x=>[x.k,x.v])),L:FilaS[]=[],n={...s,base:{...s.base}};for(const e of enviado){const v=R.has(e.k)?R.get(e.k):e.v;if(fija(e.k)||huella(M.get(e.k))===huella(e.v))L.push({k:e.k,v});else n.base[e.k]=huella(v)}return aplicar(n,L,yo)}
