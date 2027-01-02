-- Cuenta de Garmin de cada deportista (API personal). Solo agrega.
-- La clave queda cifrada en la bóveda de la base de datos. Ninguna persona la puede leer, ni siquiera su dueño: solo la función «garmin» del servidor.
create table privado.garmin(atleta_id uuid primary key references atletas(id) on delete cascade, secreto uuid not null, mapa boolean not null default true, omitidas bigint[] not null default '{}', creado timestamptz not null default now(), ultimo timestamptz, rechazada boolean not null default false);
alter table privado.garmin enable row level security; revoke all on privado.garmin from public,anon,authenticated;
-- si se va la fila (o la persona), se va la clave
create function privado.quitar_clave() returns trigger language plpgsql security definer set search_path=public as $$ begin delete from vault.secrets where id=old.secreto; return old; end $$;
create trigger quitar_clave after delete on privado.garmin for each row execute function privado.quitar_clave();
create function garmin_guardar(p_atleta uuid, p_valor text, p_mapa boolean) returns void language plpgsql security definer set search_path=public as $$ begin
 delete from privado.garmin where atleta_id=p_atleta;
 insert into privado.garmin(atleta_id,secreto,mapa) values(p_atleta,vault.create_secret(p_valor),p_mapa); end $$;
create function garmin_leer(p_atleta uuid) returns table(valor text, mapa boolean, omitidas bigint[]) language sql stable security definer set search_path=public as $$ select s.decrypted_secret,g.mapa,g.omitidas from privado.garmin g join vault.decrypted_secrets s on s.id=g.secreto where g.atleta_id=p_atleta $$;
-- pase nuevo de 24 horas; una clave cambiada mientras tanto no se pisa
create function garmin_anotar(p_atleta uuid, p_antes text, p_valor text, p_rechazada boolean) returns void language plpgsql security definer set search_path=public as $$ declare i uuid; begin
 select g.secreto into i from privado.garmin g join vault.decrypted_secrets s on s.id=g.secreto where g.atleta_id=p_atleta and s.decrypted_secret=p_antes; if i is null then return; end if;
 if p_valor is not null then perform vault.update_secret(i,p_valor); end if;
 update privado.garmin set rechazada=p_rechazada,ultimo=case when p_rechazada then ultimo else now() end where atleta_id=p_atleta; end $$;
revoke all on function privado.quitar_clave(),garmin_guardar(uuid,text,boolean),garmin_leer(uuid),garmin_anotar(uuid,text,text,boolean) from public,anon,authenticated;
grant execute on function garmin_guardar(uuid,text,boolean),garmin_leer(uuid),garmin_anotar(uuid,text,text,boolean) to service_role;
-- lo que sí puede hacer la persona, solo con lo suyo
create function garmin_estado(p_atleta uuid) returns json language sql stable security definer set search_path=public as $$ select json_build_object('conectado',g.atleta_id is not null,'mapa',g.mapa,'ultimo',g.ultimo,'rechazada',coalesce(g.rechazada,false)) from (select 1) x left join privado.garmin g on g.atleta_id=p_atleta and soy(p_atleta) $$;
create function garmin_quitar(p_atleta uuid) returns void language plpgsql security definer set search_path=public as $$ begin if not soy(p_atleta) then raise exception 'sin_permiso'; end if; delete from privado.garmin where atleta_id=p_atleta; end $$;
create function garmin_omitir(p_atleta uuid, p_id bigint) returns void language plpgsql security definer set search_path=public as $$ begin if not soy(p_atleta) and not atiendo(p_atleta,'entrenador') then raise exception 'sin_permiso'; end if; update privado.garmin set omitidas=(omitidas||p_id)[greatest(1,cardinality(omitidas)-998):] where atleta_id=p_atleta and not p_id=any(omitidas); end $$;
revoke all on function garmin_estado(uuid),garmin_quitar(uuid),garmin_omitir(uuid,bigint) from public,anon;
grant execute on function garmin_estado(uuid),garmin_quitar(uuid),garmin_omitir(uuid,bigint) to authenticated;
