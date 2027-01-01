-- Perfiles por invitación. Solo agrega: no borra ni cambia datos de 0001.
alter table invitaciones add column roles rol[], add column nombre text check(length(nombre)<=80), add column area text check(length(area)<=60), add column anulada timestamptz;
alter table invitaciones alter column creada_por drop not null; -- solo la primera, la que crea el club desde el servidor
alter table atletas add column nacimiento date check(nacimiento>'1900-01-01'), add column representante_correo text;
alter table membresias add column area text check(length(area)<=60);
grant update(nacimiento,representante_correo) on atletas to authenticated;
revoke update on membresias from authenticated; grant update(activa,area) on membresias to authenticated;
-- la huella del código no sale del servidor
revoke select on invitaciones from authenticated;
grant select(id,club_id,correo,nombre,area,rol,roles,vence,usada,anulada,creada_por,atleta_id,creado) on invitaciones to authenticated;

create function privado.huella(t text) returns text language sql immutable set search_path=pg_catalog as $$ select encode(sha256(convert_to(upper(regexp_replace(t,'[^0-9A-Fa-f]','','g')),'UTF8')),'hex') $$;
-- 64 bits al azar, en cuatro grupos fáciles de leer
create function privado.codigo() returns text language sql volatile set search_path=pg_catalog as $$ select upper(regexp_replace(substr(gen_random_uuid()::text,1,8)||substr(gen_random_uuid()::text,1,8),'(.{4})(?!$)','\1-','g')) $$;

create function crear_perfil(p_club uuid, p_nombre text, p_correo text, p_roles rol[], p_area text default null, p_disciplina text default null, p_prueba text default null, p_nacimiento date default null, p_representante text default null, p_entrenador uuid default null) returns text
language plpgsql security definer set search_path=public as $$
declare cod text:=privado.codigo(); mail text:=lower(trim(p_correo)); a uuid; yo uuid:=auth.uid(); adm boolean:=rol_en(p_club,'admin'); begin
 if coalesce(cardinality(p_roles),0)=0 or 'superadmin'=any(p_roles) then raise exception 'Elige un rol'; end if;
 if 'deportista'=any(p_roles) and cardinality(p_roles)>1 then raise exception 'Un deportista se crea solo con ese rol'; end if;
 if not (adm or (p_roles=array['deportista']::rol[] and rol_en(p_club,'entrenador'))) then raise exception 'No tienes permiso para crear ese perfil'; end if;
 if mail !~ '^\S+@\S+\.\S+$' or length(trim(p_nombre)) not between 1 and 80 then raise exception 'Revisa el nombre y el correo'; end if;
 perform pg_advisory_xact_lock(hashtext(p_club::text||mail));
 if exists(select 1 from membresias m join auth.users u on u.id=m.usuario_id where m.club_id=p_club and lower(u.email)=mail) then raise exception 'Esa persona ya está en el club'; end if;
 if exists(select 1 from invitaciones where club_id=p_club and correo=mail and usada is null and anulada is null) then raise exception 'Ese correo ya tiene un perfil pendiente'; end if;
 if p_roles=array['deportista']::rol[] then
  if p_nacimiento is null then raise exception 'Falta la fecha de nacimiento'; end if;
  if p_nacimiento>current_date-interval '18 years' and coalesce(p_representante,'') !~ '^\S+@\S+\.\S+$' then raise exception 'Falta el correo del representante'; end if;
  insert into atletas(club_id,nombre,disciplina_id,prueba,nacimiento,representante_correo) values(p_club,trim(p_nombre),p_disciplina,p_prueba,p_nacimiento,nullif(lower(trim(p_representante)),'')) returning id into a;
  -- al crear quedó asignado quien lo creó, si es profesional; el administrador puede elegir a otro
  if adm and p_entrenador is not null then
   if not exists(select 1 from membresias where club_id=p_club and usuario_id=p_entrenador and rol='entrenador' and activa) then raise exception 'Ese entrenador no está activo en el club'; end if;
   delete from asignaciones where atleta_id=a and area='entrenador'; insert into asignaciones values(p_club,a,p_entrenador,'entrenador'); end if;
 end if;
 insert into invitaciones(club_id,correo,nombre,area,rol,roles,token_hash,creada_por,atleta_id,vence) values(p_club,mail,trim(p_nombre),nullif(trim(p_area),''),p_roles[1],p_roles,privado.huella(cod),yo,a,now()+interval '7 days');
 return cod; end $$;

create function privado.puede_invitacion(i invitaciones) returns boolean language sql stable security definer set search_path=public as $$ select rol_en(i.club_id,'admin') or (i.creada_por=auth.uid() and rol_en(i.club_id,'entrenador')) $$;
create function renovar_codigo(p_id uuid) returns text language plpgsql security definer set search_path=public as $$ declare i invitaciones; cod text:=privado.codigo(); begin
 select * into i from invitaciones where id=p_id and usada is null and anulada is null for update;
 if i.id is null or not privado.puede_invitacion(i) then raise exception 'No se puede renovar'; end if;
 update invitaciones set token_hash=privado.huella(cod),vence=now()+interval '7 days' where id=p_id; return cod; end $$;
create function anular_invitacion(p_id uuid) returns void language plpgsql security definer set search_path=public as $$ declare i invitaciones; begin
 select * into i from invitaciones where id=p_id and usada is null and anulada is null for update;
 if i.id is null or not privado.puede_invitacion(i) then raise exception 'No se puede anular'; end if;
 update invitaciones set anulada=now() where id=p_id; end $$;

-- única puerta para convertir un código en membresía
create function privado.consumir(u uuid, mail text, tk text) returns uuid language plpgsql security definer set search_path=public as $$
declare i invitaciones; r rol; begin
 select * into i from invitaciones where token_hash in(privado.huella(tk),encode(sha256(convert_to(tk,'UTF8')),'hex')) and usada is null and anulada is null and vence>now() for update;
 if i.id is null or i.correo<>lower(mail) then raise exception 'La invitación no es válida o venció'; end if;
 insert into usuarios(id,nombre) values(u,coalesce(i.nombre,split_part(mail,'@',1))) on conflict(id) do nothing;
 update invitaciones set usada=now() where id=i.id;
 foreach r in array coalesce(i.roles,array[i.rol]) loop insert into membresias(club_id,usuario_id,rol,area) values(i.club_id,u,r,i.area) on conflict do nothing; end loop;
 if 'deportista'=any(coalesce(i.roles,array[i.rol])) then
  if not exists(select 1 from atletas where club_id=i.club_id and usuario_id=u) then
   if i.atleta_id is not null then update atletas set usuario_id=u where id=i.atleta_id and usuario_id is null;
   else insert into atletas(club_id,usuario_id,nombre) select i.club_id,id,nombre from usuarios where id=u; end if; end if;
  insert into asignaciones(club_id,atleta_id,profesional_id,area) select i.club_id,a.id,i.creada_por,m.rol from atletas a join membresias m on m.club_id=i.club_id and m.usuario_id=i.creada_por and m.activa and m.rol in('entrenador','nutricionista') where a.club_id=i.club_id and a.usuario_id=u and i.atleta_id is null on conflict do nothing;
 end if; return i.club_id; end $$;
create or replace function aceptar_invitacion(tk text) returns uuid language plpgsql security definer set search_path=public as $$ begin return privado.consumir(auth.uid(),(select email from auth.users where id=auth.uid()),tk); end $$;

-- sin registro abierto: crear una cuenta exige un código vigente para ese mismo correo
create function privado.al_registrar() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if coalesce(new.raw_user_meta_data->>'codigo','')='' then raise exception 'El acceso es solo por invitación'; end if;
 perform privado.consumir(new.id,new.email,new.raw_user_meta_data->>'codigo');
 update auth.users set raw_user_meta_data=raw_user_meta_data-'codigo' where id=new.id; return null; end $$;
create trigger solo_invitados after insert on auth.users for each row execute function privado.al_registrar();

-- un club nunca se queda sin administrador
create function privado.queda_admin() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if old.rol='admin' and old.activa and (tg_op='DELETE' or not new.activa) then
  perform pg_advisory_xact_lock(hashtext('admin'||old.club_id::text));
  if exists(select 1 from clubes where id=old.club_id) and not exists(select 1 from membresias where club_id=old.club_id and rol='admin' and activa and id<>old.id) then raise exception 'El club necesita al menos un administrador activo'; end if; end if;
 return coalesce(new,old); end $$;
create trigger queda_admin before update or delete on membresias for each row execute function privado.queda_admin();

-- crea el club y el código del primer administrador. Solo desde el panel del servidor o con la llave de servicio.
create function primer_admin(p_club text, p_nombre text, p_correo text) returns text language plpgsql security definer set search_path=public as $$ declare c uuid; cod text:=privado.codigo(); begin
 insert into clubes(nombre) values(p_club) returning id into c;
 insert into invitaciones(club_id,correo,nombre,rol,roles,token_hash,vence) values(c,lower(trim(p_correo)),p_nombre,'admin',array['admin']::rol[],privado.huella(cod),now()+interval '7 days'); return cod; end $$;

-- cada persona ve sus propios roles y su club; el directorio solo lo ve el personal
create function mi_club() returns table(club_id uuid, club text, color text, rol rol, area text, atleta_id uuid) language sql stable security definer set search_path=public as $$
 select m.club_id,c.nombre,c.color,m.rol,m.area,(select a.id from atletas a where a.club_id=m.club_id and a.usuario_id=m.usuario_id and m.rol='deportista') from membresias m join clubes c on c.id=m.club_id where m.usuario_id=auth.uid() and m.activa and c.activo order by m.creado,m.rol $$;
create function directorio(p_club uuid) returns table(usuario_id uuid, nombre text, correo text, roles rol[], area text, activa boolean) language sql stable security definer set search_path=public as $$
 select u.id,u.nombre,case when rol_en(p_club,'admin') or u.id=auth.uid() then x.email::text end,array_agg(m.rol order by m.rol),max(m.area),bool_or(m.activa) from membresias m join usuarios u on u.id=m.usuario_id join auth.users x on x.id=u.id
 where m.club_id=p_club and miembro(p_club) and (rol_en(p_club,'admin') or (m.rol<>'deportista' and m.activa)) group by u.id,u.nombre,x.email $$;

revoke execute on all functions in schema public from public, anon;
revoke execute on function primer_admin(text,text,text) from authenticated;
-- `invitar` (0001) queda reemplazada por crear_perfil, que evita perfiles repetidos
grant execute on function crear_perfil(uuid,text,text,rol[],text,text,text,date,text,uuid),renovar_codigo(uuid),anular_invitacion(uuid),aceptar_invitacion(text),mi_club(),directorio(uuid) to authenticated;
do $$ begin if exists(select 1 from pg_roles where rolname='service_role') then grant execute on function primer_admin(text,text,text) to service_role; end if; end $$;
revoke all on all functions in schema privado from public, anon, authenticated;
