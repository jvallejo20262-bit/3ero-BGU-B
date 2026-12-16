/**
 * Servidor mínimo para el login de Instagram (sin dependencias, Node 18+).
 *
 * Cambia el `code` que devuelve Instagram por un token de larga duración (60 días).
 * Existe porque ese cambio necesita el App Secret, y el App Secret NUNCA debe estar
 * en el navegador ni en el código del widget.
 *
 * Uso:
 *   IG_APP_ID=... IG_APP_SECRET=... ALLOWED_ORIGIN=http://localhost:5173 node server/instagram-auth.mjs
 * En el panel admin, "Endpoint de token" = http://localhost:8787/instagram/token
 */
import http from "node:http";

const { IG_APP_ID, IG_APP_SECRET, ALLOWED_ORIGIN = "http://localhost:5173", PORT = "8787" } = process.env;
if (!IG_APP_ID || !IG_APP_SECRET) {
  console.error("Faltan las variables IG_APP_ID e IG_APP_SECRET.");
  process.exit(1);
}

const send = (res, status, body) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(body));
};

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return send(res, 204, {});
    if (req.method !== "POST" || req.url !== "/instagram/token") return send(res, 404, { error: "Not found" });
    let raw = "";
    for await (const chunk of req) raw += chunk;
    try {
      const { code, redirectUri } = JSON.parse(raw || "{}");
      if (!code || !redirectUri) return send(res, 400, { error: "Faltan code o redirectUri." });

      // 1) code -> token corto (1 hora)
      const short = await fetch("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        body: new URLSearchParams({
          client_id: IG_APP_ID,
          client_secret: IG_APP_SECRET,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
          code,
        }),
      }).then((r) => r.json());
      if (!short.access_token) return send(res, 400, { error: short.error_message || "Instagram rechazó el code." });

      // 2) token corto -> token largo (60 días)
      const qs = new URLSearchParams({ grant_type: "ig_exchange_token", client_secret: IG_APP_SECRET, access_token: short.access_token });
      const long = await fetch(`https://graph.instagram.com/access_token?${qs}`).then((r) => r.json());
      if (!long.access_token) return send(res, 400, { error: long.error?.message || "No se pudo obtener el token largo." });

      send(res, 200, { access_token: long.access_token, expires_in: long.expires_in });
    } catch (e) {
      send(res, 500, { error: "Error del servidor: " + e.message });
    }
  })
  .listen(Number(PORT), () => console.log(`Instagram auth en http://localhost:${PORT}/instagram/token`));
