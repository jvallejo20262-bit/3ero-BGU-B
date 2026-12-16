/**
 * Integración real con Instagram (API de Instagram con inicio de sesión de Instagram,
 * parte de la Graph API de Meta). Requisitos:
 *  - Cuenta de Instagram profesional (Business o Creator).
 *  - Una app en developers.facebook.com con el producto "Instagram" y el permiso
 *    `instagram_business_basic`.
 *
 * Nada aquí simula datos: si no hay token o la API falla, el widget lo dice.
 *
 * Flujo:
 *  1. `authorizeUrl()` lleva al atleta a Instagram para dar permiso.
 *  2. Instagram vuelve a `redirectUri` con `?code=…`.
 *  3. El `code` se cambia por un token en TU servidor (necesita el App Secret,
 *     que nunca debe estar en el navegador). Ver `server/instagram-auth.mjs`.
 *  4. Con el token, `fetchProfile()` y `fetchMedia()` leen la cuenta.
 *  Alternativa: pegar en el panel un token de larga duración generado en el panel de Meta.
 */
import type { InstagramApiMedia, InstagramApiProfile } from "../types";

const GRAPH = "https://graph.instagram.com";
const STATE_KEY = "ai.instagram.oauthState";

export class InstagramError extends Error {
  constructor(message: string, public code?: number) {
    super(message);
  }
}

async function graph<T>(path: string, token: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams({ ...params, access_token: token });
  let res: Response;
  try {
    res = await fetch(`${GRAPH}${path}?${qs}`);
  } catch {
    throw new InstagramError("No se pudo conectar con Instagram (sin internet o bloqueado).");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error ?? {};
    // 190 = token inválido o vencido
    const msg = e.code === 190 ? "El token venció o no es válido. Vuelve a conectar la cuenta." : e.message || `Error HTTP ${res.status}`;
    throw new InstagramError(msg, e.code);
  }
  return json as T;
}

export function authorizeUrl(appId: string, redirectUri: string): string {
  const state = Math.random().toString(36).slice(2);
  sessionStorage.setItem(STATE_KEY, state);
  const qs = new URLSearchParams({
    client_id: appId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "instagram_business_basic",
    state,
  });
  return `https://www.instagram.com/oauth/authorize?${qs}`;
}

/** Lee `?code=` al volver de Instagram. Devuelve null si no hay retorno de OAuth. */
export function readOAuthReturn(): { code?: string; error?: string } | null {
  const qs = new URLSearchParams(window.location.search);
  if (!qs.has("code") && !qs.has("error")) return null;
  const expected = sessionStorage.getItem(STATE_KEY);
  sessionStorage.removeItem(STATE_KEY);
  // Limpia la URL para que el código no quede a la vista.
  window.history.replaceState({}, "", window.location.pathname + window.location.hash);
  if (qs.get("error")) return { error: qs.get("error_description") || "Permiso rechazado en Instagram." };
  if (!expected || qs.get("state") !== expected) return { error: "La respuesta de Instagram no coincide con la solicitud (state)." };
  // Instagram añade "#_" al final del code
  return { code: (qs.get("code") || "").replace(/#_$/, "") };
}

/** Cambia el `code` por un token llamando a tu servidor. */
export async function exchangeCode(tokenEndpoint: string, code: string, redirectUri: string) {
  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, redirectUri }),
  }).catch(() => {
    throw new InstagramError("No se pudo contactar al servidor de tokens.");
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) throw new InstagramError(json.error || "El servidor no devolvió un token.");
  return { accessToken: String(json.access_token), expiresAt: json.expires_in ? Date.now() + json.expires_in * 1000 : undefined };
}

/** Renueva un token de larga duración (válido 60 días; se puede renovar si tiene más de 24 h). */
export async function refreshToken(token: string) {
  const json = await graph<{ access_token: string; expires_in: number }>("/refresh_access_token", token, { grant_type: "ig_refresh_token" });
  return { accessToken: json.access_token, expiresAt: Date.now() + json.expires_in * 1000 };
}

export async function fetchProfile(token: string): Promise<InstagramApiProfile> {
  const j = await graph<{
    username: string;
    name?: string;
    profile_picture_url?: string;
    followers_count?: number;
    media_count?: number;
  }>("/me", token, { fields: "user_id,username,name,profile_picture_url,followers_count,media_count" });
  return {
    username: j.username,
    name: j.name,
    profilePictureUrl: j.profile_picture_url,
    followersCount: j.followers_count,
    mediaCount: j.media_count,
  };
}

export async function fetchMedia(token: string, limit = 12): Promise<InstagramApiMedia[]> {
  const j = await graph<{ data: Array<Record<string, string>> }>("/me/media", token, {
    fields: "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp",
    limit: String(limit),
  });
  return (j.data ?? []).map((m) => ({
    id: m.id,
    caption: m.caption,
    mediaType: m.media_type as InstagramApiMedia["mediaType"],
    mediaProductType: m.media_product_type,
    mediaUrl: m.media_url,
    thumbnailUrl: m.thumbnail_url,
    permalink: m.permalink,
    timestamp: m.timestamp,
  }));
}

export const isReel = (m: InstagramApiMedia) => m.mediaProductType === "REELS" || m.mediaType === "VIDEO";
export const mediaImage = (m: InstagramApiMedia) => (m.mediaType === "VIDEO" ? m.thumbnailUrl : m.mediaUrl) ?? m.thumbnailUrl;
