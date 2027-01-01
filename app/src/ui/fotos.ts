/* Fotos con licencia libre (CC0 o dominio público). Créditos en assets/fotos/LICENCIAS.txt */
const S:Record<string,number>={
 'c-aguacate':require('../../assets/fotos/c-aguacate.webp'),
 'c-almendras':require('../../assets/fotos/c-almendras.webp'),
 'c-arrozpollo':require('../../assets/fotos/c-arrozpollo.webp'),
 'c-atun':require('../../assets/fotos/c-atun.webp'),
 'c-avena':require('../../assets/fotos/c-avena.webp'),
 'c-banano':require('../../assets/fotos/c-banano.webp'),
 'c-carne':require('../../assets/fotos/c-carne.webp'),
 'c-choclo':require('../../assets/fotos/c-choclo.webp'),
 'c-frutillas':require('../../assets/fotos/c-frutillas.webp'),
 'c-granola':require('../../assets/fotos/c-granola.webp'),
 'c-manzana':require('../../assets/fotos/c-manzana.webp'),
 'c-panhuevo':require('../../assets/fotos/c-panhuevo.webp'),
 'c-pasta':require('../../assets/fotos/c-pasta.webp'),
 'c-pescado':require('../../assets/fotos/c-pescado.webp'),
 'c-pina':require('../../assets/fotos/c-pina.webp'),
 'c-pollo':require('../../assets/fotos/c-pollo.webp'),
 'c-pollobrocoli':require('../../assets/fotos/c-pollobrocoli.webp'),
 'c-sandwich':require('../../assets/fotos/c-sandwich.webp'),
 'c-sopa':require('../../assets/fotos/c-sopa.webp'),
 'c-tortilla':require('../../assets/fotos/c-tortilla.webp'),
 'c-verde':require('../../assets/fotos/c-verde.webp'),
 'c-yogurfresa':require('../../assets/fotos/c-yogurfresa.webp'),
 'f-agua':require('../../assets/fotos/f-agua.webp'),
 'f-bici':require('../../assets/fotos/f-bici.webp'),
 'f-calma':require('../../assets/fotos/f-calma.webp'),
 'f-camino':require('../../assets/fotos/f-camino.webp'),
 'f-correr':require('../../assets/fotos/f-correr.webp'),
 'f-discos':require('../../assets/fotos/f-discos.webp'),
 'f-frutas':require('../../assets/fotos/f-frutas.webp'),
 'f-gym':require('../../assets/fotos/f-gym.webp'),
 'f-lago':require('../../assets/fotos/f-lago.webp'),
 'f-mancuerna':require('../../assets/fotos/f-mancuerna.webp'),
 'f-nado':require('../../assets/fotos/f-nado.webp'),
 'f-pista':require('../../assets/fotos/f-pista.webp'),
 'f-ruta':require('../../assets/fotos/f-ruta.webp'),
 'f-verduras':require('../../assets/fotos/f-verduras.webp'),
};
import {deporte} from '../dominio/deportes.ts';
export const foto=(k:string)=>S['f-'+k]??S['f-pista']!,plato=(k:string|null)=>k?S['c-'+k]:undefined;
/** Varía según el día para no repetir siempre la misma imagen. */
export const fotoDeporte=(k:string,n=0)=>{const F=deporte(k).fotos;return F[n%F.length]!};
export const ENFOQUE:Record<string,[number,number]>={correr:[40,94],nado:[45,62],bici:[34,60],gym:[43,30],lago:[60,50],camino:[62,50],pista:[52,70],ruta:[45,50],agua:[46,62],calma:[40,30]};
