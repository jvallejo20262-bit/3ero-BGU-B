export type Rol='admin'|'entrenador'|'nutricionista'|'deportista';
export type Fase=0|1|2|3; // calentamiento, principal, vuelta a la calma, recuperación entre series
export type Bloque={nombre:string;series:string;intensidad:string;descanso:string;nota:string;fase:number;min:number;zona:number;objetivo:string;/** solo triatlón: disciplina del tramo */dep?:'bici'|'carrera'|'nado';metas?:Meta[]};
export type TipoMeta='vatios'|'ritmo'|'pulso'|'cadencia';
/** de–a en W, ppm, rpm o segundos (por km o por 100 m); con pct, en % del umbral. a=0: un solo valor */
export type Meta={t:TipoMeta;de:number;a:number;pct?:boolean};
/** ftp en W, pulso en ppm, carrera en s/km, css en s/100 m */
export type Umbrales={ftp?:number;pulso?:number;carrera?:number;css?:number};
export type Plantilla={nombre:string;tipo:string;deporte:string;min:number;km:number;rpe:number;/** carga fijada a mano */tss?:number;bloques:Bloque[]};
export type Real={min:number;km:number;rpe:number;/** el que da el reloj o la plataforma, si la persona lo anota */tss?:number;/** calculado con umbrales estimados */est?:boolean;origen:'manual'|'ejemplo'|'archivo'};
export type Sesion=Plantilla&{id:string;atleta:string;fecha:string;real?:Real};
export type Comida={nombre:string;ingredientes:string[];kcal:number;p:number;c:number;g:number;foto:string|null;/** preparación u otras opciones */nota?:string;/** valores calculados por la IA al leer un PDF */estimado?:boolean};
export type Clave='sueno'|'pulso'|'vfc'|'energia'|'estres'|'fatiga';
export type Atleta={id:string;nombre:string;edad:number;deporte:string;prueba:string;meta:string;evento:string;alergias:string[];entrenador:string;agua:number;aguaHoy:number;dolor:{zona:string;nivel:number|null};historial:Record<Clave,number[]>;objetivo:{nombre:string;desde:number;hoy:number;hasta:number;unidad:string;tipo:string};macros:{p:number;c:number;g:number};plan:(Plantilla|null)[];comidas:Comida[][];semilla:number;nuevo?:boolean;representante?:string};
export type Bienestar={energia:number;estres:number;dolor:number;zona:string;/** horas */sueno?:number;/** cansancio muscular, 1 a 10 */fatiga?:number;/** en reposo */pulso?:number;/** ms */vfc?:number};
/** Lo que comió. momento: 0 a 4, como el plan, o null. fuera: no estaba en el plan */
export type Registro={fecha:string;hora:string;momento:number|null;texto:string;img?:string;kcal?:number;p?:number;c?:number;g?:number;fuera:boolean};
export type Medida='peso'|'grasa'|'musculo'|'cintura'|'cadera'|'brazo'|'muslo';
export type Cuerpo=Partial<Record<Medida,number>>&{fecha:string;por?:'deportista'|'nutricionista'};
/** Lo escribe una persona; nombre y hora los pone el servidor. */
export type Comentario={texto:string;de?:string;uid?:string;cuando?:string};
export type Carrera={nombre:string;fecha:string;deporte:string;/** km */km:number;prioridad:'A'|'B'|'C';lugar:string;meta:string;estrategia:string;equipo:{t:string;ok:boolean}[];resultado?:{seg:number;puesto:string;nota:string}};
export type Objetivo={nombre:string;medida:'km'|'min'|'sesiones'|'libre';deporte:string;hasta:number;desde:string;fin:string;hecho?:boolean};
export type Ejercicio={nombre:string;deporte:string;zona:string;equipo:string;pasos:string[];series:string;descanso:string;cuidado?:string;video?:string;imagenes?:string[];autor?:string;uid?:string};
