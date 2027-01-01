/* Elegir un PDF del teléfono o la computadora. Devuelve su contenido en base64; no lo guarda. */
import {Platform} from 'react-native';import {getDocumentAsync} from 'expo-document-picker';import {File} from 'expo-file-system';
const MAX=8*1024*1024;
export async function elegirPdf():Promise<{nombre:string;datos:string}|null>{const r=await getDocumentAsync({type:'application/pdf',base64:Platform.OS==='web',copyToCacheDirectory:true}),x=r.assets?.[0];if(r.canceled||!x)return null;if((x.size??0)>MAX)throw new Error('El PDF pesa demasiado. El máximo es 8 MB.');
 const datos=Platform.OS==='web'?(x.base64??'').replace(/^data:[^,]*,/,''):await new File(x.uri).base64();if(!datos.startsWith('JVBER'))throw new Error('Ese archivo no es un PDF válido.');return{nombre:x.name,datos}}
