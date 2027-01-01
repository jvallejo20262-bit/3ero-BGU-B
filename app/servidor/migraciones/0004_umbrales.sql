-- Umbrales del deportista (FTP, pulso, ritmos) y objetivo semanal de carga. Los escribe su entrenador; los ven ambos. No borra datos.
alter table registros drop constraint registros_tipo_check;
alter table registros add constraint registros_tipo_check check(tipo in('sesion','real','evento','comida','agua','bienestar','menu','metas','solicitud','novedad','msg_entrenador','msg_nutricionista','umbrales','carga'));
create or replace function lee(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select soy(a)
 or (t in('sesion','real','evento','bienestar','novedad','msg_entrenador','umbrales','carga') and atiendo(a,'entrenador'))
 or (t in('comida','agua','menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista'))
 or (t='sesion' and atiendo(a,'nutricionista') and acepta(a,'calendario_a_nutricion')) $$;
create or replace function escribe(a uuid, t text) returns boolean language sql stable security definer set search_path=public as $$ select
 (t in('real','comida','agua','bienestar','solicitud','novedad','msg_entrenador','msg_nutricionista') and soy(a))
 or (t in('sesion','evento','novedad','msg_entrenador','umbrales','carga') and atiendo(a,'entrenador'))
 or (t in('menu','metas','solicitud','novedad','msg_nutricionista') and atiendo(a,'nutricionista')) $$;
