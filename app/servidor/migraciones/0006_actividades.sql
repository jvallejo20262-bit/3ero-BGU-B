-- Entrenamientos subidos desde un archivo .FIT. Solo agrega. El resumen va en registros; el detalle (curvas y recorrido) en trazas, que se pide al abrir.
-- Los suben y los ven el deportista y su entrenador asignado. Nadie más: ni nutrición ni administración.
alter table registros drop constraint registros_tipo_check;
alter table registros add constraint registros_tipo_check check(tipo in('sesion','real','evento','comida','agua','bienestar','menu','metas','solicitud','novedad','msg_entrenador','msg_nutricionista','umbrales','carga','actividad'));
create or replace function lee(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select soy(a)
 or (t in('sesion','real','evento','bienestar','novedad','msg_entrenador','umbrales','carga','actividad') and atiendo(a,'entrenador'))
 or (t in('comida','agua','menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista'))
 or (t='sesion' and atiendo(a,'nutricionista') and acepta(a,'calendario_a_nutricion')) $$;
create or replace function escribe(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select
 (t in('real','comida','agua','bienestar','solicitud','novedad','msg_entrenador','msg_nutricionista','actividad') and soy(a))
 or (t in('sesion','evento','novedad','msg_entrenador','umbrales','carga','actividad') and atiendo(a,'entrenador'))
 or (t in('menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista')) $$;
create table trazas(club_id uuid not null, atleta_id uuid not null, clave text not null check(length(clave) between 1 and 120), valor jsonb not null check(octet_length(valor::text)<400000), creado timestamptz not null default now(),
 primary key(atleta_id,clave), foreign key(club_id,atleta_id) references atletas(club_id,id) on delete cascade);
create index on trazas(club_id,atleta_id);
alter table trazas enable row level security; revoke all on trazas from public,anon,authenticated; grant select,insert,update on trazas to authenticated;
create policy ver on trazas for select to authenticated using(lee(atleta_id,'actividad'));
create policy crear on trazas for insert to authenticated with check(escribe(atleta_id,'actividad'));
create policy cambiar on trazas for update to authenticated using(escribe(atleta_id,'actividad')) with check(escribe(atleta_id,'actividad'));
-- al quitar una actividad también se borra su recorrido
create function privado.quitar_traza() returns trigger language plpgsql security definer set search_path=public as $$ begin delete from trazas where atleta_id=new.atleta_id and clave=new.clave; return null; end $$;
create trigger quitar_traza after insert or update on registros for each row when(new.tipo='actividad' and new.valor is null) execute function privado.quitar_traza();
revoke all on function privado.quitar_traza() from public,anon,authenticated;
-- una sesión con archivo también cuenta como hecha
create or replace function pulso(p_club uuid, p_desde date) returns table(fecha date, planificadas bigint, hechas bigint, deportistas bigint) language sql stable security definer set search_path=public as $$
 select d::date,count(s.clave),count(s.clave) filter(where exists(select 1 from registros r where r.atleta_id=s.atleta_id and ((r.tipo='real' and r.clave=s.clave and jsonb_typeof(r.valor)='object') or (r.tipo='actividad' and r.valor->>'sesion'=s.clave)))),(select count(*) from atletas where club_id=p_club) from generate_series(p_desde,p_desde+6,interval '1 day') d
 left join registros s on s.club_id=p_club and s.tipo='sesion' and s.valor->>'fecha'=to_char(d,'YYYY-MM-DD')
 where miembro(p_club) group by d order by d $$;
