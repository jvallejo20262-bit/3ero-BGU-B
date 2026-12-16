/** A. HERO — identidad del atleta. Foto con profundidad (parallax + inclinación con el puntero). */
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Camera, MapPin, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useProfile } from "../store/profile";
import { DemoTag, EASE, Img } from "./ui/primitives";

const lineIn = (delay: number) => ({
  initial: { y: "110%" },
  animate: { y: "0%" },
  transition: { duration: 1.1, ease: EASE, delay: 1.5 + delay },
});

function LocalClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span className="tabular-nums">{now.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>;
}

export function Hero() {
  const { profile } = useProfile();
  const { identity: id, contact } = profile;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  // Profundidad sutil con el puntero
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });
  const imgX = useTransform(sx, (v) => v * -18);
  const imgY = useTransform(sy, (v) => v * -12);
  const rotY = useTransform(sx, (v) => v * 3);
  const rotX = useTransform(sy, (v) => v * -3);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };

  const igUrl = contact.instagram || profile.instagram.username ? `https://instagram.com/${(contact.instagram || profile.instagram.username).replace(/^@/, "")}` : undefined;

  return (
    <section ref={ref} id="hero" onPointerMove={onMove} className="relative min-h-[100svh] overflow-hidden" style={{ perspective: 1200 }}>
      {/* Foto */}
      <motion.div
        className="absolute inset-0 md:left-[38%] origin-center"
        style={{ y: photoY, rotateX: rotX, rotateY: rotY }}
        initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.15 }}
        animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
        transition={{ duration: 1.4, ease: EASE, delay: 1.2 }}
      >
        <motion.div className="absolute -inset-8" style={{ x: imgX, y: imgY }}>
          <Img src={id.heroPhoto} alt={`Foto de ${id.firstName} ${id.lastName}`} className="h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent md:bg-gradient-to-r md:from-ink md:via-ink/20 md:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
      </motion.div>

      {/* Retícula de telemetría */}
      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <div className="absolute left-[38%] top-0 bottom-0 w-px bg-bone/10" />
        <div className="absolute top-[18%] left-0 right-0 h-px bg-bone/5" />
      </div>

      {/* Datos laterales */}
      <motion.div
        style={{ opacity: fade }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
        className="absolute right-5 md:right-10 top-24 md:top-28 z-10 text-right font-mono text-[10px] tracking-[0.25em] uppercase text-bone/60 space-y-2"
      >
        <div className="flex items-center justify-end gap-2">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
          </span>
          Live · <LocalClock />
        </div>
        {id.category && <div>Cat · {id.category}</div>}
        <DemoTag />
      </motion.div>

      {id.bib && (
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 2, duration: 1.2, ease: EASE }}
          className="absolute right-4 md:right-10 bottom-[34%] md:bottom-16 z-10 font-display font-black leading-none text-[28vw] md:text-[18vw] text-transparent [-webkit-text-stroke:1px_rgba(237,237,232,0.25)] select-none"
          aria-hidden
        >
          {id.bib}
        </motion.div>
      )}

      {/* Identidad */}
      <motion.div style={{ y: nameY }} className="relative z-10 flex min-h-[100svh] flex-col justify-end px-5 md:px-10 pb-10 md:pb-16 pt-32">
        <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-accent overflow-hidden">
          <motion.div {...lineIn(0)}>{id.disciplines.join(" / ") || "Disciplina"}</motion.div>
        </div>

        <h1 className="mt-4 font-display font-black uppercase leading-[0.82] tracking-tightest [font-stretch:75%] text-[22vw] md:text-[13vw] xl:text-[190px]">
          <span className="block overflow-hidden pb-[0.04em]">
            <motion.span className="block" {...lineIn(0.05)}>
              {id.firstName || "Tu"}
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-[0.04em]">
            <motion.span className="block text-transparent [-webkit-text-stroke:2px_#EDEDE8] md:[-webkit-text-stroke:3px_#EDEDE8]" {...lineIn(0.12)}>
              {id.lastName || "Nombre"}
            </motion.span>
          </span>
        </h1>

        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.1, duration: 1, ease: EASE }}
            className="md:col-span-5 font-display text-xl md:text-2xl leading-snug text-bone/85 [font-stretch:90%]"
          >
            {id.motto ? <>“{id.motto}”</> : <span className="text-bone/40">Tu lema aquí</span>}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.25, duration: 1, ease: EASE }}
            className="md:col-span-7 flex flex-wrap items-center gap-3 md:justify-end"
          >
            {(id.city || id.country) && (
              <span className="mr-auto md:mr-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase text-bone/60">
                <MapPin size={14} /> {[id.city, id.country].filter(Boolean).join(", ")}
              </span>
            )}
            {igUrl && (
              <a href={igUrl} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-2 rounded-full border border-bone/25 px-5 py-3 text-sm font-medium hover:border-bone transition-colors">
                <Camera size={16} /> Instagram
                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            )}
            <a href="#contact" className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ink hover:brightness-110 transition">
              <Send size={16} /> Contacto
            </a>
          </motion.div>
        </div>
      </motion.div>

      {/* Indicador de scroll */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.6 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 font-mono text-[9px] tracking-[0.3em] text-bone/40"
      >
        SCROLL
        <motion.span className="h-8 w-px bg-bone/40 origin-top" animate={{ scaleY: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 2 }} />
      </motion.div>
    </section>
  );
}
