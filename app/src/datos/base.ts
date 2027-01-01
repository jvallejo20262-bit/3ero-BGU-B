/* Contenido general de la app. Aquí no hay personas, cuentas ni registros. */
import crudo from './biblioteca.json';import type {Comida,Plantilla,Rol} from '../dominio/tipos.ts';
export type Cuenta={id:string;correo:string;nombre:string;roles:Rol[];atleta?:string;area:string};
/** Sesiones y recetas para empezar un plan. Sin ritmos ni potencias: esos los pone el entrenador para cada persona. */
export const SESIONES_BASE=crudo.sesiones as Plantilla[],RECETAS_BASE=crudo.recetas as Comida[];
export const MOMENTOS=['Desayuno','Media mañana','Almuerzo','Media tarde','Cena'];
