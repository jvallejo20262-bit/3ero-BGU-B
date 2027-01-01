-- VRC Training 2.0 · esquema inicial. Desplegado en Supabase el 2027-01-01. Los cambios van en una migración nueva.
-- Regla general: toda fila de un club lleva club_id y el servidor decide quién la ve (RLS).
-- Fechas de calendario en `date`; instantes en `timestamptz`; distancias en metros; duraciones en segundos.
create type rol as enum ('superadmin','admin','entrenador','nutricionista','deportista');
create type origen as enum ('manual','gps','archivo','garmin','strava','apple','health_connect','coros','polar','suunto');

-- ───── identidad y clubes ─────
create table usuarios(id uuid primary key references auth.users(id) on delete cascade, nombre text not null check(length(nombre) between 1 and 80), foto text, nacimiento date, idioma text not null default 'es', zona text not null default 'America/Guayaquil', unidades text not null default 'metrico' check(unidades in('metrico','imperial')), es_superadmin boolean not null default false, creado timestamptz not null default now());
create table clubes(id uuid primary key default gen_random_uuid(), nombre text not null check(length(nombre) between 1 and 60), logo text, portada text, color text not null default '#FF572E' check(color ~ '^#[0-9A-Fa-f]{6}$'), activo boolean not null default true, creado timestamptz not null default now());
create table membresias(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, usuario_id uuid not null references usuarios(id) on delete cascade, rol rol not null check(rol<>'superadmin'), activa boolean not null default true, creado timestamptz not null default now(), unique(club_id,usuario_id,rol));
create table invitaciones(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, correo text not null, rol rol not null check(rol<>'superadmin'), token_hash text not null unique, vence timestamptz not null default now()+interval '72 hours', usada timestamptz, creada_por uuid not null references usuarios(id), atleta_id uuid, creado timestamptz not null default now());
create table disciplinas(id text primary key, nombre text not null, config jsonb not null default '{}');
create table club_disciplinas(club_id uuid references clubes(id) on delete cascade, disciplina_id text references disciplinas(id), primary key(club_id,disciplina_id));

-- ───── deportistas y asignaciones ─────
create table atletas(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, usuario_id uuid references usuarios(id) on delete set null, nombre text not null, disciplina_id text references disciplinas(id), prueba text, alergias text[] not null default '{}', zonas jsonb not null default '{}', creado timestamptz not null default now(), unique(club_id,id), unique(club_id,usuario_id));
alter table invitaciones add foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade;
create table asignaciones(club_id uuid not null, atleta_id uuid not null, profesional_id uuid not null references usuarios(id) on delete cascade, area rol not null check(area in('entrenador','nutricionista')), primary key(atleta_id,profesional_id,area), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table grupos(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, nombre text not null, unique(club_id,id));
create table grupo_atletas(club_id uuid not null, grupo_id uuid not null, atleta_id uuid not null, primary key(grupo_id,atleta_id), foreign key(club_id,grupo_id) references grupos(club_id,id) on delete cascade, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
-- el deportista decide qué comparte más allá de lo imprescindible
create table consentimientos(club_id uuid not null, atleta_id uuid not null, tema text not null check(tema in('datos_salud','calendario_a_nutricion','composicion_a_entrenador','recorridos_a_club','ia')), aceptado boolean not null, por uuid not null references usuarios(id), fecha timestamptz not null default now(), primary key(atleta_id,tema), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);

-- ───── entrenamiento ─────
create table ejercicios(id uuid primary key default gen_random_uuid(), club_id uuid references clubes(id) on delete cascade, nombre text not null, disciplina_id text references disciplinas(id), video text, pasos text[]);
create table plantillas(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, autor_id uuid not null references usuarios(id), nombre text not null, contenido jsonb not null);
create table sesiones(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, fecha date not null, disciplina_id text not null references disciplinas(id), nombre text not null, tipo text not null, seg int not null check(seg between 60 and 86400), metros int check(metros>=0), rpe smallint check(rpe between 1 and 10), nota text, estado text not null default 'publicada' check(estado in('borrador','publicada','cancelada')), autor_id uuid not null references usuarios(id), creado timestamptz not null default now(), unique(club_id,id), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table bloques(id uuid primary key default gen_random_uuid(), club_id uuid not null, sesion_id uuid not null, orden smallint not null, fase text not null check(fase in('calentamiento','principal','recuperacion','calma')), ejercicio_id uuid references ejercicios(id), nombre text not null, repeticiones smallint, seg int, metros int, descanso_seg int, zona smallint check(zona between 1 and 7), objetivo jsonb, nota text, unique(sesion_id,orden), foreign key(club_id,sesion_id) references sesiones(club_id,id) on delete cascade);
create table actividades(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, sesion_id uuid, disciplina_id text not null references disciplinas(id), inicio timestamptz not null, seg int not null check(seg>0), metros int check(metros>=0), desnivel int, potencia int, pulso smallint check(pulso between 25 and 250), rpe smallint check(rpe between 1 and 10), nota text, origen origen not null, origen_id text, duplicada_de uuid references actividades(id) on delete set null, recorrido_privado boolean not null default true, unique(club_id,id), unique(atleta_id,origen,origen_id), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade, foreign key(club_id,sesion_id) references sesiones(club_id,id));
create table recorridos(actividad_id uuid primary key, club_id uuid not null, atleta_id uuid not null, puntos jsonb not null, foreign key(club_id,actividad_id) references actividades(club_id,id) on delete cascade, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table objetivos(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, nombre text not null, desde numeric, hoy numeric, hasta numeric, unidad text, fecha date, competencia boolean not null default false, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);

-- ───── salud ─────
create table metricas(id bigint generated always as identity primary key, club_id uuid not null, atleta_id uuid not null, clave text not null check(clave in('sueno_min','pulso_reposo','vfc_ms')), fecha date not null, valor numeric not null, origen origen not null, unique(atleta_id,clave,fecha,origen), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table bienestar(club_id uuid not null, atleta_id uuid not null, fecha date not null, energia smallint check(energia between 1 and 10), estres smallint check(estres between 1 and 10), dolor smallint check(dolor between 0 and 10), dolor_zona text, nota text, primary key(atleta_id,fecha), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table composicion(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, fecha date not null, peso_kg numeric check(peso_kg between 20 and 300), grasa_pct numeric check(grasa_pct between 2 and 70), musculo_kg numeric, medidas jsonb, metodo text not null, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);

-- ───── nutrición ─────
create table alimentos(id uuid primary key default gen_random_uuid(), club_id uuid references clubes(id) on delete cascade, nombre text not null, por_100g jsonb not null, alergenos text[] not null default '{}', fuente text not null);
create table recetas(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, nombre text not null, foto text, porciones smallint not null default 1, minutos smallint, pasos text[] not null default '{}', ingredientes jsonb not null default '[]', alergenos text[] not null default '{}', alternativas jsonb not null default '[]', autor_id uuid not null references usuarios(id));
create table planes_nutricion(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, desde date not null, hasta date not null check(hasta>=desde), metas jsonb not null default '{}', comidas jsonb not null default '[]', nota text, version int not null default 1, autor_id uuid not null references usuarios(id), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table comidas_registradas(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, fecha date not null, momento text not null, cumplida boolean, foto text, descripcion text, estimacion jsonb, confirmada boolean not null default false, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table hidratacion(club_id uuid not null, atleta_id uuid not null, fecha date not null, ml int not null check(ml between 0 and 15000), primary key(atleta_id,fecha), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);

-- ───── comunidad, retos y mensajes ─────
create table publicaciones(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, autor_id uuid not null references usuarios(id), tipo text not null check(tipo in('comunicado','foto','video','evento','reto')), texto text not null, archivos text[] not null default '{}', evento_fecha timestamptz, creado timestamptz not null default now(), unique(club_id,id));
create table comentarios(id uuid primary key default gen_random_uuid(), club_id uuid not null, publicacion_id uuid not null, autor_id uuid not null references usuarios(id), texto text not null check(length(texto) between 1 and 1000), oculto boolean not null default false, creado timestamptz not null default now(), foreign key(club_id,publicacion_id) references publicaciones(club_id,id) on delete cascade);
create table reacciones(club_id uuid not null, publicacion_id uuid not null, autor_id uuid not null references usuarios(id) on delete cascade, primary key(publicacion_id,autor_id), foreign key(club_id,publicacion_id) references publicaciones(club_id,id) on delete cascade);
create table reportes(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, autor_id uuid not null references usuarios(id), publicacion_id uuid references publicaciones(id) on delete cascade, comentario_id uuid references comentarios(id) on delete cascade, motivo text not null, resuelto boolean not null default false);
create table retos(id uuid primary key default gen_random_uuid(), club_id uuid not null references clubes(id) on delete cascade, nombre text not null, criterio jsonb not null, desde date not null, hasta date not null, grupal boolean not null default false, unique(club_id,id));
create table reto_participantes(club_id uuid not null, reto_id uuid not null, atleta_id uuid not null, primary key(reto_id,atleta_id), foreign key(club_id,reto_id) references retos(club_id,id) on delete cascade, foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table logros(club_id uuid not null, atleta_id uuid not null, clave text not null, fecha date not null, primary key(atleta_id,clave), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table mensajes(id uuid primary key default gen_random_uuid(), club_id uuid not null, atleta_id uuid not null, area rol not null check(area in('entrenador','nutricionista')), autor_id uuid not null references usuarios(id), texto text not null check(length(texto) between 1 and 4000), adjuntos text[] not null default '{}', leido timestamptz, creado timestamptz not null default now(), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table notificaciones(id uuid primary key default gen_random_uuid(), usuario_id uuid not null references usuarios(id) on delete cascade, club_id uuid not null references clubes(id) on delete cascade, tipo text not null, texto text not null, clave text, leida timestamptz, creado timestamptz not null default now(), unique(usuario_id,clave));
create table preferencias(usuario_id uuid primary key references usuarios(id) on delete cascade, avisos jsonb not null default '{}', privacidad jsonb not null default '{}');

-- ───── integraciones y auditoría ─────
-- las credenciales de proveedores NO están aquí: viven cifradas en un esquema que la app no puede leer
create table conexiones(id uuid primary key default gen_random_uuid(), usuario_id uuid not null references usuarios(id) on delete cascade, proveedor origen not null, estado text not null check(estado in('conectada','vencida','error','desconectada')), permisos text[] not null default '{}', ultima timestamptz, error text, unique(usuario_id,proveedor));
create schema privado;
create table privado.credenciales(conexion_id uuid primary key references conexiones(id) on delete cascade, cifrado bytea not null, vence timestamptz);
create table auditoria(id bigint generated always as identity primary key, club_id uuid, usuario_id uuid, tabla text not null, accion text not null, fila text, fecha timestamptz not null default now());

create index on sesiones(atleta_id,fecha); create index on actividades(atleta_id,inicio); create index on metricas(atleta_id,fecha); create index on comidas_registradas(atleta_id,fecha); create index on mensajes(atleta_id,area,creado); create index on publicaciones(club_id,creado); create index on membresias(usuario_id);

-- ───── quién puede qué ─────
create function es_super() returns boolean language sql stable security definer set search_path=public as $$ select coalesce((select es_superadmin from usuarios where id=auth.uid()),false) $$;
create function rol_en(c uuid, variadic r rol[]) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from membresias m join clubes k on k.id=m.club_id where m.club_id=c and m.usuario_id=auth.uid() and m.activa and k.activo and m.rol=any(r)) $$;
create function miembro(c uuid) returns boolean language sql stable security definer set search_path=public as $$ select rol_en(c,'admin','entrenador','nutricionista','deportista') $$;
create function soy(a uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from atletas t where t.id=a and t.usuario_id=auth.uid() and rol_en(t.club_id,'deportista')) $$;
-- el vínculo solo vale mientras la persona conserve ese rol en el club
create function atiendo(a uuid, r rol) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from asignaciones s where s.atleta_id=a and s.area=r and s.profesional_id=auth.uid() and rol_en(s.club_id,r)) $$;
create function acepta(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select coalesce((select aceptado from consentimientos where atleta_id=a and tema=t),false) $$;

do $$ declare t text; begin
 for t in select tablename from pg_tables where schemaname='public' loop execute format('alter table %I enable row level security',t); end loop;
 -- datos que el deportista escribe y su profesional solo lee
 foreach t in array array['actividades','metricas','bienestar'] loop
  execute format('create policy propio on %I for all using(soy(atleta_id)) with check(soy(atleta_id))',t);
  execute format('create policy entrenador on %I for select using(atiendo(atleta_id,''entrenador''))',t); end loop;
 foreach t in array array['comidas_registradas','hidratacion'] loop
  execute format('create policy propio on %I for all using(soy(atleta_id)) with check(soy(atleta_id))',t);
  execute format('create policy nutricionista on %I for select using(atiendo(atleta_id,''nutricionista''))',t); end loop;
 -- catálogos del club
 foreach t in array array['plantillas','ejercicios'] loop execute format('create policy leer on %I for select using(club_id is null or miembro(club_id))',t); execute format('create policy editar on %I for all using(rol_en(club_id,''entrenador'')) with check(rol_en(club_id,''entrenador''))',t); end loop;
 foreach t in array array['alimentos','recetas'] loop execute format('create policy leer on %I for select using(club_id is null or miembro(club_id))',t); execute format('create policy editar on %I for all using(rol_en(club_id,''nutricionista'')) with check(rol_en(club_id,''nutricionista''))',t); end loop;
end $$;

create policy ver on usuarios for select using(id=auth.uid() or es_super() or exists(select 1 from membresias m where m.usuario_id=usuarios.id and (rol_en(m.club_id,'admin') or (m.rol<>'deportista' and miembro(m.club_id)))));
create policy editar on usuarios for update using(id=auth.uid()) with check(id=auth.uid());
create policy ver on clubes for select using(miembro(id) or es_super());
create policy crear on clubes for insert with check(es_super());
create policy editar on clubes for update using(rol_en(id,'admin') or es_super());
create policy ver on membresias for select using(usuario_id=auth.uid() or rol_en(club_id,'admin','entrenador','nutricionista') or es_super());
create policy gestionar on membresias for all using(rol_en(club_id,'admin') or es_super()) with check(rol_en(club_id,'admin') or es_super());
create policy gestionar on invitaciones for select using(rol_en(club_id,'admin') or creada_por=auth.uid());
create policy ver on disciplinas for select using(true);
create policy ver on club_disciplinas for select using(miembro(club_id));
create policy editar on club_disciplinas for all using(rol_en(club_id,'admin')) with check(rol_en(club_id,'admin'));
create policy ver on atletas for select using(soy(id) or rol_en(club_id,'admin') or atiendo(id,'entrenador') or atiendo(id,'nutricionista'));
create policy crear on atletas for insert with check(rol_en(club_id,'admin','entrenador','nutricionista') and usuario_id is null);
create policy editar on atletas for update using(rol_en(club_id,'admin') or atiendo(id,'entrenador'));
create policy ver on asignaciones for select using(soy(atleta_id) or profesional_id=auth.uid() or rol_en(club_id,'admin'));
create policy editar on asignaciones for all using(rol_en(club_id,'admin')) with check(rol_en(club_id,'admin') and exists(select 1 from membresias m where m.club_id=asignaciones.club_id and m.usuario_id=profesional_id and m.rol=area and m.activa));
create policy ver on grupos for select using(miembro(club_id));
create policy editar on grupos for all using(rol_en(club_id,'admin','entrenador')) with check(rol_en(club_id,'admin','entrenador'));
create policy ver on grupo_atletas for select using(soy(atleta_id) or rol_en(club_id,'admin','entrenador','nutricionista'));
create policy editar on grupo_atletas for all using(rol_en(club_id,'admin','entrenador')) with check(rol_en(club_id,'admin','entrenador'));
create policy propio on consentimientos for all using(soy(atleta_id)) with check(soy(atleta_id) and por=auth.uid());
create policy ver on consentimientos for select using(atiendo(atleta_id,'entrenador') or atiendo(atleta_id,'nutricionista'));
create policy ver on sesiones for select using((soy(atleta_id) and estado<>'borrador') or atiendo(atleta_id,'entrenador') or (atiendo(atleta_id,'nutricionista') and estado='publicada' and acepta(atleta_id,'calendario_a_nutricion')));
create policy editar on sesiones for all using(atiendo(atleta_id,'entrenador')) with check(atiendo(atleta_id,'entrenador') and autor_id=auth.uid());
create policy ver on bloques for select using(exists(select 1 from sesiones s where s.id=sesion_id));
create policy editar on bloques for all using(exists(select 1 from sesiones s where s.id=sesion_id and atiendo(s.atleta_id,'entrenador'))) with check(exists(select 1 from sesiones s where s.id=sesion_id and atiendo(s.atleta_id,'entrenador')));
create policy propio on recorridos for all using(soy(atleta_id)) with check(soy(atleta_id));
create policy entrenador on recorridos for select using(atiendo(atleta_id,'entrenador') and exists(select 1 from actividades a where a.id=actividad_id and not a.recorrido_privado));
create policy propio on objetivos for all using(soy(atleta_id)) with check(soy(atleta_id));
create policy entrenador on objetivos for all using(atiendo(atleta_id,'entrenador')) with check(atiendo(atleta_id,'entrenador'));
-- composición corporal: nunca visible para el club ni para el administrador
create policy propio on composicion for all using(soy(atleta_id)) with check(soy(atleta_id));
create policy nutricionista on composicion for all using(atiendo(atleta_id,'nutricionista')) with check(atiendo(atleta_id,'nutricionista'));
create policy entrenador on composicion for select using(atiendo(atleta_id,'entrenador') and acepta(atleta_id,'composicion_a_entrenador'));
create policy ver on planes_nutricion for select using(soy(atleta_id));
create policy nutricionista on planes_nutricion for all using(atiendo(atleta_id,'nutricionista')) with check(atiendo(atleta_id,'nutricionista') and autor_id=auth.uid());
create policy ver on publicaciones for select using(miembro(club_id));
create policy crear on publicaciones for insert with check(autor_id=auth.uid() and rol_en(club_id,'admin','entrenador','nutricionista'));
create policy borrar on publicaciones for delete using(autor_id=auth.uid() or rol_en(club_id,'admin'));
create policy ver on comentarios for select using(miembro(club_id) and (not oculto or autor_id=auth.uid() or rol_en(club_id,'admin')));
create policy crear on comentarios for insert with check(autor_id=auth.uid() and miembro(club_id) and not oculto);
create policy moderar on comentarios for update using(rol_en(club_id,'admin')) with check(rol_en(club_id,'admin'));
create policy borrar on comentarios for delete using(autor_id=auth.uid() or rol_en(club_id,'admin'));
create policy ver on reacciones for select using(miembro(club_id));
create policy propio on reacciones for all using(autor_id=auth.uid()) with check(autor_id=auth.uid() and miembro(club_id));
create policy crear on reportes for insert with check(autor_id=auth.uid() and miembro(club_id));
create policy gestionar on reportes for all using(rol_en(club_id,'admin')) with check(rol_en(club_id,'admin'));
create policy ver on retos for select using(miembro(club_id));
create policy editar on retos for all using(rol_en(club_id,'admin','entrenador')) with check(rol_en(club_id,'admin','entrenador'));
create policy ver on reto_participantes for select using(miembro(club_id));
create policy propio on reto_participantes for all using(soy(atleta_id)) with check(soy(atleta_id));
create policy ver on logros for select using(soy(atleta_id) or atiendo(atleta_id,'entrenador'));
create policy ver on mensajes for select using(soy(atleta_id) or atiendo(atleta_id,area));
create policy crear on mensajes for insert with check(autor_id=auth.uid() and (soy(atleta_id) or atiendo(atleta_id,area)));
create policy propio on notificaciones for select using(usuario_id=auth.uid());
create policy propio on preferencias for all using(usuario_id=auth.uid()) with check(usuario_id=auth.uid());
create policy propio on conexiones for select using(usuario_id=auth.uid());
create policy ver on auditoria for select using(rol_en(club_id,'admin') or es_super());

-- nadie puede darse privilegios ni cambiar columnas que no le tocan
revoke all on all tables in schema public from anon, authenticated;
grant select,insert,update,delete on all tables in schema public to authenticated;
revoke insert,update,delete on usuarios,auditoria,logros,notificaciones,conexiones,invitaciones,disciplinas from authenticated;
grant update(nombre,foto,nacimiento,idioma,zona,unidades) on usuarios to authenticated;
revoke update on atletas,mensajes,clubes,comentarios from authenticated;
grant update(nombre,disciplina_id,prueba,alergias,zonas) on atletas to authenticated;
grant update(nombre,logo,portada,color) on clubes to authenticated;
grant update(oculto) on comentarios to authenticated;
revoke all on schema privado from public, anon, authenticated;

-- ───── invitaciones: el token solo se muestra una vez y se guarda su huella ─────
create function invitar(c uuid, mail text, r rol, atleta uuid default null) returns text language plpgsql security definer set search_path=public as $$
declare tk text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''); begin
 if not (rol_en(c,'admin') or (r='deportista' and rol_en(c,'entrenador','nutricionista'))) then raise exception 'No tienes permiso para invitar con ese rol'; end if;
 if atleta is not null and not exists(select 1 from atletas where id=atleta and club_id=c and usuario_id is null and (rol_en(c,'admin') or atiendo(id,'entrenador') or atiendo(id,'nutricionista'))) then raise exception 'Ese deportista no se puede vincular'; end if;
 insert into invitaciones(club_id,correo,rol,token_hash,creada_por,atleta_id) values(c,lower(trim(mail)),r,encode(sha256(tk::bytea),'hex'),auth.uid(),atleta); return tk; end $$;
create function aceptar_invitacion(tk text) returns uuid language plpgsql security definer set search_path=public as $$
declare i invitaciones; begin
 select * into i from invitaciones where token_hash=encode(sha256(tk::bytea),'hex') and usada is null and vence>now() for update;
 if i.id is null or i.correo<>(select lower(email) from auth.users where id=auth.uid()) then raise exception 'La invitación no es válida o venció'; end if;
 update invitaciones set usada=now() where id=i.id;
 insert into membresias(club_id,usuario_id,rol) values(i.club_id,auth.uid(),i.rol) on conflict do nothing;
 if i.rol='deportista' then
  -- si ya tiene perfil en el club se reutiliza: nunca se duplica
  if not exists(select 1 from atletas where club_id=i.club_id and usuario_id=auth.uid()) then
   if i.atleta_id is not null then update atletas set usuario_id=auth.uid() where id=i.atleta_id and usuario_id is null;
   else insert into atletas(club_id,usuario_id,nombre) select i.club_id,id,nombre from usuarios where id=auth.uid(); end if; end if;
  insert into asignaciones(club_id,atleta_id,profesional_id,area) select i.club_id,a.id,i.creada_por,m.rol from atletas a join membresias m on m.club_id=i.club_id and m.usuario_id=i.creada_por and m.rol in('entrenador','nutricionista') where a.club_id=i.club_id and a.usuario_id=auth.uid() on conflict do nothing;
 end if; return i.club_id; end $$;
-- crear un deportista deja asignado a quien lo crea
create function vincular_creador() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into asignaciones select new.club_id,new.id,auth.uid(),m.rol from membresias m where m.club_id=new.club_id and m.usuario_id=auth.uid() and m.activa and m.rol in('entrenador','nutricionista'); return new; end $$;
create trigger vincular after insert on atletas for each row when (auth.uid() is not null) execute function vincular_creador();
create function marcar_leidos(a uuid, r rol) returns void language sql security definer set search_path=public as $$ update mensajes set leido=now() where atleta_id=a and area=r and leido is null and autor_id<>auth.uid() and (soy(a) or atiendo(a,r)) $$;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;

create function auditar() returns trigger language plpgsql security definer set search_path=public as $$ declare f jsonb:=to_jsonb(coalesce(new,old)); begin
 insert into auditoria(club_id,usuario_id,tabla,accion,fila) values((f->>'club_id')::uuid,auth.uid(),tg_table_name,tg_op,coalesce(f->>'id',f->>'atleta_id')); return null; end $$;
do $$ declare t text; begin foreach t in array array['membresias','asignaciones','invitaciones','sesiones','planes_nutricion','composicion','consentimientos'] loop execute format('create trigger auditar after insert or update or delete on %I for each row execute function auditar()',t); end loop; end $$;

insert into disciplinas(id,nombre) values('running','Running'),('trail','Trail running'),('ciclismo','Ciclismo'),('natacion','Natación'),('triatlon','Triatlón'),('funcional','Funcional'),('fuerza','Fuerza'),('atletismo','Atletismo');
