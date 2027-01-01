/* Puerta única de acceso. La app no sabe si detrás hay un servidor o la demostración.
   El rol nunca se elige: lo entrega quien valida la cuenta. */
import type {Rol} from '../dominio/tipos.ts';import {CUENTAS,CLAVE_DEMO} from '../datos/demo.ts';
export type Resultado={ok:true;cuenta:string;roles:Rol[]}|{ok:false;motivo:string};
export interface Acceso{readonly demo:boolean;entrar(correo:string,clave:string):Promise<Resultado>;recuperar(correo:string):Promise<{ok:boolean;texto:string}>}
const espera=(ms:number)=>new Promise(r=>setTimeout(r,ms));
export const acceso:Acceso={demo:true,
 async entrar(correo,clave){await espera(450);const c=CUENTAS.find(x=>x.correo===correo.trim().toLowerCase());return c&&clave===CLAVE_DEMO?{ok:true,cuenta:c.id,roles:c.roles}:{ok:false,motivo:'El correo o la contraseña no coinciden.'}},
 async recuperar(){await espera(300);return{ok:false,texto:'Esta versión no tiene servidor de correo, así que no envía nada. Usa una cuenta de demostración.'}}};
