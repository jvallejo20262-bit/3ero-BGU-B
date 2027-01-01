-- Datos que la app sincroniza entre teléfonos. Solo agrega. Cada fila dice qué es (tipo) y cuál es (clave); los permisos van por tipo.
create table registros(club_id uuid not null, atleta_id uuid not null,
 tipo text not null check(tipo in('sesion','real','evento','comida','agua','bienestar','menu','metas','solicitud','novedad','msg_entrenador','msg_nutricionista')),
 clave text not null check(length(clave) between 1 and 120), valor jsonb check(octet_length(valor::text)<60000), autor_id uuid references usuarios(id) on delete set null, actualizado timestamptz not null default clock_timestamp(),
 primary key(atleta_id,tipo,clave), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create table registros_club(club_id uuid not null references clubes(id) on delete cascade,
 tipo text not null check(tipo in('publicacion','comentario','gusta','grupo','ficha','borrador','borradormenu','plantilla','receta','leido','revisada','reto')),
 clave text not null check(length(clave) between 1 and 240), valor jsonb check(octet_length(valor::text)<300000), autor_id uuid references usuarios(id) on delete cascade, actualizado timestamptz not null default clock_timestamp(),
 primary key(club_id,tipo,clave));
create index on registros(club_id,actualizado); create index on registros_club(club_id,actualizado); create index on registros_club(autor_id);
alter table registros enable row level security; alter table registros_club enable row level security;
revoke all on registros,registros_club from anon,authenticated; grant select,insert,update on registros,registros_club to authenticated;

create function lee(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select soy(a)
 or (t in('sesion','real','evento','bienestar','novedad','msg_entrenador') and atiendo(a,'entrenador'))
 or (t in('comida','agua','menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista'))
 or (t='sesion' and atiendo(a,'nutricionista') and acepta(a,'calendario_a_nutricion')) $$;
create function escribe(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select
 (t in('real','comida','agua','bienestar','solicitud','novedad','msg_entrenador','msg_nutricionista') and soy(a))
 or (t in('sesion','evento','novedad','msg_entrenador') and atiendo(a,'entrenador'))
 or (t in('menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista')) $$;
create policy ver on registros for select to authenticated using(lee(atleta_id,tipo));
create policy crear on registros for insert to authenticated with check(escribe(atleta_id,tipo));
create policy cambiar on registros for update to authenticated using(escribe(atleta_id,tipo)) with check(escribe(atleta_id,tipo));

create function de_equipo(c uuid, u text) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from membresias where club_id=c and usuario_id::text=u and activa and rol<>'deportista') $$;
create policy ver on registros_club for select to authenticated using(miembro(club_id) and (autor_id=(select auth.uid()) or tipo in('publicacion','comentario','gusta')
 or (tipo='grupo' and rol_en(club_id,'admin','entrenador','nutricionista')) or (tipo='ficha' and (rol_en(club_id,'admin','entrenador','nutricionista') or de_equipo(club_id,clave)))));
create function escribe_club(c uuid, t text, k text, autor uuid) returns boolean language sql stable security definer set search_path=public as $$ select miembro(c) and case
 when t='publicacion' then rol_en(c,'admin') or (autor=auth.uid() and rol_en(c,'entrenador','nutricionista'))
 when t='comentario' then autor=auth.uid() or rol_en(c,'admin')
 when t='grupo' then rol_en(c,'admin','entrenador')
 when t='ficha' then k=auth.uid()::text
 else autor=auth.uid() and k like auth.uid()::text||'|%' end $$;
create policy crear on registros_club for insert to authenticated with check(autor_id=(select auth.uid()) and escribe_club(club_id,tipo,clave,autor_id));
create policy cambiar on registros_club for update to authenticated using(escribe_club(club_id,tipo,clave,autor_id)) with check(escribe_club(club_id,tipo,clave,autor_id));

-- autor, hora y nombre los pone el servidor; un mensaje enviado no se modifica
create function privado.sellar() returns trigger language plpgsql security definer set search_path=public as $$ declare yo uuid:=auth.uid(); begin
 if tg_op='UPDATE' then
  if (new.club_id,new.atleta_id,new.tipo,new.clave) is distinct from (old.club_id,old.atleta_id,old.tipo,old.clave) then raise exception 'Cambio no permitido'; end if;
  if old.tipo like 'msg\_%' then return null; end if; end if;
 new.autor_id:=yo; new.actualizado:=clock_timestamp();
 if new.tipo like 'msg\_%' then
  if length(coalesce(new.valor->>'texto','')) not between 1 and 4000 then raise exception 'Mensaje vacío o demasiado largo'; end if;
  new.valor:=jsonb_build_object('texto',new.valor->>'texto','de',case when soy(new.atleta_id) then new.atleta_id else yo end,'cuando',clock_timestamp()); end if;
 if new.tipo='solicitud' and soy(new.atleta_id) and new.valor is not null then new.valor:=new.valor||'{"estado":"pendiente"}'; end if;
 return new; end $$;
create trigger sellar before insert or update on registros for each row execute function privado.sellar();
create function privado.sellar_club() returns trigger language plpgsql security definer set search_path=public as $$ declare nom text; begin
 if tg_op='UPDATE' then
  if (new.club_id,new.tipo,new.clave) is distinct from (old.club_id,old.tipo,old.clave) then raise exception 'Cambio no permitido'; end if;
  if old.tipo in('publicacion','comentario') and new.valor is not null then return null; end if; new.autor_id:=old.autor_id;
 else new.autor_id:=auth.uid(); end if;
 new.actualizado:=clock_timestamp(); select nombre into nom from usuarios where id=new.autor_id;
 if new.valor is not null and new.tipo='comentario' then new.valor:=new.valor||jsonb_build_object('de',nom,'cuando',clock_timestamp()); end if;
 if new.valor is not null and new.tipo='publicacion' then new.valor:=new.valor||jsonb_build_object('autor',nom); end if;
 if new.tipo='ficha' and length(trim(coalesce(new.valor->>'nombre',''))) between 1 and 80 then update usuarios set nombre=trim(new.valor->>'nombre') where id=new.autor_id; end if;
 return new; end $$;
create trigger sellar before insert or update on registros_club for each row execute function privado.sellar_club();

-- totales del club sin decir de quién son
create function pulso(p_club uuid, p_desde date) returns table(fecha date, planificadas bigint, hechas bigint, deportistas bigint) language sql stable security definer set search_path=public as $$
 select d::date,count(s.clave),count(r.clave),(select count(*) from atletas where club_id=p_club) from generate_series(p_desde,p_desde+6,interval '1 day') d
 left join registros s on s.club_id=p_club and s.tipo='sesion' and s.valor->>'fecha'=to_char(d,'YYYY-MM-DD') left join registros r on r.atleta_id=s.atleta_id and r.tipo='real' and r.clave=s.clave and jsonb_typeof(r.valor)='object'
 where miembro(p_club) group by d order by d $$;

-- con un solo nutricionista en el club, atiende a todos; con varios, elige la administración
create function privado.nutri_unico(c uuid) returns void language plpgsql security definer set search_path=public as $$ declare n uuid; begin
 if (select count(*) from membresias where club_id=c and rol='nutricionista' and activa)<>1 then return; end if; select usuario_id into n from membresias where club_id=c and rol='nutricionista' and activa;
 insert into asignaciones(club_id,atleta_id,profesional_id,area) select c,a.id,n,'nutricionista' from atletas a where a.club_id=c and not exists(select 1 from asignaciones x where x.atleta_id=a.id and x.area='nutricionista') on conflict do nothing; end $$;
create function privado.al_cambiar_equipo() returns trigger language plpgsql security definer set search_path=public as $$ begin if tg_table_name='atletas' or to_jsonb(new)->>'rol'='nutricionista' then perform privado.nutri_unico(new.club_id); end if; return null; end $$;
create trigger nutri after insert on atletas for each row execute function privado.al_cambiar_equipo();
create trigger nutri after insert on membresias for each row execute function privado.al_cambiar_equipo();

-- crear el club: un código de un solo uso, entregado al dueño del proyecto. Todo ocurre junto o no ocurre.
create table privado.fundacion(huella text primary key, vence timestamptz not null, usado timestamptz); alter table privado.fundacion enable row level security;
create or replace function privado.al_registrar() returns trigger language plpgsql security definer set search_path=public as $$ declare m jsonb:=new.raw_user_meta_data; c uuid; begin
 if coalesce(m->>'codigo','')='' then raise exception 'El acceso es solo por invitación'; end if;
 update privado.fundacion set usado=now() where huella=privado.huella(m->>'codigo') and usado is null and vence>now();
 if found then
  insert into clubes(nombre) values(trim(m->>'club')) returning id into c; insert into usuarios(id,nombre) values(new.id,trim(m->>'nombre')); insert into membresias(club_id,usuario_id,rol) values(c,new.id,'admin');
 else perform privado.consumir(new.id,new.email,m->>'codigo'); end if;
 update auth.users set raw_user_meta_data=raw_user_meta_data-'codigo'-'club'-'nombre' where id=new.id; return null; end $$;

revoke execute on all functions in schema public from public,anon; grant execute on function lee(uuid,text),escribe(uuid,text),escribe_club(uuid,text,text,uuid),de_equipo(uuid,text),pulso(uuid,date) to authenticated;
revoke execute on function invitar(uuid,text,rol,uuid) from authenticated;
revoke all on all functions in schema privado from public,anon,authenticated; revoke all on all tables in schema privado from public,anon,authenticated;
