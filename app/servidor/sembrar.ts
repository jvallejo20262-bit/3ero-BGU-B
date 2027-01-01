/* Carga personas FICTICIAS en un proyecto Supabase recién creado. La llave secreta se lee del entorno y no se guarda. */
import {createClient} from '@supabase/supabase-js';import {randomBytes} from 'node:crypto';
const url=process.env.SUPABASE_URL,llave=process.env.SUPABASE_SECRET_KEY;if(!url||!llave){console.error('Faltan SUPABASE_URL y SUPABASE_SECRET_KEY.');process.exit(1)}
const op={auth:{persistSession:false,autoRefreshToken:false}},raiz=createClient(url,llave,op),claves:Record<string,string>={};
const ok=<T,>(r:{data:T;error:{message:string}|null},t:string)=>{if(r.error)throw new Error(`${t}: ${r.error.message}`);return r.data as NonNullable<T>};
async function alta(correo:string,codigo:string){const password=randomBytes(12).toString('base64url');ok(await raiz.auth.admin.createUser({email:correo,password,email_confirm:true,user_metadata:{codigo}}),correo);claves[correo]=password;const c=createClient(url!,llave!,op);ok(await c.auth.signInWithPassword({email:correo,password}),correo);return c}
const adm=await alta('paula@demo.vrc',ok(await raiz.rpc('primer_admin',{p_club:'Club VRC',p_nombre:'Paula Herrera',p_correo:'paula@demo.vrc'}),'club') as string);
const club=(ok(await adm.rpc('mi_club'),'club') as any[])[0].club_id;
const crear=async(c:typeof raiz,p:Record<string,unknown>)=>ok(await c.rpc('crear_perfil',{p_club:club,...p}),String(p.p_correo)) as string;
const ent=await alta('andrea@demo.vrc',await crear(adm,{p_nombre:'Andrea Salas',p_correo:'andrea@demo.vrc',p_roles:['entrenador'],p_area:'Velocidad y fondo'}));
await alta('nutricion@demo.vrc',await crear(adm,{p_nombre:'Gabriel Mora',p_correo:'nutricion@demo.vrc',p_roles:['nutricionista'],p_area:'Nutrición deportiva'}));
await alta('mateo@demo.vrc',await crear(ent,{p_nombre:'Mateo Cárdenas',p_correo:'mateo@demo.vrc',p_roles:['deportista'],p_disciplina:'triatlon',p_nacimiento:'1999-04-12'}));
await alta('valentina@demo.vrc',await crear(ent,{p_nombre:'Valentina Ríos',p_correo:'valentina@demo.vrc',p_roles:['deportista'],p_disciplina:'atletismo',p_prueba:'400 m planos',p_nacimiento:'2010-06-20',p_representante:'representante@demo.vrc'}));
console.log('Listo. Guarda estas contraseñas, no se vuelven a mostrar:');console.table(claves);
