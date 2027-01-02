-- Datos del deportista 3.0. Solo agrega tipos y una tabla de fotos privadas.
-- registro: lo que comió, escrito o con foto. consejo: respuesta del nutricionista. cuerpo: mediciones. nota y respuesta: comentario de la sesión y devolución del entrenador.
-- carrera: competencia. objetivo: meta personal. compra: lista marcada. En el club: pref y favorito (cada persona, lo suyo) y ejercicio (biblioteca del equipo).
alter table registros drop constraint registros_tipo_check;
alter table registros add constraint registros_tipo_check check(tipo in('sesion','real','evento','comida','agua','bienestar','menu','metas','solicitud','novedad','msg_entrenador','msg_nutricionista','umbrales','carga','actividad','registro','consejo','cuerpo','nota','respuesta','carrera','objetivo','compra'));
create or replace function lee(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select soy(a)
 or (t in('sesion','real','evento','bienestar','novedad','msg_entrenador','umbrales','carga','actividad','nota','respuesta','carrera','objetivo') and atiendo(a,'entrenador'))
 or (t in('comida','agua','menu','metas','solicitud','novedad','msg_nutricionista','registro','consejo','cuerpo','carrera','objetivo') and atiendo(a,'nutricionista'))
 or (t='sesion' and atiendo(a,'nutricionista') and acepta(a,'calendario_a_nutricion'))
 or (t='cuerpo' and atiendo(a,'entrenador') and acepta(a,'composicion_a_entrenador')) $$;
create or replace function escribe(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select
 (t in('real','comida','agua','bienestar','solicitud','novedad','msg_entrenador','msg_nutricionista','actividad','registro','cuerpo','nota','carrera','objetivo','compra') and soy(a))
 or (t in('sesion','evento','novedad','msg_entrenador','umbrales','carga','actividad','respuesta','carrera','objetivo') and atiendo(a,'entrenador'))
 or (t in('menu','metas','solicitud','novedad','msg_nutricionista','consejo','cuerpo') and atiendo(a,'nutricionista')) $$;
-- quién escribió y cuándo lo dice el servidor; los límites evitan datos imposibles
create function privado.sellar_deportista() returns trigger language plpgsql security definer set search_path=public as $$ declare nom text; k text; begin
 if new.valor is null or jsonb_typeof(new.valor)='null' then new.valor:=null; return new; end if;
 if jsonb_typeof(new.valor)<>'object' then raise exception 'Dato no válido'; end if;
 if new.tipo in('consejo','respuesta','nota') then
  if length(trim(coalesce(new.valor->>'texto',''))) not between 1 and 2000 then raise exception 'Comentario vacío o demasiado largo'; end if;
  select nombre into nom from usuarios where id=auth.uid(); new.valor:=jsonb_build_object('texto',trim(new.valor->>'texto'),'de',nom,'uid',auth.uid(),'cuando',clock_timestamp());
 elsif new.tipo in('registro','carrera','cuerpo') then
  if coalesce(new.valor->>'fecha','') !~ '^\d{4}-\d\d-\d\d$' then raise exception 'Falta la fecha'; end if; perform (new.valor->>'fecha')::date;
  if new.tipo='carrera' and length(trim(coalesce(new.valor->>'nombre',''))) not between 1 and 80 then raise exception 'Falta el nombre'; end if;
  if new.tipo='cuerpo' then for k in select jsonb_object_keys(new.valor) loop if k in('peso','grasa','musculo','cintura','cadera','brazo','muslo') and not (jsonb_typeof(new.valor->k)='number' and (new.valor->>k)::numeric between 1 and 400) then raise exception 'Medida no válida'; end if; end loop;
   new.valor:=new.valor||jsonb_build_object('por',case when soy(new.atleta_id) then 'deportista' else 'nutricionista' end); end if;
 end if; return new; end $$;
-- va después de «sellar», por orden alfabético
create trigger sellar_deportista before insert or update on registros for each row when(new.tipo in('registro','consejo','cuerpo','nota','respuesta','carrera','objetivo','compra')) execute function privado.sellar_deportista();

alter table registros_club drop constraint registros_club_tipo_check;
alter table registros_club add constraint registros_club_tipo_check check(tipo in('publicacion','comentario','gusta','grupo','ficha','borrador','borradormenu','plantilla','receta','leido','revisada','reto','encuentro','asiste','foto','pref','favorito','ejercicio'));
alter policy ver on registros_club using(miembro(club_id) and (autor_id=(select auth.uid()) or tipo in('publicacion','comentario','gusta','encuentro','asiste','foto','ejercicio')
 or (tipo='grupo' and rol_en(club_id,'admin','entrenador','nutricionista')) or (tipo='ficha' and (rol_en(club_id,'admin','entrenador','nutricionista') or de_equipo(club_id,clave)))));
create or replace function escribe_club(c uuid, t text, k text, autor uuid) returns boolean language sql stable security definer set search_path=public as $$ select miembro(c) and case
 when t in('publicacion','encuentro') then rol_en(c,'admin') or (autor=auth.uid() and rol_en(c,'entrenador','nutricionista'))
 when t='ejercicio' then rol_en(c,'admin') or (autor=auth.uid() and rol_en(c,'entrenador'))
 when t='comentario' then autor=auth.uid() or rol_en(c,'admin')
 when t='grupo' then rol_en(c,'admin','entrenador')
 when t='ficha' then k=auth.uid()::text
 when t='foto' then k=auth.uid()::text or rol_en(c,'admin')
 else autor=auth.uid() and k like auth.uid()::text||'|%' end $$;

-- fotos de comidas: solo el deportista y su nutricionista. Nunca pasan por la comunidad.
create table fotos_privadas(club_id uuid not null, atleta_id uuid not null, id text not null check(id ~ '^[a-z0-9]{8,40}$'), dato text not null check(dato ~ '^/9j/[A-Za-z0-9+/]+=*$' and length(dato)<=420000), creado timestamptz not null default now(),
 primary key(atleta_id,id), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create index on fotos_privadas(club_id,atleta_id);
alter table fotos_privadas enable row level security; revoke all on fotos_privadas from public,anon,authenticated; grant select on fotos_privadas to authenticated; grant insert(club_id,atleta_id,id,dato) on fotos_privadas to authenticated;
create policy ver on fotos_privadas for select to authenticated using(lee(atleta_id,'registro'));
create policy crear on fotos_privadas for insert to authenticated with check(escribe(atleta_id,'registro'));
create function privado.al_subir_privada() returns trigger language plpgsql security definer set search_path=public as $$ begin new.creado:=now();
 delete from fotos_privadas f where f.atleta_id=new.atleta_id and f.creado<now()-interval '1 day' and not exists(select 1 from registros r where r.atleta_id=f.atleta_id and r.tipo='registro' and r.valor->>'img'=f.id);
 if (select count(*) from fotos_privadas where atleta_id=new.atleta_id and creado>now()-interval '1 day')>=20 then raise exception 'tope_diario'; end if; return new; end $$;
create trigger al_subir before insert on fotos_privadas for each row execute function privado.al_subir_privada();
create function privado.quitar_privada() returns trigger language plpgsql security definer set search_path=public as $$ begin delete from fotos_privadas where atleta_id=old.atleta_id and id=old.valor->>'img'; return null; end $$;
create trigger quitar_privada after update on registros for each row when(old.tipo='registro' and old.valor->>'img' is not null and old.valor->>'img' is distinct from new.valor->>'img') execute function privado.quitar_privada();
revoke all on function privado.sellar_deportista(),privado.al_subir_privada(),privado.quitar_privada() from public,anon,authenticated;
-- la copia semanal también las guarda
do $$ declare d text:=pg_get_functiondef('respaldo.hacer(boolean)'::regprocedure); n text:=replace(d,'array[''trazas'',''imagenes'']','array[''trazas'',''imagenes'',''fotos_privadas'']'); begin if n=d then raise exception 'respaldo.hacer cambió'; end if; execute n; end $$;
