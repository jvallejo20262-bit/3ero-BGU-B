/** F. SPONSORS — presentación limpia de marcas aliadas. */
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useProfile } from "../store/profile";
import { EASE, Empty, Img, SectionHeader, safeUrl } from "./ui/primitives";

export function Sponsors() {
  const { profile } = useProfile();
  const list = profile.sponsors;

  return (
    <section id="sponsors" className="relative px-5 md:px-10 py-28 md:py-40">
      <SectionHeader index="06" kicker="Partners" title={<>Powered<br />by</>}>
        Marcas que acompañan el camino.
      </SectionHeader>

      {list.length === 0 ? (
        <Empty>Agrega tus patrocinadores en el panel admin</Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-bone/10">
          {list.map((s, i) => {
            const href = safeUrl(s.url);
            const Tag = href ? "a" : "div";
            return (
              <motion.div
                key={s.id}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: EASE, delay: i * 0.08 }}
                className="border-r border-b border-bone/10"
              >
                <Tag {...(href ? { href, target: "_blank", rel: "noreferrer" } : {})} className="group relative flex h-56 md:h-64 flex-col justify-between p-6 md:p-8 transition-colors hover:bg-bone/[0.03]">
                  <div className="flex items-start justify-between font-mono text-[10px] tracking-[0.25em] uppercase text-bone/45">
                    <span>{s.type}</span>
                    {href && <ArrowUpRight size={16} className="text-bone/40 group-hover:text-accent transition-colors" />}
                  </div>
                  <div className="flex-1 grid place-items-center">
                    {s.logo ? (
                      <Img src={s.logo} alt={`Logo de ${s.name}`} className="max-h-16 max-w-[70%] object-contain opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition duration-500" />
                    ) : (
                      <span className="font-display text-3xl font-black uppercase tracking-tight [font-stretch:80%] text-bone/70 group-hover:text-bone transition-colors">{s.name}</span>
                    )}
                  </div>
                  <div className="font-display text-sm font-semibold uppercase tracking-wider text-bone/70">{s.name}</div>
                </Tag>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
