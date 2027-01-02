import {createContext,useContext,type ReactNode} from 'react';import {Platform,type TextStyle} from 'react-native';import {legible,tinta,mezcla} from '../dominio/color.ts';import {useEstado} from '../estado/almacen.ts';
/* Fuente única de estilo. Ninguna pantalla escribe colores ni tamaños sueltos. */
export const C={fondo:'#070809',fondo2:'#0F1012',sup:'#17191C',sup2:'#24272B',linea:'#2D3035',gris:'#4D5259',vrc:'#FF572E',bien:'#B7F36B',info:'#6195FF',aviso:'#FFB547',alerta:'#FF5252',texto:'#F6F7FA',sec:'#A4A8AE',negro:'#070809'};
/* gráficas: comprobados juntos sobre C.sup, también con daltonismo */
export const G={cond:'#6195FF',fat:'#E0609A',forma:'#C98A1E',carrera:'#FF572E',bici:'#3F86E8',nado:'#1FA88A',otro:'#9A7BE0'};
export const E={xs:4,s:8,m:12,l:16,xl:24,xxl:32},R={s:8,m:14,l:22},ms={toque:150,cambio:260,celebra:900};
export const F={titulo:'SpaceGrotesk_700Bold',titulo2:'SpaceGrotesk_600SemiBold',ui:'Inter_400Regular',ui2:'Inter_500Medium',ui3:'Inter_600SemiBold',num:'BarlowCondensed_600SemiBold'};
export const V={portada:{fontFamily:F.titulo,fontSize:36,lineHeight:39,letterSpacing:-1.2},titulo:{fontFamily:F.titulo,fontSize:25,lineHeight:30,letterSpacing:-.7},seccion:{fontFamily:F.titulo2,fontSize:18,lineHeight:23,letterSpacing:-.3},fuerte:{fontFamily:F.ui3,fontSize:15,lineHeight:21},cuerpo:{fontFamily:F.ui,fontSize:15,lineHeight:22},nota:{fontFamily:F.ui2,fontSize:13,lineHeight:18},num:{fontFamily:F.num,fontSize:24,lineHeight:27},gigante:{fontFamily:F.num,fontSize:52,lineHeight:52,letterSpacing:-.5}} satisfies Record<string,TextStyle>;
export type Variante=keyof typeof V;
type Tema={marca:string;tinta:string;suave:string};const X=createContext<Tema>({marca:C.vrc,tinta:C.negro,suave:'#2A1B17'});
export function Tema({children}:{children:ReactNode}){const m=legible(useEstado().club.color,C.sup);return<X.Provider value={{marca:m,tinta:tinta(m),suave:mezcla(C.fondo2,m,.16)}}>{children}</X.Provider>}
export const useTema=()=>useContext(X);export const web=Platform.OS==='web';
