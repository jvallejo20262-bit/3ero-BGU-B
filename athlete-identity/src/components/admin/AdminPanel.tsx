/**
 * Panel administrativo: el atleta edita todo el contenido sin tocar código.
 * Los cambios se guardan solos en este navegador. Para publicarlos: pestaña "Datos" → Exportar.
 */
import { AnimatePresence, motion } from "framer-motion";
import { Download, RefreshCw, Unplug, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { JOURNEY_KINDS, PHOTO_CATEGORIES, type AthleteProfile, type JourneyKind, type ManualPost, type PersonalBest, type Photo, type PhotoCategory, type Race, type Sponsor, type JourneyItem } from "../../types";
import { useProfile } from "../../store/profile";
import { authorizeUrl } from "../../lib/instagram";
import { deleteImage, saveImage, uid } from "../../lib/media";
import { Img } from "../ui/primitives";
import { Area, Check, ImageInput, ListEditor, Note, Num, Row, Select, Text } from "./fields";

const TABS = ["Identidad", "Rendimiento", "Trayectoria", "Fotos", "Instagram", "Sponsors", "Competencias", "Contacto", "Datos"] as const;
type Tab = (typeof TABS)[number];

type Upd = (fn: (d: AthleteProfile) => void) => void;

function IdentityTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const id = p.identity;
  const set = (patch: Partial<typeof id>) => update((d) => Object.assign(d.identity, patch));
  return (
    <div className="space-y-4">
      <Row>
        <Text label="Nombre" value={id.firstName} onChange={(v) => set({ firstName: v })} />
        <Text label="Apellido" value={id.lastName} onChange={(v) => set({ lastName: v })} />
      </Row>
      <Text label="Disciplinas" hint="separadas por coma" value={id.disciplines.join(", ")} onChange={(v) => set({ disciplines: v.split(",").map((s) => s.trim()).filter(Boolean) })} />
      <Row>
        <Text label="Ciudad" value={id.city} onChange={(v) => set({ city: v })} />
        <Text label="País" value={id.country} onChange={(v) => set({ country: v })} />
      </Row>
      <Row>
        <Text label="Categoría" value={id.category} onChange={(v) => set({ category: v })} placeholder="Élite, Sub-23…" />
        <Text label="Dorsal / número" value={id.bib ?? ""} onChange={(v) => set({ bib: v })} />
      </Row>
      <Text label="Lema" value={id.motto} onChange={(v) => set({ motto: v })} />
      <Area label="Biografía" rows={5} value={id.bio} onChange={(v) => set({ bio: v })} />
      <ImageInput label="Fotografía principal" value={id.heroPhoto} onChange={(v) => set({ heroPhoto: v })} />
      <label className="block">
        <span className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50">Color de acento</span>
        <div className="flex items-center gap-3">
          <input type="color" value={p.accent} onChange={(e) => update((d) => (d.accent = e.target.value))} className="h-10 w-14 rounded bg-transparent" />
          {["#C6FF3D", "#FF6A2B", "#5BC8FF", "#EDEDE8", "#FF3D6E"].map((c) => (
            <button key={c} type="button" aria-label={`Color ${c}`} onClick={() => update((d) => (d.accent = c))} className={`h-7 w-7 rounded-full border ${p.accent === c ? "border-bone" : "border-transparent"}`} style={{ background: c }} />
          ))}
        </div>
      </label>
    </div>
  );
}

function PerformanceTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const pf = p.performance;
  const set = (patch: Partial<typeof pf>) => update((d) => Object.assign(d.performance, patch));
  return (
    <div className="space-y-5">
      <Note>Escribe solo cifras reales. Deja vacío lo que no quieras mostrar.</Note>
      <Row>
        <Num label="Competencias" value={pf.competitions} onChange={(v) => set({ competitions: v })} />
        <Num label="Podios" value={pf.podiums} onChange={(v) => set({ podiums: v })} />
        <Num label="Victorias" value={pf.wins} onChange={(v) => set({ wins: v })} />
        <Num label="Distancia (km)" value={pf.distanceKm} onChange={(v) => set({ distanceKm: v })} />
      </Row>
      <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50 pt-2">Marcas y récords personales</div>
      <ListEditor<PersonalBest>
        items={pf.personalBests}
        onChange={(personalBests) => set({ personalBests })}
        create={() => ({ label: "", value: "", event: "", date: "", isRecord: false })}
        addLabel="Agregar marca"
        title={(x) => x.label}
        render={(x, s) => (
          <>
            <Row>
              <Text label="Prueba" value={x.label} onChange={(v) => s({ label: v })} placeholder="10K" />
              <Text label="Marca" value={x.value} onChange={(v) => s({ value: v })} placeholder="38:42" />
            </Row>
            <Row>
              <Text label="Evento" value={x.event ?? ""} onChange={(v) => s({ event: v })} />
              <Text label="Fecha" type="date" value={x.date ?? ""} onChange={(v) => s({ date: v })} />
            </Row>
            <Check label="Es un récord" checked={!!x.isRecord} onChange={(v) => s({ isRecord: v })} />
          </>
        )}
      />
    </div>
  );
}

function JourneyTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  return (
    <ListEditor<JourneyItem>
      items={p.journey}
      onChange={(journey) => update((d) => (d.journey = journey))}
      create={() => ({ year: String(new Date().getFullYear()), title: "", text: "", kind: "achievement" })}
      addLabel="Agregar hito"
      title={(x) => `${x.year} · ${x.title}`}
      render={(x, s) => (
        <>
          <Row>
            <Text label="Año" value={x.year} onChange={(v) => s({ year: v })} />
            <Select<JourneyKind> label="Tipo" value={x.kind} options={JOURNEY_KINDS} onChange={(v) => s({ kind: v })} />
          </Row>
          <Text label="Título" value={x.title} onChange={(v) => s({ title: v })} />
          <Area label="Texto" value={x.text} onChange={(v) => s({ text: v })} />
        </>
      )}
    />
  );
}

function PhotosTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const collections = [...new Set(p.photos.map((x) => x.collection).filter(Boolean))] as string[];

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(files.length);
    for (const f of Array.from(files)) {
      const { ref, ratio } = await saveImage(f);
      update((d) => d.photos.unshift({ id: uid(), src: ref, ratio, caption: "", category: "training" }));
      setBusy((n) => n - 1);
    }
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => input.current?.click()} className="w-full rounded-lg border border-dashed border-accent/50 py-8 text-center hover:bg-accent/5 transition">
        <Upload className="mx-auto mb-2 text-accent" />
        <div className="text-sm">{busy ? `Subiendo ${busy}…` : "Subir fotografías"}</div>
        <div className="text-xs text-bone/40 mt-1">Puedes elegir varias a la vez</div>
      </button>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      {p.photos.some((x) => x.demo) && (
        <button type="button" onClick={() => update((d) => (d.photos = d.photos.filter((x) => !x.demo)))} className="text-xs text-amber-300 underline underline-offset-4">
          Quitar todas las fotos demo
        </button>
      )}
      <datalist id="collections">{collections.map((c) => <option key={c} value={c} />)}</datalist>
      <ListEditor<Photo>
        items={p.photos}
        onChange={(photos) => {
          const gone = p.photos.filter((x) => !photos.some((y) => y.id === x.id));
          gone.forEach((g) => deleteImage(g.src));
          update((d) => (d.photos = photos));
        }}
        create={() => ({ src: "", caption: "", category: "training", ratio: "portrait" })}
        addLabel="Agregar foto por URL"
        title={(x) => x.caption || (x.demo ? "Demo" : "")}
        render={(x, s) => (
          <div className="flex gap-3">
            <div className="h-24 w-20 shrink-0 overflow-hidden rounded bg-ink-700">{x.src && <Img src={x.src} alt="" className="h-full w-full object-cover" />}</div>
            <div className="flex-1 space-y-2">
              {!x.src.startsWith("idb:") && !x.src.startsWith("data:") && <Text label="URL de la imagen" value={x.src} onChange={(v) => s({ src: v })} />}
              <Text label="Pie de foto" value={x.caption} onChange={(v) => s({ caption: v })} />
              <Row>
                <Select<PhotoCategory> label="Categoría" value={x.category} options={PHOTO_CATEGORIES} onChange={(v) => s({ category: v })} />
                <Select label="Formato" value={x.ratio} options={[{ id: "portrait", label: "Vertical" }, { id: "landscape", label: "Horizontal" }, { id: "square", label: "Cuadrada" }]} onChange={(v) => s({ ratio: v })} />
              </Row>
              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50">Colección</span>
                <input list="collections" className="w-full rounded-md bg-ink-700 border border-bone/10 px-3 py-2.5 text-sm focus:outline-none focus:border-accent" value={x.collection ?? ""} placeholder="Opcional: Maratón 2026…" onChange={(e) => s({ collection: e.target.value || undefined })} />
              </label>
            </div>
          </div>
        )}
      />
    </div>
  );
}

function InstagramTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const { syncInstagram } = useProfile();
  const ig = p.instagram;
  const api = ig.api;
  const [token, setToken] = useState("");
  const [syncing, setSyncing] = useState(false);
  const setIg = (patch: Partial<typeof ig>) => update((d) => Object.assign(d.instagram, patch));
  const setApi = (patch: Partial<typeof api>) => update((d) => Object.assign(d.instagram.api, patch));
  const sync = async () => {
    setSyncing(true);
    await syncInstagram();
    setSyncing(false);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 rounded-lg border border-bone/10 p-1">
        {(["api", "manual"] as const).map((m) => (
          <button key={m} type="button" onClick={() => setIg({ mode: m })} className={`rounded-md py-2 text-sm ${ig.mode === m ? "bg-bone text-ink font-semibold" : "text-bone/60"}`}>
            {m === "api" ? "Conexión real (API)" : "Carga manual"}
          </button>
        ))}
      </div>

      <Text label="Usuario" value={ig.username} onChange={(v) => setIg({ username: v.replace(/^@/, "") })} placeholder="tu_usuario" />
      <Area label="Biografía" value={ig.bio} onChange={(v) => setIg({ bio: v })} />

      {ig.mode === "api" ? (
        <>
          <Note>
            Estado: <b className={api.status === "connected" ? "text-emerald-400" : api.status === "error" ? "text-red-400" : "text-amber-300"}>{api.status === "connected" ? "Cuenta conectada" : api.status === "error" ? "Error de sincronización" : "Pendiente de conexión"}</b>
            {api.error && <div className="mt-1 text-red-300">{api.error}</div>}
            {api.lastSync && <div className="mt-1">Última sincronización: {new Date(api.lastSync).toLocaleString("es")}</div>}
            {api.tokenExpiresAt && <div className="mt-1">El token vence: {new Date(api.tokenExpiresAt).toLocaleDateString("es")} (se renueva solo)</div>}
          </Note>
          <Note tone="warn">Necesitas una cuenta profesional (Business o Creator) y una app en Meta for Developers con el permiso instagram_business_basic. Pasos en el README.</Note>

          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50">Opción 1 · Inicio de sesión con Instagram</div>
          <Text label="Instagram App ID" value={api.appId} onChange={(v) => setApi({ appId: v.trim() })} />
          <Text label="Redirect URI" hint="igual que en Meta" value={api.redirectUri} onChange={(v) => setApi({ redirectUri: v.trim() })} />
          <Text label="Endpoint de token" hint="tu servidor" value={api.tokenEndpoint} onChange={(v) => setApi({ tokenEndpoint: v.trim() })} placeholder="https://tu-servidor/instagram/token" />
          <button
            type="button"
            disabled={!api.appId || !api.redirectUri || !api.tokenEndpoint}
            onClick={() => (window.location.href = authorizeUrl(api.appId, api.redirectUri))}
            className="w-full rounded-md bg-accent py-3 text-sm font-bold text-ink disabled:opacity-30"
          >
            Conectar con Instagram
          </button>

          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50 pt-2">Opción 2 · Pegar token de acceso</div>
          <Text label="Token de larga duración" type="password" value={token} onChange={setToken} placeholder="Generado en el panel de tu app en Meta" />
          <button
            type="button"
            disabled={!token}
            onClick={() => {
              setApi({ accessToken: token.trim(), tokenExpiresAt: Date.now() + 60 * 864e5 });
              setToken("");
              setTimeout(sync, 0);
            }}
            className="w-full rounded-md border border-bone/20 py-3 text-sm disabled:opacity-30 hover:border-accent"
          >
            Guardar token y sincronizar
          </button>
          <Note>El token se guarda solo en este navegador y nunca se incluye al exportar.</Note>

          {api.accessToken && (
            <div className="flex gap-2">
              <button type="button" onClick={sync} className="flex-1 inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 py-2.5 text-sm hover:border-accent">
                <RefreshCw size={14} className={syncing ? "animate-spin" : ""} /> Sincronizar ahora
              </button>
              <button type="button" onClick={() => setApi({ accessToken: undefined, tokenExpiresAt: undefined, status: "pending", profile: undefined, media: undefined, error: undefined, lastSync: undefined })} className="inline-flex items-center gap-2 rounded-md border border-bone/20 px-3 py-2.5 text-sm hover:border-red-400 hover:text-red-300">
                <Unplug size={14} /> Desconectar
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <ImageInput label="Foto de perfil" value={ig.profilePic} onChange={(v) => setIg({ profilePic: v })} />
          <Row>
            <Num label="Seguidores" value={ig.followers} onChange={(v) => setIg({ followers: v ?? undefined })} />
            <Num label="Publicaciones" value={ig.posts} onChange={(v) => setIg({ posts: v ?? undefined })} />
          </Row>
          <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50 pt-2">Publicaciones y reels</div>
          <ListEditor<ManualPost>
            items={ig.manualPosts}
            onChange={(manualPosts) => setIg({ manualPosts })}
            create={() => ({ image: "", url: "", caption: "", isReel: false })}
            addLabel="Agregar publicación"
            title={(x) => (x.isReel ? "Reel" : "Post")}
            render={(x, s) => (
              <>
                <ImageInput label="Imagen (portada)" value={x.image} onChange={(v) => s({ image: v })} />
                <Text label="Enlace de la publicación" value={x.url} onChange={(v) => s({ url: v })} placeholder="https://www.instagram.com/p/…" />
                <Area label="Texto" rows={2} value={x.caption} onChange={(v) => s({ caption: v })} />
                <Check label="Es un reel" checked={x.isReel} onChange={(v) => s({ isReel: v })} />
              </>
            )}
          />
        </>
      )}
    </div>
  );
}

function SponsorsTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  return (
    <ListEditor<Sponsor>
      items={p.sponsors}
      onChange={(sponsors) => update((d) => (d.sponsors = sponsors))}
      create={() => ({ name: "", logo: "", url: "", type: "Patrocinador" })}
      addLabel="Agregar sponsor"
      title={(x) => x.name}
      render={(x, s) => (
        <>
          <Row>
            <Text label="Nombre" value={x.name} onChange={(v) => s({ name: v })} />
            <Text label="Tipo de colaboración" value={x.type} onChange={(v) => s({ type: v })} />
          </Row>
          <Text label="Página web" value={x.url ?? ""} onChange={(v) => s({ url: v })} placeholder="https://…" />
          <ImageInput label="Logotipo" value={x.logo} onChange={(v) => s({ logo: v })} />
        </>
      )}
    />
  );
}

function RacesTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  return (
    <ListEditor<Race>
      items={p.races}
      onChange={(races) => update((d) => (d.races = races))}
      create={() => ({ name: "", date: "", location: "", discipline: "", distance: "" })}
      addLabel="Agregar competencia"
      title={(x) => x.name}
      render={(x, s) => (
        <>
          <Text label="Evento" value={x.name} onChange={(v) => s({ name: v })} />
          <Row>
            <Text label="Fecha y hora" type="datetime-local" value={x.date} onChange={(v) => s({ date: v })} />
            <Text label="Ubicación" value={x.location} onChange={(v) => s({ location: v })} />
          </Row>
          <Row>
            <Text label="Disciplina" value={x.discipline} onChange={(v) => s({ discipline: v })} />
            <Text label="Distancia" value={x.distance} onChange={(v) => s({ distance: v })} placeholder="21 km" />
          </Row>
        </>
      )}
    />
  );
}

function ContactTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const c = p.contact;
  const set = (patch: Partial<typeof c>) => update((d) => Object.assign(d.contact, patch));
  return (
    <div className="space-y-4">
      <Text label="Instagram" value={c.instagram} onChange={(v) => set({ instagram: v.replace(/^@/, "") })} placeholder="usuario (sin @)" />
      <Text label="Correo" type="email" value={c.email} onChange={(v) => set({ email: v })} />
      <Text label="WhatsApp" hint="con código de país" value={c.whatsapp} onChange={(v) => set({ whatsapp: v })} placeholder="593 99 999 9999" />
      <Text label="Página web" value={c.website} onChange={(v) => set({ website: v })} />
      <Text label="Correo para propuestas" hint="opcional" value={c.proposalsEmail} onChange={(v) => set({ proposalsEmail: v })} />
    </div>
  );
}

function DataTab({ p, update }: { p: AthleteProfile; update: Upd }) {
  const { exportJson, replace, resetDemo, startEmpty } = useProfile();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  const download = async () => {
    const json = await exportJson();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    a.download = "profile.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importFile = async (f?: File) => {
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.version !== 1 || !data.identity) throw new Error();
      replace(data);
      setMsg("Perfil importado.");
    } catch {
      setMsg("Ese archivo no es un perfil válido.");
    }
  };

  return (
    <div className="space-y-5">
      <Note tone={p.isDemo ? "warn" : "info"}>
        {p.isDemo ? "Este perfil está marcado como DEMO: el widget muestra la etiqueta en cada sección." : "Perfil marcado como datos reales."}
      </Note>
      <Check label="Mostrar como datos de demostración" checked={p.isDemo} onChange={(v) => update((d) => (d.isDemo = v))} />
      <div className="grid gap-2">
        <button type="button" onClick={() => confirm("¿Borrar todo y empezar con un perfil vacío?") && startEmpty()} className="rounded-md border border-bone/20 py-3 text-sm hover:border-accent">
          Empezar desde cero (sin datos demo)
        </button>
        <button type="button" onClick={() => confirm("¿Volver a los datos de demostración? Se pierde lo editado.") && resetDemo()} className="rounded-md border border-bone/20 py-3 text-sm hover:border-red-400">
          Restaurar datos demo
        </button>
      </div>
      <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50 pt-2">Publicar</div>
      <Note>Exporta <b>profile.json</b> y ponlo junto al index.html publicado (carpeta <b>public/</b> o <b>dist/</b>). Todos los visitantes verán ese perfil.</Note>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={download} className="inline-flex items-center justify-center gap-2 rounded-md bg-accent py-3 text-sm font-bold text-ink">
          <Download size={16} /> Exportar
        </button>
        <button type="button" onClick={() => file.current?.click()} className="inline-flex items-center justify-center gap-2 rounded-md border border-bone/20 py-3 text-sm hover:border-accent">
          <Upload size={16} /> Importar
        </button>
      </div>
      <input ref={file} type="file" accept="application/json" hidden onChange={(e) => importFile(e.target.files?.[0])} />
      {msg && <p className="text-sm text-bone/70">{msg}</p>}
    </div>
  );
}

export function AdminPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, update } = useProfile();
  const [tab, setTab] = useState<Tab>("Identidad");
  const props = { p: profile, update };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[80] bg-ink/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className="fixed right-0 top-0 bottom-0 z-[85] w-full sm:w-[480px] bg-ink-900 border-l border-bone/10 flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
            role="dialog"
            aria-label="Panel admin"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-bone/10">
              <div>
                <div className="font-display text-lg font-bold uppercase [font-stretch:80%]">Panel admin</div>
                <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/40">Se guarda solo en este navegador</div>
              </div>
              <button onClick={onClose} className="h-10 w-10 grid place-items-center rounded-full border border-bone/20 hover:border-bone" aria-label="Cerrar panel">
                <X size={18} />
              </button>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 py-3 border-b border-bone/10 [scrollbar-width:none]">
              {TABS.map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs ${tab === t ? "bg-bone text-ink font-semibold" : "text-bone/60 hover:text-bone"}`}>
                  {t}
                </button>
              ))}
            </nav>
            <div className="flex-1 overflow-y-auto p-5">
              {tab === "Identidad" && <IdentityTab {...props} />}
              {tab === "Rendimiento" && <PerformanceTab {...props} />}
              {tab === "Trayectoria" && <JourneyTab {...props} />}
              {tab === "Fotos" && <PhotosTab {...props} />}
              {tab === "Instagram" && <InstagramTab {...props} />}
              {tab === "Sponsors" && <SponsorsTab {...props} />}
              {tab === "Competencias" && <RacesTab {...props} />}
              {tab === "Contacto" && <ContactTab {...props} />}
              {tab === "Datos" && <DataTab {...props} />}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
