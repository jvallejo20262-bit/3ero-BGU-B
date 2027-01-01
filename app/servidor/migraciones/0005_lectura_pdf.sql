/* Leer un plan en PDF con IA cuesta dinero: solo el nutricionista asignado, con un tope diario. Aquí queda quién y cuándo, nunca el archivo ni su contenido. */
create table privado.lecturas(id bigint generated always as identity primary key, profesional_id uuid not null references auth.users(id) on delete cascade, hecha timestamptz not null default now());
create index on privado.lecturas(profesional_id,hecha);
alter table privado.lecturas enable row level security;
create function abrir_lectura(p_atleta uuid) returns void language plpgsql security definer set search_path=public as $$ begin
 if auth.uid() is null or not atiendo(p_atleta,'nutricionista') then raise exception 'sin_permiso'; end if;
 perform pg_advisory_xact_lock(hashtext('lectura'||auth.uid()::text));
 if (select count(*) from privado.lecturas where profesional_id=auth.uid() and hecha>now()-interval '24 hours')>=20 then raise exception 'tope_diario'; end if;
 insert into privado.lecturas(profesional_id) values(auth.uid()); end $$;
revoke all on function abrir_lectura(uuid) from public, anon;
grant execute on function abrir_lectura(uuid) to authenticated;
