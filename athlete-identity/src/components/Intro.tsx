/** Entrada cinematográfica: cronómetro que arranca y una cortina que se abre. */
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EASE } from "./ui/primitives";

export function Intro({ name }: { name: string }) {
  const [show, setShow] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [ms, setMs] = useState(0);

  useEffect(() => {
    if (!show) return;
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const t = performance.now() - start;
      setMs(t);
      if (t < 1500) raf = requestAnimationFrame(tick);
      else setShow(false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [show]);

  const s = Math.floor(ms / 1000);
  const cs = Math.floor((ms % 1000) / 10);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-ink"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <div className="text-center">
            <div className="font-mono text-[11px] tracking-[0.4em] text-bone/40 uppercase">Athlete Identity</div>
            <div className="mt-4 font-mono text-6xl md:text-8xl tabular-nums text-bone">
              00:0{s}
              <span className="text-accent">.{String(cs).padStart(2, "0")}</span>
            </div>
            <div className="mt-6 h-px w-64 mx-auto bg-bone/10 overflow-hidden">
              <motion.div className="h-full bg-accent" style={{ width: `${Math.min(100, (ms / 1500) * 100)}%` }} />
            </div>
            <div className="mt-4 font-display uppercase tracking-[0.3em] text-xs text-bone/60">{name || "—"}</div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
