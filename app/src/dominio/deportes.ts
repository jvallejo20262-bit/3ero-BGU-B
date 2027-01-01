/* Un deporte es una ficha. Para agregar uno se añade aquí: ninguna pantalla pregunta por un deporte concreto. */
export type Metrica='duracion'|'distancia'|'metros'|'ritmo'|'potencia'|'series'|'ejercicios'|'esfuerzo';
export type Deporte={nombre:string;icono:string;fotos:string[];metricas:Metrica[];distancia:'km'|'m'|null;objetivo:string};
export const DEPORTES:Record<string,Deporte>={
 running:{nombre:'Running',icono:'run',fotos:['correr','camino'],metricas:['duracion','distancia','ritmo','esfuerzo'],distancia:'km',objetivo:'Ritmo objetivo'},
 trail:{nombre:'Trail running',icono:'trail',fotos:['ruta','camino'],metricas:['duracion','distancia','esfuerzo'],distancia:'km',objetivo:'Ritmo objetivo'},
 atletismo:{nombre:'Atletismo',icono:'track',fotos:['pista','correr'],metricas:['duracion','distancia','ritmo','esfuerzo'],distancia:'km',objetivo:'Ritmo objetivo'},
 ciclismo:{nombre:'Ciclismo',icono:'bike',fotos:['bici','ruta'],metricas:['duracion','distancia','potencia','esfuerzo'],distancia:'km',objetivo:'Potencia objetivo'},
 natacion:{nombre:'Natación',icono:'swim',fotos:['nado','agua'],metricas:['duracion','metros','ritmo','esfuerzo'],distancia:'m',objetivo:'Ritmo objetivo'},
 triatlon:{nombre:'Triatlón',icono:'sync',fotos:['lago','bici'],metricas:['duracion','distancia','potencia','esfuerzo'],distancia:'km',objetivo:'Objetivo'},
 fuerza:{nombre:'Fuerza',icono:'ent',fotos:['gym','discos'],metricas:['duracion','ejercicios','series','esfuerzo'],distancia:null,objetivo:'Carga'},
 funcional:{nombre:'Funcional',icono:'bolt',fotos:['discos','gym'],metricas:['duracion','ejercicios','series','esfuerzo'],distancia:null,objetivo:'Carga'}};
export const deporte=(k:string)=>DEPORTES[k]??DEPORTES.funcional!;
export const PROPOSITO:Record<string,string>={Fuerza:'Ganar fuerza con técnica estable',Velocidad:'Moverte rápido y llegar fresco a cada serie',Resistencia:'Construir base aeróbica a ritmo cómodo',Umbral:'Sostener un esfuerzo fuerte y parejo','Técnica':'Mejorar el gesto sin buscar velocidad',Cardio:'Mejorar tu capacidad cardiovascular','Recuperación':'Soltar el cuerpo y asimilar lo entrenado'};
