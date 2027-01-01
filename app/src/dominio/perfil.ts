/* Reglas para crear perfiles. Las mismas se repiten en el servidor (0002_perfiles.sql), que es quien decide. */
import type {Rol} from './tipos.ts';
export type NuevoPerfil={nombre:string;correo:string;roles:Rol[];area:string;deporte:string;prueba:string;nacimiento:string;representante:string;entrenador:string};
export const correoValido=(x:string)=>/^\S+@\S+\.\S+$/.test(x.trim());
export const puedeCrear=(quien:Rol|null,roles:Rol[])=>quien==='admin'||(quien==='entrenador'&&roles.length===1&&roles[0]==='deportista');
/** Acepta 03/05/2009 y devuelve 2009-05-03, o null si la fecha no existe. */
export function fechaNacimiento(t:string):string|null{const m=/^(\d{1,2})[/\-. ](\d{1,2})[/\-. ](\d{4})$/.exec(t.trim());if(!m)return null;const[d,mo,a]=[+m[1]!,+m[2]!,+m[3]!],f=new Date(Date.UTC(a,mo-1,d));return a>1900&&f.getUTCMonth()===mo-1&&f.getUTCDate()===d?f.toISOString().slice(0,10):null}
export const edadEn=(nac:string,hoy:string)=>+hoy.slice(0,4)-+nac.slice(0,4)-(hoy.slice(5)<nac.slice(5)?1:0);
/** Primer problema encontrado por campo. Vacío = se puede crear. */
export function revisar(p:NuevoPerfil,hoy:string):Partial<Record<keyof NuevoPerfil,string>>{const e:Partial<Record<keyof NuevoPerfil,string>>={};if(!p.nombre.trim())e.nombre='Escribe el nombre.';if(!correoValido(p.correo))e.correo='Escribe un correo válido.';if(!p.roles.length)e.roles='Elige al menos un rol.';if(p.roles.includes('deportista')&&p.roles.length>1)e.roles='Un deportista se crea solo con ese rol.';
 if(p.roles.includes('deportista')){const n=fechaNacimiento(p.nacimiento);if(!n||n>=hoy)e.nacimiento='Usa día/mes/año, por ejemplo 03/05/2009.';else if(edadEn(n,hoy)<5)e.nacimiento='La edad mínima es 5 años.';else if(edadEn(n,hoy)<18&&!correoValido(p.representante))e.representante='Es menor de edad: escribe el correo de su representante.';else if(edadEn(n,hoy)<18&&p.representante.trim().toLowerCase()===p.correo.trim().toLowerCase())e.representante='Usa un correo distinto al del deportista.'}return e}
export const claveDebil=(c:string,correo:string)=>c.length<10?'Usa al menos 10 caracteres.':c.toLowerCase().includes(correo.split('@')[0]!.toLowerCase())&&correo.split('@')[0]!.length>3?'No uses tu correo dentro de la contraseña.':/^(.)\1+$/.test(c)||/^(0123456789|1234567890)/.test(c)?'Es demasiado fácil de adivinar.':null;
