import {useEffect,useRef,useState} from 'react';import {KeyboardAvoidingView,Platform,ScrollView,StyleSheet,View,useWindowDimensions} from 'react-native';
import Animated,{FadeIn,FadeInDown,FadeOut,useReducedMotion} from 'react-native-reanimated';import {LinearGradient} from 'expo-linear-gradient';import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Boton,BotonIcono,Campo,Fila,Foto,Hoja,Logo,T,Toque} from '../ui/base.tsx';import {FirmaNexora} from '../ui/nexora.tsx';import {C,F,useTema} from '../ui/tema.tsx';import {acceso} from '../servicios/acceso.ts';import {cambiar} from '../estado/almacen.ts';import {Activar,CrearClub} from './Perfiles.tsx';
/* foto, disciplina, encuadre y acercamiento para que la persona siempre se vea */
const ESCENAS:[string,string,[number,number],number,string][]=[['nado','Natación',[38,72],1,'50% 50%'],['bici','Ciclismo',[33,60],1.15,'35% 75%'],['gym','Fuerza',[42,34],1.1,'45% 30%'],['correr','Running',[36,98],1.9,'36% 97%'],['calma','Recuperación',[38,30],1,'50% 50%']];
export function Acceso(){const[i,si]=useState(0),[correo,sc]=useState(''),[clave,sk]=useState(''),[ver,sv]=useState(false),[err,se]=useState<{c?:string;k?:string}>({}),[carga,sg]=useState(false),[hoja,sh]=useState<null|'club'|'clave'|'inv'>(null),[nota,sn]=useState('');const quieto=useReducedMotion(),{width,height}=useWindowDimensions(),in_=useSafeAreaInsets(),q=useTema(),r=useRef<any>(null),ancho=width>=860,bajo=height<700;
 useEffect(()=>{if(quieto)return;const t=setInterval(()=>si(x=>(x+1)%ESCENAS.length),5200);return()=>clearInterval(t)},[quieto]);
 const entrar=async()=>{const e={c:/^\S+@\S+\.\S+$/.test(correo.trim())?undefined:'Escribe un correo válido.',k:clave?undefined:'Escribe tu contraseña.'};se(e);if(e.c||e.k)return;sg(true);const x=await acceso.entrar(correo,clave);sg(false);if(!x.ok)return se({k:x.motivo});cambiar(()=>({cuenta:x.cuenta,rol:x.roles[0]!}))};
 const E=ESCENAS[i]!;
 return<View style={{flex:1,backgroundColor:C.fondo}}>
  <View style={ancho?{position:'absolute',left:'40%',right:0,top:0,bottom:0}:{position:'absolute',left:0,right:0,top:0,height:height*(bajo?.42:.49)}}><Animated.View key={i} entering={FadeIn.duration(900)} exiting={FadeOut.duration(900)} style={[StyleSheet.absoluteFill,{overflow:'hidden'}]}><Foto k={E[0]} pos={E[2]} s={{flex:1,transform:[{scale:E[3]}],transformOrigin:E[4]}}/></Animated.View>
   <LinearGradient colors={ancho?[C.fondo,'#080A0D00']:['#080A0D8C','#080A0D00','#080A0D00',C.fondo]} locations={ancho?[0,.5]:[0,.25,.5,1]} start={{x:0,y:0}} end={ancho?{x:1,y:0}:{x:0,y:1}} style={StyleSheet.absoluteFill}/></View>
  <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1}}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{flexGrow:1,justifyContent:'space-between',paddingTop:in_.top+18,paddingBottom:in_.bottom+18,paddingHorizontal:ancho?'6%':20,gap:24}}>
   <Fila s={{justifyContent:'space-between'}}><Fila g={10}><Logo s={30}/><View><T v="fuerte" s={{fontFamily:F.titulo,letterSpacing:-.2}}>VRC Training</T><T v="nota" c="#D5D9E0" s={{lineHeight:15}}>The Performance Ecosystem</T></View></Fila></Fila>
   <View style={{width:'100%',maxWidth:440,gap:bajo?12:16}}>
    <Animated.View key={'d'+i} entering={FadeIn.duration(500)}><Fila g={8}><View style={{width:22,height:3,backgroundColor:q.marca,transform:[{skewX:'-28deg'}]}}/><T v="nota" c="#D5D9E0">{E[1]}</T></Fila></Animated.View>
    <Animated.View entering={FadeInDown.duration(420)}><T v="portada" s={bajo||width<380?{fontSize:31,lineHeight:34}:undefined}>Tu rendimiento.{'\n'}Tu evolución.{'\n'}Tu siguiente nivel.</T></Animated.View>
    <Animated.View entering={FadeInDown.duration(420).delay(90)} style={{gap:12}}>
     <Campo t="Correo electrónico" i="mail" value={correo} onChangeText={x=>{sc(x);se({})}} error={err.c} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="username" returnKeyType="next" onSubmitEditing={()=>r.current?.focus()} placeholder="nombre@club.com"/>
     <Campo t="Contraseña" i="lock" value={clave} onChangeText={x=>{sk(x);se({})}} error={err.k} secureTextEntry={!ver} autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={entrar} placeholder="Tu contraseña" derecha={<BotonIcono i="eye" t={ver?'Ocultar contraseña':'Mostrar contraseña'} c={ver?C.texto:C.sec} al={()=>sv(!ver)}/>}/>
     <Boton t="Entrar" al={entrar} cargando={carga}/>
     <Fila s={{justifyContent:'space-between'}}><Toque onPress={()=>{sn('');sh('clave')}}><T v="nota" s={{fontFamily:F.ui3}}>Olvidé mi contraseña</T></Toque><Toque onPress={()=>sh('inv')}><T v="nota" s={{fontFamily:F.ui3}}>Tengo una invitación</T></Toque></Fila>
    </Animated.View>{acceso.vacio()?<Toque onPress={()=>sh('club')} s={{borderTopWidth:1,borderColor:C.linea,paddingTop:6}}><Fila s={{justifyContent:'space-between'}}><T v="nota" c="#C6CBD4">¿Administras el club?</T><T v="nota" s={{fontFamily:F.ui3}}>Crear mi club</T></Fila></Toque>:<T v="nota" c={C.sec}>El acceso es solo por invitación de tu club.</T>}
    <FirmaNexora/></View>
  </ScrollView></KeyboardAvoidingView>
  <Activar abierta={hoja==='inv'} cerrar={()=>sh(null)}/>
  <CrearClub abierta={hoja==='club'} cerrar={()=>sh(null)}/>
  <Hoja abierta={hoja==='clave'} cerrar={()=>sh(null)} t="Recuperar contraseña"><T c={C.sec}>Escribe el correo de tu cuenta.</T><Campo t="Correo electrónico" i="mail" value={correo} onChangeText={sc} autoCapitalize="none" keyboardType="email-address"/><Boton t="Continuar" al={async()=>sn((await acceso.recuperar(correo)).texto)}/>{nota?<T c={C.aviso}>{nota}</T>:null}</Hoja>
 </View>}
