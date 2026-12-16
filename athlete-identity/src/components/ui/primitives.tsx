/** Piezas pequeñas reutilizadas por todas las secciones. */
import { animate, motion, useInView, useMotionValue, useTransform, type HTMLMotionProps } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";
import { useMediaUrl } from "../../lib/media";
import { useProfile } from "../../store/profile";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Imagen que acepta URL, data URI o referencia "idb:". */
export function Img({ src, alt, className, ...rest }: { src?: string; alt: string; className?: string } & Omit<HTMLMotionProps<"img">, "src">) {
  const url = useMediaUrl(src);
  if (!url) return <div className={`bg-ink-700 ${className ?? ""}`} aria-label={alt} role="img" />;
  return <motion.img src={url} alt={alt} className={className} loading="lazy" decoding="async" draggable={false} {...rest} />;
}

/** Aparece al entrar en pantalla. */
export function Reveal({ children, delay = 0, y = 40, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Número que cuenta desde 0 al entrar en pantalla. */
export function Counter({ value, format = (n) => Math.round(n).toLocaleString("es") }: { value: number; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const mv = useMotionValue(0);
  const text = useTransform(mv, format);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, value, { duration: 1.8, ease: EASE });
    return () => c.stop();
  }, [inView, value, mv]);
  return <motion.span ref={ref}>{text}</motion.span>;
}

/** Cabecera de sección con índice tipo telemetría: "02 — PERFORMANCE". */
export function SectionHeader({ index, kicker, title, children }: { index: string; kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-12 md:mb-20 grid gap-6 md:grid-cols-12 items-end">
      <div className="md:col-span-8">
        <Reveal>
          <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.3em] text-bone/50 uppercase">
            <span className="text-accent">{index}</span>
            <span className="h-px w-10 bg-bone/20" />
            <span>{kicker}</span>
            <DemoTag />
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="mt-5 font-display font-extrabold uppercase leading-[0.86] tracking-tightest text-[13vw] md:text-[7.5vw] xl:text-[112px] [font-stretch:80%]">
            {title}
          </h2>
        </Reveal>
      </div>
      {children && (
        <Reveal delay={0.16} className="md:col-span-4 text-bone/60 text-sm leading-relaxed max-w-sm md:justify-self-end">
          {children}
        </Reveal>
      )}
    </div>
  );
}

/** Etiqueta "DEMO" visible mientras el perfil use datos de ejemplo. */
export function DemoTag({ className = "" }: { className?: string }) {
  const { profile } = useProfile();
  if (!profile.isDemo) return null;
  return (
    <span className={`inline-flex items-center rounded-sm border border-amber-400/60 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.2em] text-amber-300 ${className}`} title="Datos de demostración: edítalos en el panel admin">
      DEMO
    </span>
  );
}

/** Estado vacío elegante (cuando el atleta aún no cargó esa información). */
export function Empty({ children }: { children: ReactNode }) {
  return <div className="border border-dashed border-bone/15 rounded-sm p-10 text-center font-mono text-xs tracking-widest uppercase text-bone/40">{children}</div>;
}

export const fullName = (i: { firstName: string; lastName: string }) => `${i.firstName} ${i.lastName}`.trim();

export const fmtDate = (iso?: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) => {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? iso + "T12:00" : iso);
  return isNaN(+d) ? iso : d.toLocaleDateString("es", opts);
};

export const compact = (n?: number) =>
  n == null ? "—" : n >= 1e6 ? (n / 1e6).toFixed(1).replace(".0", "") + "M" : n >= 1e4 ? (n / 1e3).toFixed(1).replace(".0", "") + "K" : n.toLocaleString("es");

export const safeUrl = (u?: string) => {
  if (!u) return undefined;
  const v = /^https?:\/\//i.test(u) ? u : "https://" + u;
  try {
    return new URL(v).protocol.startsWith("http") ? v : undefined;
  } catch {
    return undefined;
  }
};
