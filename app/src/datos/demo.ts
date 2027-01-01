/* Datos ficticios de la demostración. Solo se usan cuando no hay servidor configurado. */
import crudo from './semilla.json';import type {Atleta,Sesion,Rol,Plantilla} from '../dominio/tipos.ts';import {lunes,sumar,diaSemana,hoy} from '../dominio/fechas.ts';
/** Con servidor configurado la app arranca sin ningún dato de ejemplo. */
export const DEMO=!process.env.EXPO_PUBLIC_SUPABASE_URL;const si=<T,>(x:T[]):T[]=>DEMO?x:[];
export const ATLETAS=si(crudo as unknown as Atleta[]);
export type Cuenta={id:string;correo:string;nombre:string;roles:Rol[];atleta?:string;area:string};
export const CUENTAS:Cuenta[]=si<Cuenta>([{id:'d1',correo:'paula@demo.vrc',nombre:'Paula Herrera',roles:['admin'],area:'Administración del club'},{id:'u1',correo:'valentina@demo.vrc',nombre:'Valentina Ríos',roles:['deportista'],atleta:'a1',area:'Atletismo'},{id:'u2',correo:'mateo@demo.vrc',nombre:'Mateo Cárdenas',roles:['deportista'],atleta:'a2',area:'Triatlón'},{id:'u5',correo:'lucia@demo.vrc',nombre:'Lucía Paredes',roles:['deportista'],atleta:'a5',area:'Running'},{id:'p1',correo:'andrea@demo.vrc',nombre:'Andrea Salas',roles:['entrenador'],area:'Entrenadora de velocidad y fondo'},{id:'n1',correo:'nutricion@demo.vrc',nombre:'Gabriel Mora',roles:['nutricionista'],area:'Nutrición deportiva'}]);
export const CLAVE_DEMO='demo2027';
export const PROFES:Record<string,string>=!DEMO?{}:{p1:'Andrea Salas',p2:'Diego Paz',p3:'Marina León',p4:'Bruno Castro',n1:'Gabriel Mora'};
const H=hoy(),L=lunes(H),EV:[string,number][]=[['a1',45],['a2',96],['a3',60],['a4',75],['a5',80],['a6',52],['a7',88],['a8',66]];
export const EVENTO=Object.fromEntries(EV.map(([a,n])=>[a,sumar(H,n)]));
/* plan que se repite por semanas, desde 5 atrás hasta 3 adelante; el cumplimiento pasado es fijo y de ejemplo */
export const SESIONES:Sesion[]=ATLETAS.flatMap(a=>{const P=[...a.plan],nada=!P[diaSemana(H)];if(nada&&a.id==='a1')P[diaSemana(H)]=P.find(Boolean)??null;
 return Array.from({length:63},(_,i)=>{const fecha=sumar(L,i-35),p=P[i%7] as Plantilla|null;if(!p)return null;const k=(i*7+a.semilla*3)%11,fallo=k===0||(a.id==='a4'&&i>32&&k<5),s:Sesion={...p,id:`${a.id}-${fecha}`,atleta:a.id,fecha};if(fecha<H&&!fallo){const f=k===5?.68:1;s.real={min:Math.round(p.min*f),km:+(p.km*f).toFixed(1),rpe:Math.min(10,p.rpe+(k===3?1:0)),origen:'ejemplo'}}return s}).filter((s):s is Sesion=>!!s)});
export const MOMENTOS=['Desayuno','Media mañana','Almuerzo','Media tarde','Cena'];
export const PUBLICACIONES=si([{id:'b1',autor:'Andrea Salas',rol:'Entrenadora',dias:0,foto:'pista',tipo:'Evento',texto:'El sábado entrenamos juntos en la pista a las 07:00. Traigan agua y capa ligera.',likes:6},{id:'b2',autor:'Gabriel Mora',rol:'Nutricionista',dias:1,foto:'frutas',tipo:'Consejo',texto:'Antes de una sesión larga come algo que ya conozcas. El día de la competencia no es para probar.',likes:9},{id:'b3',autor:'Andrea Salas',rol:'Entrenadora',dias:3,foto:'lago',tipo:'Comunicado',texto:'Ya está listo el calendario de competencias del trimestre. Revisa tu fecha con tu entrenador.',likes:4}]);
