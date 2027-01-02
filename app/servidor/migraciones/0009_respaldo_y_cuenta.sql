-- Fase 1 de la 3.0: copias diarias, recuperar contraseña, borrar la cuenta propia y registro de acciones. Todo es aditivo.
-- ───── copias de seguridad: protegen de un borrado o un error de la app; no sustituyen una copia fuera de Supabase ─────
create schema respaldo;
revoke all on schema respaldo from public;
create table respaldo.copias(id bigint generated always as identity primary key, hecha timestamptz not null default now(), tabla text not null, filas int not null, datos jsonb not null);
create index on respaldo.copias(tabla,hecha desc);
alter table respaldo.copias enable row level security;
-- ligeras cada día; trazas e imágenes, que pesan, una vez por semana. Nada se guarda más de 14 días, así un dato borrado también sale de las copias.
create function respaldo.hacer(pesadas boolean default false) returns int language plpgsql security definer set search_path=public as $$ declare t text; n int; k int:=0; begin
 foreach t in array array['clubes','usuarios','membresias','atletas','asignaciones','invitaciones','consentimientos','auditoria','registros','registros_club'] || case when pesadas then array['trazas','imagenes'] else '{}'::text[] end loop
  execute format('insert into respaldo.copias(tabla,filas,datos) select %L,count(*),coalesce(jsonb_agg(to_jsonb(x)),''[]'') from public.%I x returning filas',t,t) into n; k:=k+n; end loop;
 delete from respaldo.copias where hecha<now()-interval '14 days'; return k; end $$;
revoke all on function respaldo.hacer(boolean) from public;
do $$ begin if exists(select 1 from pg_available_extensions where name='pg_cron') then
 create extension if not exists pg_cron;
 perform cron.schedule('respaldo-diario','17 8 * * 1-6','select respaldo.hacer(false)');
 perform cron.schedule('respaldo-semanal','17 8 * * 0','select respaldo.hacer(true)'); end if; end $$;

-- ───── recuperar contraseña: la administración da un código de un solo uso; nunca conoce la contraseña ─────
create table privado.recuperaciones(usuario_id uuid primary key references usuarios(id) on delete cascade, club_id uuid not null references clubes(id) on delete cascade, huella text, vence timestamptz not null, intentos int not null default 0, creada_por uuid, usada timestamptz);
alter table privado.recuperaciones enable row level security;
create function crear_recuperacion(p_club uuid, p_usuario uuid) returns text language plpgsql security definer set search_path=public as $$ declare cod text:=privado.codigo(); begin
 if not rol_en(p_club,'admin') then raise exception 'Solo la administración puede hacer eso'; end if;
 if p_usuario=auth.uid() then raise exception 'Cambia tu propia contraseña desde Tu cuenta'; end if;
 if not exists(select 1 from membresias where club_id=p_club and usuario_id=p_usuario) then raise exception 'Esa persona no está en tu club'; end if;
 -- quien también está en otro club no puede quedar en manos de la administración de este
 if exists(select 1 from membresias where club_id<>p_club and usuario_id=p_usuario) or exists(select 1 from usuarios where id=p_usuario and es_superadmin) then raise exception 'Esa cuenta no se puede recuperar desde este club'; end if;
 insert into privado.recuperaciones(usuario_id,club_id,huella,vence,creada_por) values(p_usuario,p_club,privado.huella(cod),now()+interval '24 hours',auth.uid())
  on conflict(usuario_id) do update set club_id=excluded.club_id,huella=excluded.huella,vence=excluded.vence,creada_por=excluded.creada_por,intentos=0;
 insert into auditoria(club_id,usuario_id,tabla,accion,fila) values(p_club,auth.uid(),'recuperaciones','INSERT',p_usuario::text); return cod; end $$;
-- la llama solo la función «activar» con la llave del servidor. Un código fallido cinco veces deja de servir.
create function usar_recuperacion(p_correo text, p_codigo text) returns uuid language plpgsql security definer set search_path=public as $$ declare r privado.recuperaciones; begin
 select x.* into r from privado.recuperaciones x join auth.users u on u.id=x.usuario_id where lower(u.email)=lower(trim(p_correo)) and x.huella is not null and x.vence>now() and x.intentos<5 for update of x;
 if r.usuario_id is null then return null; end if;
 if r.huella<>privado.huella(p_codigo) then update privado.recuperaciones set intentos=intentos+1 where usuario_id=r.usuario_id; return null; end if;
 update privado.recuperaciones set huella=null,usada=now() where usuario_id=r.usuario_id;
 if to_regclass('auth.sessions') is not null then execute 'delete from auth.sessions where user_id=$1' using r.usuario_id; end if;
 insert into auditoria(club_id,usuario_id,tabla,accion,fila) values(r.club_id,r.usuario_id,'recuperaciones','UPDATE',r.usuario_id::text); return r.usuario_id; end $$;
-- para que la persona note un cambio que no hizo ella
create function mi_recuperacion() returns timestamptz language sql stable security definer set search_path=public as $$ select usada from privado.recuperaciones where usuario_id=auth.uid() $$;

-- ───── borrar la cuenta propia ─────
create function borrar_mi_cuenta() returns void language plpgsql security definer set search_path=public as $$ declare yo uuid:=auth.uid(); begin
 if yo is null then raise exception 'sin_permiso'; end if;
 if exists(select 1 from membresias where usuario_id=yo and rol<>'deportista') then raise exception 'Las cuentas del equipo las retira la administración, porque otras personas dependen de sus planes'; end if;
 insert into auditoria(club_id,usuario_id,tabla,accion) select club_id,yo,'usuarios','DELETE' from membresias where usuario_id=yo;
 delete from invitaciones where lower(correo)=(select lower(email) from auth.users where id=yo);
 delete from atletas where usuario_id=yo;
 delete from auth.users where id=yo; end $$;

-- ───── registro de acciones, con nombres ─────
create function registro_acciones(p_club uuid, p_antes bigint default null) returns table(id bigint, fecha timestamptz, tabla text, accion text, quien text, sobre text) language plpgsql stable security definer set search_path=public as $$ begin
 if not rol_en(p_club,'admin') then raise exception 'sin_permiso'; end if;
 return query select a.id,a.fecha,a.tabla,a.accion,u.nombre,
  case a.tabla when 'invitaciones' then (select i.nombre from invitaciones i where i.id::text=a.fila) when 'membresias' then (select x.nombre from membresias m join usuarios x on x.id=m.usuario_id where m.id::text=a.fila) when 'recuperaciones' then (select x.nombre from usuarios x where x.id::text=a.fila) else (select t.nombre from atletas t where t.id::text=a.fila) end
  from auditoria a left join usuarios u on u.id=a.usuario_id where a.club_id=p_club and a.tabla in('membresias','asignaciones','invitaciones','consentimientos','recuperaciones','usuarios') and (p_antes is null or a.id<p_antes) order by a.id desc limit 40; end $$;
revoke all on function crear_recuperacion(uuid,uuid),usar_recuperacion(text,text),mi_recuperacion(),borrar_mi_cuenta(),registro_acciones(uuid,bigint) from public,anon,authenticated;
grant execute on function crear_recuperacion(uuid,uuid),mi_recuperacion(),borrar_mi_cuenta(),registro_acciones(uuid,bigint) to authenticated;
do $$ begin if exists(select 1 from pg_roles where rolname='service_role') then grant execute on function usar_recuperacion(text,text) to service_role; end if; end $$;
