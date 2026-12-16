/** D. PHOTOGRAPHY — galería editorial tipo masonry con filtros y visor a pantalla completa. */
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PHOTO_CATEGORIES, type Photo } from "../types";
import { useProfile } from "../store/profile";
import { DemoTag, EASE, Empty, Img, SectionHeader } from "./ui/primitives";

const ASPECT = { portrait: "aspect-[4/5]", landscape: "aspect-[3/2]", square: "aspect-square" };
const catLabel = (id: string) => PHOTO_CATEGORIES.find((c) => c.id === id)?.label ?? id;

function Lightbox({ photos, index, onClose, onIndex }: { photos: Photo[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const [dir, setDir] = useState(0);
  const go = useCallback(
    (d: number) => {
      setDir(d);
      onIndex((index + d + photos.length) % photos.length);
    },
    [index, photos.length, onIndex],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [go, onClose]);

  const p = photos[index];
  return (
    <motion.div
      className="fixed inset-0 z-[90] bg-ink/97 backdrop-blur-md flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      role="dialog"
      aria-modal="true"
      aria-label="Visor de fotografías"
    >
      <div className="flex items-center justify-between px-5 md:px-10 py-5 font-mono text-[11px] tracking-[0.25em] uppercase text-bone/60">
        <span>
          <span className="text-bone tabular-nums">{String(index + 1).padStart(2, "0")}</span> / {String(photos.length).padStart(2, "0")} · {catLabel(p.category)}
        </span>
        <button onClick={onClose} className="h-11 w-11 grid place-items-center rounded-full border border-bone/20 hover:border-bone transition" aria-label="Cerrar">
          <X size={18} />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.div
            key={p.id}
            custom={dir}
            className="absolute inset-0 flex items-center justify-center px-4 md:px-24"
            initial={{ opacity: 0, x: dir * 120, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: dir * -120, scale: 0.96 }}
            transition={{ duration: 0.6, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) go(1);
              else if (info.offset.x > 80) go(-1);
            }}
          >
            <Img src={p.src} alt={p.caption || "Fotografía"} className="max-h-full max-w-full object-contain select-none" />
          </motion.div>
        </AnimatePresence>
        {photos.length > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-3 md:left-8 top-1/2 -translate-y-1/2 h-12 w-12 grid place-items-center rounded-full bg-ink/60 border border-bone/20 hover:border-bone transition" aria-label="Anterior">
              <ChevronLeft />
            </button>
            <button onClick={() => go(1)} className="absolute right-3 md:right-8 top-1/2 -translate-y-1/2 h-12 w-12 grid place-items-center rounded-full bg-ink/60 border border-bone/20 hover:border-bone transition" aria-label="Siguiente">
              <ChevronRight />
            </button>
          </>
        )}
      </div>

      <div className="px-5 md:px-10 py-6 flex items-end justify-between gap-6">
        <p className="font-display text-lg md:text-2xl [font-stretch:90%] max-w-2xl">{p.caption}</p>
        {p.collection && <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-bone/50 whitespace-nowrap">{p.collection}</span>}
      </div>
    </motion.div>
  );
}

export function Gallery() {
  const { profile } = useProfile();
  const [filter, setFilter] = useState<string>("all");
  const [open, setOpen] = useState<number | null>(null);

  const collections = useMemo(() => [...new Set(profile.photos.map((p) => p.collection).filter(Boolean))] as string[], [profile.photos]);
  const filters = [
    { id: "all", label: "All" },
    ...PHOTO_CATEGORIES.filter((c) => profile.photos.some((p) => p.category === c.id)),
    ...collections.map((c) => ({ id: "col:" + c, label: c })),
  ];
  const shown = profile.photos.filter((p) => filter === "all" || p.category === filter || "col:" + p.collection === filter);

  return (
    <section id="photography" className="relative px-5 md:px-10 py-28 md:py-40">
      <SectionHeader index="04" kicker="Photography" title={<>Visual<br />portfolio</>}>
        Entrenamiento, competencia y lo que pasa entre una carrera y otra.
      </SectionHeader>

      {profile.photos.length === 0 ? (
        <Empty>Sube tus fotografías desde el panel admin</Empty>
      ) : (
        <>
          <LayoutGroup>
            <div className="mb-10 flex gap-2 overflow-x-auto pb-2 -mx-5 px-5 md:mx-0 md:px-0 [scrollbar-width:none]">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`relative shrink-0 rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors ${filter === f.id ? "text-ink" : "text-bone/60 hover:text-bone border border-bone/15"}`}
                >
                  {filter === f.id && <motion.span layoutId="gallery-pill" className="absolute inset-0 rounded-full bg-bone" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                  <span className="relative">{f.label}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>

          <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-4 md:gap-6 [column-fill:_balance]">
            <AnimatePresence mode="popLayout">
              {shown.map((p, i) => (
                <motion.button
                  layout
                  key={p.id}
                  onClick={() => setOpen(i)}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.7, ease: EASE, delay: (i % 6) * 0.05 }}
                  className="group relative mb-4 md:mb-6 block w-full break-inside-avoid overflow-hidden bg-ink-700 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  aria-label={`Abrir foto: ${p.caption || catLabel(p.category)}`}
                >
                  <div className={`${ASPECT[p.ratio]} overflow-hidden`}>
                    <Img src={p.src} alt={p.caption || "Fotografía"} className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] grayscale-[25%] group-hover:grayscale-0" />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute left-4 top-4 font-mono text-[10px] tracking-[0.25em] text-bone/80 mix-blend-difference">{String(i + 1).padStart(2, "0")}</div>
                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition duration-500">
                    <span className="font-display text-lg font-semibold leading-tight [font-stretch:90%]">{p.caption}</span>
                    <span className="font-mono text-[9px] tracking-[0.25em] uppercase text-accent whitespace-nowrap">{catLabel(p.category)}</span>
                  </div>
                  {p.demo && <DemoTag className="absolute right-3 top-3" />}
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        </>
      )}

      <AnimatePresence>{open !== null && shown[open] && <Lightbox photos={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  );
}
