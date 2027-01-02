-- Actividades grupales del club, quién va, fotos de perfil y fotos en las publicaciones. Solo agrega.
-- encuentro: lo crea el equipo (cada quien edita lo suyo; la administración, todo). asiste y foto: cada persona, lo suyo. Todo el club los ve.
alter table registros_club drop constraint registros_club_tipo_check;
alter table registros_club add constraint registros_club_tipo_check check(tipo in('publicacion','comentario','gusta','grupo','ficha','borrador','borradormenu','plantilla','receta','leido','revisada','reto','encuentro','asiste','foto'));
alter policy ver on registros_club using(miembro(club_id) and (autor_id=(select auth.uid()) or tipo in('publicacion','comentario','gusta','encuentro','asiste','foto')
 or (tipo='grupo' and rol_en(club_id,'admin','entrenador','nutricionista')) or (tipo='ficha' and (rol_en(club_id,'admin','entrenador','nutricionista') or de_equipo(club_id,clave)))));
create or replace function escribe_club(c uuid, t text, k text, autor uuid) returns boolean language sql stable security definer set search_path=public as $$ select miembro(c) and case
 when t in('publicacion','encuentro') then rol_en(c,'admin') or (autor=auth.uid() and rol_en(c,'entrenador','nutricionista'))
 when t='comentario' then autor=auth.uid() or rol_en(c,'admin')
 when t='grupo' then rol_en(c,'admin','entrenador')
 when t='ficha' then k=auth.uid()::text
 when t='foto' then k=auth.uid()::text or rol_en(c,'admin')
 else autor=auth.uid() and k like auth.uid()::text||'|%' end $$;

-- las fotos viven aparte: pesan, así que se piden al mostrarlas. Solo las ve quien es miembro del club.
create table imagenes(club_id uuid not null references clubes(id) on delete cascade, id text not null check(id ~ '^[a-z0-9]{8,40}$'), autor_id uuid not null references usuarios(id) on delete cascade,
 uso text not null check(uso in('perfil','club')), dato text not null check(dato ~ '^/9j/[A-Za-z0-9+/]+=*$' and length(dato)<=case uso when 'perfil' then 120000 else 700000 end), creado timestamptz not null default now(), primary key(club_id,id));
create index on imagenes(autor_id);
alter table imagenes enable row level security; revoke all on imagenes from public,anon,authenticated; grant select on imagenes to authenticated; grant insert(club_id,id,uso,dato) on imagenes to authenticated;
create policy ver on imagenes for select to authenticated using(miembro(club_id));
create policy crear on imagenes for insert to authenticated with check(autor_id=(select auth.uid()) and miembro(club_id) and (uso='perfil' or rol_en(club_id,'admin','entrenador','nutricionista')));
-- antes de guardar otra, se van las del mismo uso que ya nadie muestra
create function privado.en_uso(c uuid, i text) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from registros_club where club_id=c and ((tipo in('publicacion','encuentro') and valor->'imagenes' ? i) or (tipo='foto' and valor->>'img'=i))) $$;
create function privado.al_subir_imagen() returns trigger language plpgsql security definer set search_path=public as $$ begin new.autor_id:=auth.uid(); new.creado:=now();
 delete from imagenes i where i.autor_id=new.autor_id and i.club_id=new.club_id and i.uso=new.uso and (i.uso='perfil' or i.creado<now()-interval '1 day') and not privado.en_uso(i.club_id,i.id);
 if (select count(*) from imagenes where autor_id=new.autor_id and creado>now()-interval '1 day')>=60 then raise exception 'tope_diario'; end if; return new; end $$;
create trigger al_subir before insert on imagenes for each row execute function privado.al_subir_imagen();

-- el nombre, la persona y la hora los pone el servidor
create or replace function privado.sellar_club() returns trigger language plpgsql security definer set search_path=public as $$ declare nom text; begin
 if tg_op='UPDATE' then
  if (new.club_id,new.tipo,new.clave) is distinct from (old.club_id,old.tipo,old.clave) then raise exception 'Cambio no permitido'; end if;
  if old.tipo in('publicacion','comentario') and new.valor is not null then return null; end if; new.autor_id:=old.autor_id;
 else new.autor_id:=auth.uid(); end if;
 new.actualizado:=clock_timestamp(); select nombre into nom from usuarios where id=new.autor_id;
 if jsonb_typeof(new.valor)='null' then new.valor:=null; end if;
 if new.valor is not null and new.tipo='comentario' then new.valor:=new.valor||jsonb_build_object('de',nom,'uid',new.autor_id,'cuando',clock_timestamp()); end if;
 if new.valor is not null and new.tipo='publicacion' then new.valor:=new.valor||jsonb_build_object('autor',nom,'uid',new.autor_id); end if;
 if new.valor is not null and new.tipo='encuentro' then
  if length(trim(coalesce(new.valor->>'titulo',''))) not between 1 and 80 or length(coalesce(new.valor->>'texto',''))>1500 or length(coalesce(new.valor->>'lugar',''))>160 or coalesce(new.valor->>'fecha','') !~ '^\d{4}-\d\d-\d\d$' or coalesce(new.valor->>'hora','') !~ '^([01]\d|2[0-3]):[0-5]\d$' or coalesce(new.valor->>'fin','') !~ '^(([01]\d|2[0-3]):[0-5]\d)?$' then raise exception 'Actividad incompleta'; end if;
  perform (new.valor->>'fecha')::date;
  new.valor:=new.valor||jsonb_build_object('autor',nom,'uid',new.autor_id,'cuando',case when tg_op='UPDATE' and old.valor is not null then old.valor->'cuando' else to_jsonb(clock_timestamp()) end); end if;
 if new.valor is not null and new.tipo in('publicacion','encuentro') and new.valor->'imagenes' is not null and (jsonb_typeof(new.valor->'imagenes')<>'array' or jsonb_array_length(new.valor->'imagenes')>4) then raise exception 'Hasta cuatro fotos'; end if;
 if new.valor is not null and new.tipo='asiste' then new.valor:=jsonb_build_object('de',nom); end if;
 if new.valor is not null and new.tipo='foto' then
  if new.clave<>auth.uid()::text then raise exception 'Solo la propia persona pone su foto'; end if;
  if not exists(select 1 from imagenes where club_id=new.club_id and id=new.valor->>'img' and autor_id=auth.uid() and uso='perfil') then raise exception 'Falta la foto'; end if;
  new.valor:=jsonb_build_object('img',new.valor->>'img'); end if;
 if new.tipo='ficha' and length(trim(coalesce(new.valor->>'nombre',''))) between 1 and 80 then update usuarios set nombre=trim(new.valor->>'nombre') where id=new.autor_id; end if;
 return new; end $$;
-- al quitar una publicación, una actividad o una foto de perfil, la imagen se borra de verdad
create function privado.quitar_imagenes() returns trigger language plpgsql security definer set search_path=public as $$ begin
 delete from imagenes i where i.club_id=new.club_id and ((old.tipo='foto' and i.uso='perfil' and i.autor_id=old.autor_id and i.id=old.valor->>'img') or (old.tipo<>'foto' and i.uso='club' and old.valor->'imagenes' ? i.id)) and not privado.en_uso(i.club_id,i.id); return null; end $$;
create trigger quitar_imagenes after update on registros_club for each row when(old.tipo in('publicacion','encuentro','foto') and old.valor is distinct from new.valor) execute function privado.quitar_imagenes();
revoke all on function privado.en_uso(uuid,text),privado.al_subir_imagen(),privado.quitar_imagenes(),privado.sellar_club() from public,anon,authenticated;
