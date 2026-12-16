/** Navegación fija con índice de secciones y barra de progreso tipo cronómetro. */
import { motion, useScroll, useSpring } from "framer-motion";
import { Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useProfile } from "../store/profile";

export const SECTIONS = [
  { id: "hero", label: "Identity" },
  { id: "performance", label: "Performance" },
  { id: "journey", label: "Journey" },
  { id: "photography", label: "Photography" },
  { id: "instagram", label: "Instagram" },
  { id: "sponsors", label: "Partners" },
  { id: "races", label: "Next Race" },
  { id: "contact", label: "Contact" },
];

export function Nav({ onAdmin, showAdmin }: { onAdmin: () => void; showAdmin: boolean }) {
  const { profile } = useProfile();
  const { scrollYProgress } = useScroll();
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState("hero");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const initials = (profile.identity.firstName[0] ?? "A") + (profile.identity.lastName[0] ?? "I");
  const idx = SECTIONS.findIndex((s) => s.id === active);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 1.9, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <motion.div className="h-[2px] bg-accent origin-left" style={{ scaleX: bar }} />
      <div className="flex items-center justify-between px-5 md:px-10 py-4 bg-gradient-to-b from-ink/80 to-transparent">
        <a href="#hero" className="font-display font-black text-lg uppercase tracking-tight [font-stretch:75%]" aria-label="Inicio">
          {initials}
          <span className="text-accent">.</span>
        </a>

        <nav className="hidden lg:flex items-center gap-6 font-mono text-[10px] tracking-[0.25em] uppercase" aria-label="Secciones">
          {SECTIONS.slice(1).map((s) => (
            <a key={s.id} href={`#${s.id}`} className={`relative py-1 transition-colors ${active === s.id ? "text-bone" : "text-bone/40 hover:text-bone/80"}`}>
              {s.label}
              {active === s.id && <motion.span layoutId="nav-dot" className="absolute -bottom-1 left-0 right-0 h-px bg-accent" />}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <span className="lg:hidden font-mono text-[10px] tracking-[0.25em] text-bone/50 tabular-nums">
            {String(idx + 1).padStart(2, "0")}/{String(SECTIONS.length).padStart(2, "0")}
          </span>
          {showAdmin && (
            <button onClick={onAdmin} className="h-10 w-10 grid place-items-center rounded-full border border-bone/20 hover:border-accent hover:text-accent transition" aria-label="Abrir panel admin">
              <Settings size={17} />
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
