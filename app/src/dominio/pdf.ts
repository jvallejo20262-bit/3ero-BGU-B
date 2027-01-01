/** Convierte la lectura de un PDF en una semana del menú. Nada de lo que llega se da por bueno: se revisa campo por campo. */
import type {Comida} from './tipos.ts';import {FOTOS} from './platos.ts';import {SIN,energia} from './planificar.ts';
const DIA=['lunes','martes','miercoles','jueves','viernes','sabado','domingo'],MOM=['desayuno','media_manana','almuerzo','media_tarde','cena'];
export type Lectura={semana:Comida[][];metas:{p:number;c:number;g:number;agua:number}|null;nota:string;avisos:string[];comidas:number;dias:number;estimadas:number};
const txt=(x:unknown,n:number)=>typeof x==='string'?x.replace(/[ \t]+/g,' ').trim().slice(0,n):'',num=(x:unknown,m:number)=>typeof x==='number'&&x>=0&&x<=m?x:null,L=(x:unknown)=>Array.isArray(x)?x:[];
export function leerPlanPdf(r:any):Lectura{if(!r||typeof r!=='object'||r.es_plan===false)throw new Error('Este PDF no parece un plan de alimentación.');
 const S:Comida[][]=DIA.map(()=>MOM.map(()=>SIN)),avisos=L(r.avisos).map(x=>txt(x,240)).filter(Boolean).slice(0,8);let rotas=0;
 for(const x of L(r.comidas)){const k=MOM.indexOf(x?.momento),D=[...new Set(L(x?.dias).map(d=>DIA.indexOf(d)))].filter(d=>d>=0),nombre=txt(x?.nombre,80),ing=L(x?.ingredientes).map(y=>txt(y,120)).filter(Boolean).slice(0,40),p=num(x?.proteina_g,400),c=num(x?.carbohidratos_g,800),g=num(x?.grasas_g,300);if(k<0||!D.length||!nombre||!ing.length){rotas++;continue}
  const kc=num(x.kcal,5000),e=Math.round(energia({p:p??0,c:c??0,g:g??0})),faltan=p==null||c==null||g==null,m:Comida={nombre,ingredientes:ing,p:Math.round(p??0),c:Math.round(c??0),g:Math.round(g??0),kcal:Math.round(kc||e),foto:typeof x.foto==='string'&&Object.hasOwn(FOTOS,x.foto)?x.foto:null};const nota=txt(x.indicaciones,500);if(nota)m.nota=nota;if(x.valores!=='documento'||faltan)m.estimado=true;if(faltan)avisos.push(`Completa los valores de «${nombre}».`);
  /* dos comidas en el mismo momento (por ejemplo, preentreno y media tarde) se juntan: no se pierde ninguna */
  for(const d of D){const v=S[d]![k]!;S[d]![k]=v.nombre?{nombre:`${v.nombre} y ${nombre}`.slice(0,80),ingredientes:[...v.ingredientes,...ing],kcal:v.kcal+m.kcal,p:v.p+m.p,c:v.c+m.c,g:v.g+m.g,foto:v.foto??m.foto,...(v.nota||m.nota?{nota:[v.nota,m.nota].filter(Boolean).join('\n').slice(0,500)}:{}),...(v.estimado||m.estimado?{estimado:true}:{})}:m}}
 if(rotas)avisos.push(rotas===1?'Una comida no se pudo ubicar. Compárala con el PDF.':`${rotas} comidas no se pudieron ubicar. Compáralas con el PDF.`);
 const T=S.flat().filter(m=>m.nombre);if(!T.length)throw new Error('No se encontró ninguna comida en el PDF.');
 const q=r.metas??{},M={p:Math.round(num(q.proteina_g,600)??0),c:Math.round(num(q.carbohidratos_g,1500)??0),g:Math.round(num(q.grasas_g,400)??0),agua:num(q.agua_litros,12)??0};
 return{semana:S,metas:Object.values(M).some(Boolean)?M:null,nota:txt(r.nota,400),avisos,comidas:T.length,dias:S.filter(D=>D.some(m=>m.nombre)).length,estimadas:T.filter(m=>m.estimado).length}}
/** La lectura dentro de la app usa la API de Anthropic y necesita una llave con saldo (servidor/LEEME.md). Mientras no la haya, el PDF se lee en el chat de Claude del nutricionista. */
export const LECTURA_AUTOMATICA=false;
/** Lo que el nutricionista pega en su chat de Claude junto con el PDF. */
export const INSTRUCCIONES=`Te adjunto un plan de alimentación en PDF. Pásalo a una tabla semanal en JSON para mi app. Una persona comerá según el resultado, así que la fidelidad importa más que la presentación.

Responde solo con un bloque de código JSON, completo y sin comentarios, con esta forma:
{"es_plan":true,"comidas":[{"dias":["lunes","martes"],"momento":"desayuno","nombre":"Avena con banano","ingredientes":["Avena 60 g","Banano 1 unidad"],"indicaciones":null,"kcal":320,"proteina_g":11,"carbohidratos_g":58,"grasas_g":5,"valores":"estimados","foto":"avena"}],"metas":{"proteina_g":null,"carbohidratos_g":null,"grasas_g":null,"agua_litros":null},"nota":null,"avisos":[]}

Reglas:
- dias: lunes, martes, miercoles, jueves, viernes, sabado, domingo (sin tildes). Si un menú vale para varios días, pon una sola entrada con todos esos días. Si es un menú único sin días, aplícalo a los siete y dilo en avisos.
- momento: desayuno, media_manana, almuerzo, media_tarde o cena. Ubica las demás comidas (preentreno, postentreno, colación nocturna) en el más cercano y di cuál era en indicaciones. Una entrada por día y momento.
- Copia los alimentos y las cantidades tal como están escritos. No añadas, quites ni cambies alimentos. Si falta una cantidad, escribe el alimento sin cantidad.
- Si hay opciones, usa la primera y copia las demás en indicaciones, empezando por "Otra opción:".
- Si el PDF trae los valores nutricionales, cópialos y pon "documento" en valores. Si no, calcúlalos con los ingredientes y pon "estimados".
- metas: solo lo que esté escrito como meta diaria; si no está, null. nota: recomendaciones generales, máximo 400 caracteres, o null.
- avisos: lo que debo revisar, como texto ilegible o dudas.
- No copies nombres, diagnósticos ni análisis.
- Si el PDF no es un plan de alimentación, responde {"es_plan":false}.
- foto: la clave que más se parezca al plato, o null si ninguna. Claves: ${Object.entries(FOTOS).map(([k,d])=>k===d?k:`${k} (${d})`).join('; ')}.`;
/** Saca el plan de la respuesta pegada, aunque traiga texto alrededor o comillas cambiadas por el teléfono. */
export function leerRespuesta(t:string):Lectura{const i=t.indexOf('{'),f=t.lastIndexOf('}');if(t.includes('"momento":"desayuno","nombre":"Avena con banano"')&&t.includes('Reglas:'))throw new Error('Pegaste las instrucciones. Falta copiar la respuesta de Claude.');if(i<0)throw new Error('Ese texto no tiene el plan. Copia la respuesta completa de Claude.');
 const x=t.slice(i,f+1);for(const y of[x,x.replace(/[“”]/g,'"').replace(/\u00a0/g,' ').replace(/,\s*([}\]])/g,'$1')]){let r:unknown;try{r=JSON.parse(y)}catch{continue}return leerPlanPdf(r)}
 throw new Error('La respuesta está incompleta o cambiada. Pide a Claude que la repita completa y cópiala de nuevo.')}
