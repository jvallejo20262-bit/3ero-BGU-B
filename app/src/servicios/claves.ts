/* Contraseñas y códigos cuando no hay servidor: se guarda solo su huella, nunca el texto. Con servidor, esto lo hace Supabase Auth. */
import {pbkdf2Async} from '@noble/hashes/pbkdf2.js';import {sha256} from '@noble/hashes/sha2.js';import {bytesToHex,hexToBytes,utf8ToBytes} from '@noble/hashes/utils.js';import {getRandomBytes} from 'expo-crypto';
export type Clave={sal:string;huella:string};const derivar=async(t:string,sal:string)=>bytesToHex(await pbkdf2Async(sha256,utf8ToBytes(t.normalize('NFKC')),hexToBytes(sal),{c:60000,dkLen:32}));
export const guardarClave=async(t:string):Promise<Clave>=>{const sal=bytesToHex(getRandomBytes(16));return{sal,huella:await derivar(t,sal)}};
export const coincide=async(t:string,c:Clave)=>await derivar(t,c.sal)===c.huella;
export const codigoNuevo=()=>bytesToHex(getRandomBytes(8)).toUpperCase().replace(/(.{4})(?!$)/g,'$1-');
export const huellaCodigo=(c:string)=>bytesToHex(sha256(utf8ToBytes(c.toUpperCase().replace(/[^0-9A-F]/g,''))));
