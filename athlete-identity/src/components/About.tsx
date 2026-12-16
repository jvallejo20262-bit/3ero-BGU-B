/** 01 — Manifiesto: la biografía como texto editorial que se ilumina con el scroll. */
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { useProfile } from "../store/profile";
import { DemoTag } from "./ui/primitives";

function Word({ word, i, total, progress }: { word: string; i: number; total: number; progress: MotionValue<number> }) {
  const start = i / total;
  const opacity = useTransform(progress, [start, start + 1 / total], [0.15, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function About() {
  const { profile } = useProfile();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 45%"] });
  const words = profile.identity.bio.split(/\s+/).filter(Boolean);
  if (!words.length) return null;

  return (
    <section id="about" className="px-5 md:px-10 py-28 md:py-40">
      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-3 font-mono text-[11px] tracking-[0.3em] uppercase text-bone/50 flex items-start gap-3">
          <span className="text-accent">01</span> — Manifesto <DemoTag />
        </div>
        <div ref={ref} className="md:col-span-9 font-display font-semibold text-3xl md:text-5xl leading-[1.12] tracking-tight [font-stretch:90%]">
          {words.map((w, i) => (
            <Word key={i} word={w} i={i} total={words.length} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
