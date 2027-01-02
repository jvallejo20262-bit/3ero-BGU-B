/* Crea una cuenta solo con un código vigente. El código, no un correo, es la prueba de invitación: lo valida la base de datos al insertar. */
import {createClient} from "npm:@supabase/supabase-js@2";
const H = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS", "Content-Type": "application/json"};
const di = (estado: number, x: unknown) => new Response(JSON.stringify(x), {status: estado, headers: H});
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {auth: {persistSession: false, autoRefreshToken: false}});
Deno.serve(async (q) => {
  if (q.method === "OPTIONS") return new Response(null, {headers: H});
  if (q.method !== "POST") return di(405, {error: "Método no permitido."});
  let x: Record<string, unknown>;
  try { x = await q.json(); } catch { return di(400, {error: "Datos incompletos."}); }
  const t = (k: string, max: number) => typeof x[k] === "string" ? (x[k] as string).trim().slice(0, max) : "";
  const correo = t("correo", 254).toLowerCase(), codigo = t("codigo", 80), clave = typeof x.clave === "string" ? x.clave : "", club = t("club", 60), nombre = t("nombre", 80);
  if (x.recuperar === true) {
    if (!correo || !codigo || clave.length < 10 || clave.length > 72) return di(400, {error: "Datos incompletos."});
    const {data: id, error: e} = await sb.rpc("usar_recuperacion", {p_correo: correo, p_codigo: codigo});
    if (e) { console.error("recuperar", e.code); return di(500, {error: "El servidor no respondió. Inténtalo de nuevo."}); }
    if (!id) return di(400, {error: "El código no es válido, venció o no corresponde a ese correo."});
    const r = await sb.auth.admin.updateUserById(id as string, {password: clave});
    if (r.error) { console.error("recuperar", r.error.status, r.error.code); return di(400, {error: "No se pudo cambiar la contraseña. Pide un código nuevo a tu administración."}); }
    return di(200, {ok: true});
  }
  if (!/^\S+@\S+\.\S+$/.test(correo) || !codigo || clave.length < 10 || clave.length > 72) return di(400, {error: "Datos incompletos."});
  const {error} = await sb.auth.admin.createUser({email: correo, password: clave, email_confirm: true, user_metadata: {codigo, ...(club && nombre ? {club, nombre} : {})}});
  if (error) { console.error("activar", error.status, error.code); return di(400, {error: /already|exists/i.test(error.message) ? "Ese correo ya tiene una cuenta. Entra con tu contraseña." : "El código no es válido, venció o no corresponde a ese correo."}); }
  return di(200, {ok: true});
});
