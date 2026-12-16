/**
 * E. INSTAGRAM — conexión social.
 * Muestra datos reales de la Graph API si la cuenta está conectada; si no, lo que el atleta
 * cargó a mano. Nunca inventa publicaciones: sin datos, muestra el estado vacío.
 */
import { motion } from "framer-motion";
import { ArrowUpRight, Camera, CircleCheck, CircleX, Clapperboard, Play, PlugZap } from "lucide-react";
import { useProfile } from "../store/profile";
import { isReel, mediaImage } from "../lib/instagram";
import { EASE, Empty, Img, SectionHeader, compact } from "./ui/primitives";

interface Item {
  id: string;
  image?: string;
  url: string;
  caption?: string;
  reel: boolean;
}

function StatusBadge({ status, mode, error }: { status: string; mode: string; error?: string }) {
  if (mode === "manual")
    return <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50"><Camera size={13} /> Contenido cargado manualmente</span>;
  const map = {
    connected: { icon: <CircleCheck size={13} />, text: "Cuenta conectada", cls: "text-emerald-400 border-emerald-400/40" },
    pending: { icon: <PlugZap size={13} />, text: "Pendiente de conexión", cls: "text-amber-300 border-amber-300/40" },
    error: { icon: <CircleX size={13} />, text: "Error de sincronización", cls: "text-red-400 border-red-400/40" },
  } as const;
  const s = map[status as keyof typeof map] ?? map.pending;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.2em] uppercase ${s.cls}`} title={error}>
      {s.icon} {s.text}
    </span>
  );
}

function Tile({ item, i, tall }: { item: Item; i: number; tall?: boolean }) {
  return (
    <motion.a
      href={item.url}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: EASE, delay: i * 0.05 }}
      className={`group relative block overflow-hidden bg-ink-700 ${tall ? "aspect-[9/16]" : "aspect-square"}`}
      aria-label={item.caption ? `Publicación: ${item.caption.slice(0, 80)}` : "Publicación de Instagram"}
    >
      {item.image ? (
        <Img src={item.image} alt={item.caption?.slice(0, 120) || "Publicación de Instagram"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <div className="h-full w-full grid place-items-center text-bone/30"><Camera /></div>
      )}
      <div className="absolute inset-0 bg-ink/0 group-hover:bg-ink/60 transition-colors duration-500" />
      {item.reel && <Play size={16} className="absolute right-3 top-3 fill-bone text-bone drop-shadow" />}
      {item.caption && <p className="absolute inset-x-3 bottom-3 text-xs leading-snug line-clamp-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{item.caption}</p>}
    </motion.a>
  );
}

export function InstagramSection() {
  const { profile } = useProfile();
  const ig = profile.instagram;
  const api = ig.api;
  const useApi = ig.mode === "api" && !!api.profile;

  const username = (useApi ? api.profile!.username : ig.username || profile.contact.instagram).replace(/^@/, "");
  const pic = useApi ? api.profile!.profilePictureUrl : ig.profilePic;
  const followers = useApi ? api.profile!.followersCount : ig.followers;
  const posts = useApi ? api.profile!.mediaCount : ig.posts;
  const bio = ig.bio; // la API básica no entrega la biografía: se escribe en el panel

  const items: Item[] = useApi
    ? (api.media ?? []).map((m) => ({ id: m.id, image: mediaImage(m), url: m.permalink, caption: m.caption, reel: isReel(m) }))
    : ig.manualPosts.map((m) => ({ id: m.id, image: m.image, url: m.url, caption: m.caption, reel: m.isReel }));
  const reels = items.filter((x) => x.reel).slice(0, 3);
  const feed = items.filter((x) => !x.reel).slice(0, 6);
  const profileUrl = username ? `https://instagram.com/${username}` : undefined;

  return (
    <section id="instagram" className="relative px-5 md:px-10 py-28 md:py-40 bg-ink-800">
      <SectionHeader index="05" kicker="Social Connection" title={<>On the<br />feed</>}>
        <StatusBadge status={api.status} mode={ig.mode} error={api.error} />
        {ig.mode === "api" && api.status === "error" && api.error && <p className="mt-3 text-red-300/80 text-xs">{api.error}</p>}
      </SectionHeader>

      <div className="grid gap-12 lg:grid-cols-12">
        {/* Perfil */}
        <div className="lg:col-span-4">
          <div className="flex items-center gap-5">
            <div className="relative h-20 w-20 shrink-0 rounded-full p-[2px] bg-gradient-to-tr from-accent to-bone/40">
              {pic ? <Img src={pic} alt={`Foto de perfil de ${username}`} className="h-full w-full rounded-full object-cover border-2 border-ink" /> : <div className="h-full w-full rounded-full bg-ink-700 border-2 border-ink grid place-items-center"><Camera size={22} className="text-bone/40" /></div>}
            </div>
            <div className="min-w-0">
              <div className="font-display text-2xl font-bold truncate">{username ? "@" + username : "Sin usuario"}</div>
              {useApi && api.profile!.name && <div className="text-bone/50 text-sm truncate">{api.profile!.name}</div>}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 border-y border-bone/15">
            <div className="py-5 pr-4">
              <div className="font-display text-4xl font-extrabold tabular-nums">{compact(followers)}</div>
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-bone/50 mt-1">Seguidores</div>
            </div>
            <div className="py-5 pl-4 border-l border-bone/15">
              <div className="font-display text-4xl font-extrabold tabular-nums">{compact(posts)}</div>
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-bone/50 mt-1">Publicaciones</div>
            </div>
          </div>

          {bio && <p className="mt-6 text-bone/70 leading-relaxed whitespace-pre-line">{bio}</p>}

          {profileUrl && (
            <a href={profileUrl} target="_blank" rel="noreferrer" className="group mt-8 inline-flex items-center gap-2 rounded-full bg-bone text-ink px-6 py-3 font-semibold hover:bg-accent transition-colors">
              Ver perfil <ArrowUpRight size={18} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          )}
          {useApi && api.lastSync && <div className="mt-4 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/35">Sincronizado {new Date(api.lastSync).toLocaleString("es")}</div>}
        </div>

        {/* Contenido */}
        <div className="lg:col-span-8 space-y-10">
          {items.length === 0 ? (
            <Empty>
              {ig.mode === "api" ? (api.status === "pending" ? "Conecta tu cuenta de Instagram en el panel admin" : "Sin publicaciones para mostrar") : "Agrega publicaciones y reels en el panel admin"}
            </Empty>
          ) : (
            <>
              {reels.length > 0 && (
                <div>
                  <div className="mb-4 flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] uppercase text-bone/50"><Clapperboard size={13} /> Reels destacados</div>
                  <div className="grid grid-cols-3 gap-2 md:gap-4">{reels.map((r, i) => <Tile key={r.id} item={r} i={i} tall />)}</div>
                </div>
              )}
              {feed.length > 0 && (
                <div>
                  <div className="mb-4 font-mono text-[10px] tracking-[0.3em] uppercase text-bone/50">Últimas publicaciones</div>
                  <div className="grid grid-cols-3 gap-2 md:gap-4">{feed.map((r, i) => <Tile key={r.id} item={r} i={i} />)}</div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
