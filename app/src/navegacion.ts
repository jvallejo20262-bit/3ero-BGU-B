import {createNavigationContainerRef,useNavigation} from '@react-navigation/native';import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
export type Rutas={Acceso:undefined;Atleta:undefined;Entrenador:undefined;Nutricionista:undefined;Admin:undefined;Sesion:{id:string};Mensajes:{atleta?:string};Cuenta:undefined;Conexiones:undefined;Ficha:{atleta:string};Planificar:{atleta:string;dia?:string};Menu:{atleta:string}};
export const nav=createNavigationContainerRef<Rutas>();export const useNav=()=>useNavigation<NativeStackNavigationProp<Rutas>>();
