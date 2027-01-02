/* Trae los entrenamientos de la cuenta de Garmin de cada deportista con su clave de la API personal (solo lectura, uso propio y no comercial).
   La clave entra una vez, se guarda cifrada y nunca vuelve a salir de aquí ni va a los registros. */
import {createClient} from "npm:@supabase/supabase-js@2";
const H = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS"};
const di = (estado: number, x: unknown) => new Response(JSON.stringify(x), {status: estado, headers: {...H, "Content-Type": "application/json"}});
const G = "https://personal.connectapi.garmin.com", MAX = 25 * 1024 * 1024, op = {auth: {persistSession: false, autoRefreshToken: false}};
class Falla extends Error { constructor(public estado: number, t: string) { super(t); } }
const pedir = async (ruta: string, autorizacion: string, method = "GET") => {
  let r: Response;
  try { r = await fetch(G + ruta, {method, headers: {Authorization: autorizacion, Accept: "*/*"}, signal: AbortSignal.timeout(40_000)}); } catch { throw new Falla(504, "Garmin no respondió. Inténtalo en unos minutos."); }
  if (r.status === 429) throw new Falla(429, "Garmin pide esperar antes de traer más. Inténtalo en una hora.");
  if (r.status >= 500) throw new Falla(502, "Garmin tiene un problema en este momento. Inténtalo más tarde.");
  return r;
};
type Guardado = {clave: string; pase?: string; vence?: number};
const RECHAZO = "Garmin no aceptó la clave. Puede estar incompleta, vencida o eliminada. Crea una nueva y pégala aquí.";
async function pase(clave: string): Promise<Guardado> {
  const r = await pedir("/personalapitoken-service/personal-api/personal-api-key/token", `ApiKey ${clave}`, "POST"), t = await r.text();
  if (!r.ok) { console.error("garmin pase", r.status); throw new Falla(422, RECHAZO); }
  let x: Record<string, unknown> | string = t.trim();
  try { x = JSON.parse(t); } catch { /* puede venir como texto */ }
  const p = typeof x === "string" ? x : x?.access_token ?? x?.accessToken ?? x?.token, s = Number(typeof x === "object" && x ? x.expires_in ?? x.expiresIn ?? 86400 : 86400);
  if (typeof p !== "string" || !/^[\w.\-~+/=]{10,}$/.test(p)) { console.error("garmin pase con forma nueva", typeof x === "object" && x ? Object.keys(x).join() : "texto"); throw new Falla(502, "Garmin respondió de una forma que la app no conoce. Avisa a Nexora."); }
  return {clave, pase: p, vence: Date.now() + Math.max(60, Math.min(86400, s > 0 ? s : 86400) - 600) * 1000};
}
Deno.serve(async (q) => {
  if (q.method === "OPTIONS") return new Response(null, {headers: H});
  if (q.method !== "POST") return di(405, {error: "Método no permitido."});
  if (Number(q.headers.get("content-length") ?? 0) > 20_000) return di(413, {error: "Datos incompletos."});
  let x: Record<string, unknown>;
  try { x = await q.json(); } catch { return di(400, {error: "Datos incompletos."}); }
  const atleta = typeof x?.atleta === "string" ? x.atleta : "";
  if (!/^[0-9a-f-]{36}$/i.test(atleta)) return di(400, {error: "Datos incompletos."});
  /* con la sesión de quien llama: solo la propia persona usa su cuenta de Garmin */
  const yo = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {...op, global: {headers: {Authorization: q.headers.get("Authorization") ?? ""}}}), {data: soy, error: e0} = await yo.rpc("soy", {a: atleta});
  if (e0 || soy !== true) return di(403, {error: "Solo la propia persona puede usar su cuenta de Garmin."});
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, op), bd = async (f: string, a: Record<string, unknown>) => { const {data, error} = await sb.rpc(f, a); if (error) { console.error("garmin", f, error.code); throw new Falla(500, "El servidor no respondió. Inténtalo de nuevo."); } return data; };
  try {
    if (x.hacer === "conectar") {
      const clave = typeof x.clave === "string" ? x.clave.trim().replace(/^ApiKey\s+/i, "") : "";
      if (!/^[\x21-\x7e]{8,4000}$/.test(clave)) return di(400, {error: "Pega la clave completa, sin espacios."});
      await bd("garmin_guardar", {p_atleta: atleta, p_valor: JSON.stringify(await pase(clave)), p_mapa: x.mapa !== false});
      return di(200, {bien: true});
    }
    const fila = ((await bd("garmin_leer", {p_atleta: atleta})) as {valor: string; mapa: boolean; omitidas: number[]}[])[0];
    if (!fila) return di(404, {error: "Conecta primero tu cuenta de Garmin."});
    let g = JSON.parse(fila.valor) as Guardado, antes = fila.valor;
    const anotar = async (n: Guardado | null, rechazada: boolean) => { const v = n ? JSON.stringify(n) : null; await bd("garmin_anotar", {p_atleta: atleta, p_antes: antes, p_valor: v, p_rechazada: rechazada}); if (v) antes = v; };
    const renovar = async () => { try { g = await pase(g.clave); } catch (e) { if (e instanceof Falla && e.estado === 422) await anotar(null, true); throw e; } await anotar(g, false); };
    const traer = async (ruta: string) => { if (!g.pase || (g.vence ?? 0) < Date.now()) await renovar(); let r = await pedir(ruta, `Bearer ${g.pase}`); if (r.status === 401) { await r.body?.cancel(); await renovar(); r = await pedir(ruta, `Bearer ${g.pase}`); } return r; };
    if (x.hacer === "lista") {
      const desde = typeof x.desde === "string" && /^\d{4}-\d\d-\d\d$/.test(x.desde) ? x.desde : null;
      if (!desde) return di(400, {error: "Datos incompletos."});
      const r = await traer(`/activitylist-service/activities/search/activities?start=${Math.max(0, Math.min(5000, Math.floor(Number(x.inicio) || 0)))}&limit=99&startDate=${desde}`);
      if (!r.ok) { console.error("garmin lista", r.status); throw new Falla(502, "Garmin no entregó la lista de actividades. Inténtalo más tarde."); }
      const L = r.status === 204 ? [] : await r.json(), fuera = new Set(fila.omitidas.map(Number));
      await anotar(null, false);
      return di(200, {mapa: fila.mapa, total: Array.isArray(L) ? L.length : 0, actividades: (Array.isArray(L) ? L : []).map((a) => ({id: Number(a?.activityId), nombre: typeof a?.activityName === "string" ? a.activityName.slice(0, 80) : "", fecha: typeof a?.startTimeLocal === "string" ? a.startTimeLocal.slice(0, 10) : ""})).filter((a) => Number.isSafeInteger(a.id) && a.id > 0 && !fuera.has(a.id))});
    }
    if (x.hacer === "archivo") {
      const id = Number(x.id);
      if (!Number.isSafeInteger(id) || id <= 0) return di(400, {error: "Datos incompletos."});
      const r = await traer(`/download-service/files/activity/${id}`);
      if (r.status === 404 || r.status === 204) return di(404, {error: "Esa actividad no tiene archivo.", sinArchivo: true});
      if (!r.ok) { console.error("garmin archivo", r.status); throw new Falla(502, "Garmin no entregó el archivo. Inténtalo más tarde."); }
      const b = await r.arrayBuffer();
      if (b.byteLength > MAX) return di(413, {error: "El archivo pesa demasiado.", sinArchivo: true});
      return new Response(b, {headers: {...H, "Content-Type": "application/octet-stream"}});
    }
    return di(400, {error: "Datos incompletos."});
  } catch (e) {
    if (e instanceof Falla) return di(e.estado, {error: e.message});
    console.error("garmin", (e as Error).name);
    return di(500, {error: "El servidor no respondió. Inténtalo de nuevo."});
  }
});
