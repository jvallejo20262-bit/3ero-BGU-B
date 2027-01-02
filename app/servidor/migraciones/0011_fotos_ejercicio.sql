-- Las fotos de un ejercicio de la biblioteca también cuentan como usadas, y se borran al quitarlas.
create or replace function privado.en_uso(c uuid, i text) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from registros_club where club_id=c and ((tipo in('publicacion','encuentro','ejercicio') and valor->'imagenes' ? i) or (tipo='foto' and valor->>'img'=i))) $$;
drop trigger quitar_imagenes on registros_club;
create trigger quitar_imagenes after update on registros_club for each row when(old.tipo in('publicacion','encuentro','foto','ejercicio') and old.valor is distinct from new.valor) execute function privado.quitar_imagenes();
