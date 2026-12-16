/** C. ATHLETE JOURNEY — línea de tiempo que se dibuja con el scroll. */
import { motion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";
import { JOURNEY_KINDS } from "../types";
import { useProfile } from "../store/profile";
import { EASE, Empty, SectionHeader } from "./ui/primitives";

export function Journey() {
  const { profile } = useProfile();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });
  const kindLabel = (k: string) => JOURNEY_KINDS.find((x) => x.id === k)?.label ?? k;

  return (
    <section id="journey" className="relative px-5 md:px-10 py-28 md:py-40 bg-ink-800">
      <SectionHeader index="03" kicker="Athlete Journey" title={<>The long<br />run</>}>
        Del primer kilómetro al próximo desafío.
      </SectionHeader>

      {profile.journey.length === 0 ? (
        <Empty>Agrega los hitos de tu historia en el panel admin</Empty>
      ) : (
        <div ref={ref} className="relative">
          {/* Eje */}
          <div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-bone/10" />
          <motion.div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-accent origin-top" style={{ scaleY: progress }} />

          <ol className="space-y-20 md:space-y-28">
            {profile.journey.map((j, i) => {
              const right = i % 2 === 1;
              const next = j.kind === "next";
              return (
                <li key={j.id} className="relative grid md:grid-cols-2 md:gap-24 pl-12 md:pl-0">
                  <motion.span
                    className={`absolute left-3 md:left-1/2 top-3 -translate-x-1/2 h-3 w-3 rotate-45 ${next ? "border border-accent bg-ink" : "bg-accent"}`}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, margin: "-30% 0px" }}
                    transition={{ duration: 0.5, ease: EASE }}
                  />
                  <motion.div
                    className={right ? "md:col-start-2" : "md:text-right"}
                    initial={{ opacity: 0, x: right ? 60 : -60 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-20% 0px" }}
                    transition={{ duration: 1, ease: EASE }}
                  >
                    <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-accent">{kindLabel(j.kind)}</div>
                    <div className={`mt-2 font-display font-black leading-none tracking-tight [font-stretch:75%] text-7xl md:text-8xl ${next ? "text-transparent [-webkit-text-stroke:1.5px_#EDEDE8]" : "text-bone"}`}>{j.year}</div>
                    <h3 className="mt-4 font-display text-2xl md:text-3xl font-bold uppercase [font-stretch:85%]">{j.title}</h3>
                    {j.text && <p className={`mt-3 text-bone/60 leading-relaxed max-w-md ${right ? "" : "md:ml-auto"}`}>{j.text}</p>}
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </section>
  );
}
