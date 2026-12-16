/**
 * Estado global del perfil.
 * Orden de carga: borrador del panel (localStorage) → `profile.json` publicado → datos demo.
 * Así el atleta edita en su navegador y, cuando quiere publicar, exporta el JSON.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { AthleteProfile } from "../types";
import { createDemoProfile, createEmptyProfile } from "../data/demo";
import { exchangeCode, fetchMedia, fetchProfile, readOAuthReturn, refreshToken, InstagramError } from "../lib/instagram";
import { refToDataUri } from "../lib/media";

const KEY = "ai.profile.v1";

interface Ctx {
  profile: AthleteProfile;
  ready: boolean;
  update: (fn: (draft: AthleteProfile) => void) => void;
  replace: (p: AthleteProfile) => void;
  resetDemo: () => void;
  startEmpty: () => void;
  syncInstagram: () => Promise<void>;
  exportJson: () => Promise<string>;
}

const ProfileContext = createContext<Ctx | null>(null);

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

function hexToRgb(hex: string) {
  const m = hex.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? `${parseInt(m[1], 16)} ${parseInt(m[2], 16)} ${parseInt(m[3], 16)}` : "198 255 61";
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<AthleteProfile>(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      /* JSON dañado: se ignora */
    }
    return createDemoProfile();
  });
  const [ready, setReady] = useState(() => !!localStorage.getItem(KEY));
  const profileRef = useRef(profile);
  profileRef.current = profile;

  // Perfil publicado (profile.json junto al index.html), solo si no hay borrador local.
  useEffect(() => {
    if (ready) return;
    fetch("./profile.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => p && p.version === 1 && setProfile(p))
      .catch(() => {})
      .finally(() => setReady(true));
  }, [ready]);

  // Guardado automático
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(profile));
      } catch {
        console.warn("No se pudo guardar el perfil (almacenamiento lleno).");
      }
    }, 300);
    return () => clearTimeout(t);
  }, [profile, ready]);

  // Color de acento
  useEffect(() => {
    document.documentElement.style.setProperty("--accent", hexToRgb(profile.accent));
  }, [profile.accent]);

  const update = useCallback((fn: (d: AthleteProfile) => void) => {
    setProfile((p) => {
      const d = clone(p);
      fn(d);
      return d;
    });
  }, []);

  const syncInstagram = useCallback(async () => {
    const api = profileRef.current.instagram.api;
    let token = api.accessToken;
    if (!token) return;
    try {
      // Renueva si vence en menos de 7 días
      if (api.tokenExpiresAt && api.tokenExpiresAt - Date.now() < 7 * 864e5) {
        const r = await refreshToken(token).catch(() => null);
        if (r) {
          token = r.accessToken;
          update((d) => {
            d.instagram.api.accessToken = r.accessToken;
            d.instagram.api.tokenExpiresAt = r.expiresAt;
          });
        }
      }
      const [prof, media] = await Promise.all([fetchProfile(token), fetchMedia(token)]);
      update((d) => {
        d.instagram.api.status = "connected";
        d.instagram.api.error = undefined;
        d.instagram.api.lastSync = Date.now();
        d.instagram.api.profile = prof;
        d.instagram.api.media = media;
      });
    } catch (e) {
      update((d) => {
        d.instagram.api.status = "error";
        d.instagram.api.error = e instanceof InstagramError ? e.message : "Error desconocido al sincronizar.";
      });
    }
  }, [update]);

  // Vuelta del login de Instagram (?code=…)
  useEffect(() => {
    const ret = readOAuthReturn();
    if (!ret) return;
    if (ret.error) {
      update((d) => {
        d.instagram.api.status = "error";
        d.instagram.api.error = ret.error;
      });
      return;
    }
    const { tokenEndpoint, redirectUri } = profileRef.current.instagram.api;
    if (!tokenEndpoint) {
      update((d) => {
        d.instagram.api.status = "error";
        d.instagram.api.error = "Falta el endpoint de token en el panel admin.";
      });
      return;
    }
    exchangeCode(tokenEndpoint, ret.code!, redirectUri)
      .then(({ accessToken, expiresAt }) => {
        update((d) => {
          d.instagram.mode = "api";
          d.instagram.api.accessToken = accessToken;
          d.instagram.api.tokenExpiresAt = expiresAt;
        });
        setTimeout(syncInstagram, 0);
      })
      .catch((e) =>
        update((d) => {
          d.instagram.api.status = "error";
          d.instagram.api.error = e.message;
        }),
      );
  }, [update, syncInstagram]);

  // Sincroniza al abrir si la cuenta está conectada y los datos tienen más de 1 hora
  useEffect(() => {
    const api = profileRef.current.instagram.api;
    if (ready && profileRef.current.instagram.mode === "api" && api.accessToken && (!api.lastSync || Date.now() - api.lastSync > 36e5)) {
      syncInstagram();
    }
  }, [ready, syncInstagram]);

  /** JSON listo para publicar: imágenes incrustadas y SIN el token de acceso. */
  const exportJson = useCallback(async () => {
    const p = clone(profileRef.current);
    delete p.instagram.api.accessToken;
    delete p.instagram.api.tokenExpiresAt;
    const inline = async (s?: string) => (s?.startsWith("idb:") ? await refToDataUri(s) : s);
    p.identity.heroPhoto = (await inline(p.identity.heroPhoto)) ?? "";
    for (const ph of p.photos) ph.src = (await inline(ph.src)) ?? "";
    for (const s of p.sponsors) s.logo = await inline(s.logo);
    for (const m of p.instagram.manualPosts) m.image = (await inline(m.image)) ?? "";
    p.instagram.profilePic = await inline(p.instagram.profilePic);
    return JSON.stringify(p, null, 2);
  }, []);

  const value: Ctx = {
    profile,
    ready,
    update,
    replace: setProfile,
    resetDemo: () => setProfile(createDemoProfile()),
    startEmpty: () => setProfile(createEmptyProfile()),
    syncInstagram,
    exportJson,
  };

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const c = useContext(ProfileContext);
  if (!c) throw new Error("useProfile fuera de ProfileProvider");
  return c;
}
