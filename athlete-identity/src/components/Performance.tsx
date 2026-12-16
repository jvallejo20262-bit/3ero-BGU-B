/** B. PERFORMANCE — estadísticas con estética de telemetría. Solo muestra datos cargados por el atleta. */
import { motion } from "framer-motion";
import { useProfile } from "../store/profile";
import { Counter, EASE, Empty, Reveal, SectionHeader, fmtDate } from "./ui/primitives";

/** Traza de telemetría decorativa que se dibuja al entrar en pantalla. */
function Trace() {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const x = (i / 59) * 1000;
    const y = 60 + Math.sin(i * 0.45) * 22 + Math.sin(i * 1.7) * 8 + (i > 40 ? -(i - 40) * 1.6 : 0);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 1000 120" className="w-full h-20 md:h-28" preserveAspectRatio="none" aria-hidden>
      {Array.from({ length: 21 }, (_, i) => (
        <line key={i} x1={i * 50} x2={i * 50} y1={110} y2={i % 5 === 0 ? 96 : 104} stroke="rgba(237,237,232,0.25)" />
      ))}
      <motion.path
        d={pts}
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 2.4, ease: EASE }}
      />
    </svg>
  );
}

function Ring({ value, total }: { value: number; total: number }) {
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(237,237,232,0.1)" strokeWidth="6" />
        <motion.circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgb(var(--accent))"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          whileInView={{ strokeDashoffset: c * (1 - pct) }}
          viewport={{ once: true }}
          transition={{ duration: 2, ease: EASE }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-4xl font-extrabold tabular-nums">
            <Counter value={pct * 100} />%
          </div>
          <div className="font-mono text-[9px] tracking-[0.25em] text-bone/50 uppercase">Podio / Carreras</div>
        </div>
      </div>
    </div>
  );
}

export function Performance() {
  const { profile } = useProfile();
  const p = profile.performance;
  const stats = [
    { label: "Competencias", value: p.competitions, unit: "" },
    { label: "Podios", value: p.podiums, unit: "" },
    { label: "Victorias", value: p.wins, unit: "" },
    { label: "Distancia", value: p.distanceKm, unit: "km" },
  ].filter((s) => s.value != null) as { label: string; value: number; unit: string }[];

  const hasAny = stats.length || p.personalBests.length;

  return (
    <section id="performance" className="relative px-5 md:px-10 py-28 md:py-40">
      <SectionHeader index="02" kicker="Performance" title={<>Data<br />in motion</>}>
        Cifras reales cargadas por el atleta. {profile.identity.category && <>Categoría: <span className="text-bone">{profile.identity.category}</span>.</>}
      </SectionHeader>

      {!hasAny ? (
        <Empty>Agrega tus estadísticas en el panel admin</Empty>
      ) : (
        <>
          {stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 border-t border-bone/15">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={i * 0.08} className={`py-8 md:py-10 pr-4 ${i % 2 ? "pl-4 md:pl-8 border-l border-bone/15" : i ? "md:pl-8 md:border-l md:border-bone/15" : ""}`}>
                  <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-bone/50 flex justify-between">
                    <span>{s.label}</span>
                    <span className="text-bone/30">0{i + 1}</span>
                  </div>
                  <div className="mt-4 font-display font-extrabold tabular-nums tracking-tight leading-none text-5xl md:text-7xl [font-stretch:85%]">
                    <Counter value={s.value} />
                    {s.unit && <span className="ml-1 text-xl md:text-2xl text-bone/40 font-medium">{s.unit}</span>}
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal className="border-y border-bone/15 py-4">
            <Trace />
          </Reveal>

          <div className="mt-16 grid gap-16 md:grid-cols-12">
            {p.competitions != null && p.podiums != null && p.competitions > 0 && (
              <Reveal className="md:col-span-4 flex md:block justify-center">
                <Ring value={p.podiums} total={p.competitions} />
              </Reveal>
            )}

            {p.personalBests.length > 0 && (
              <div className="md:col-span-8 md:col-start-5">
                <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-bone/50 mb-4">Marcas personales</div>
                <ul>
                  {p.personalBests.map((pb, i) => (
                    <motion.li
                      key={pb.id}
                      initial={{ opacity: 0, x: -30 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.08, duration: 0.8, ease: EASE }}
                      className="group grid grid-cols-[3rem_1fr_auto] md:grid-cols-[5rem_1fr_auto] items-baseline gap-4 border-b border-bone/10 py-5 hover:bg-bone/[0.03] transition-colors"
                    >
                      <span className="font-mono text-xs text-bone/40">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <div className="font-display text-xl md:text-2xl font-bold uppercase [font-stretch:85%]">
                          {pb.label}
                          {pb.isRecord && <span className="ml-3 align-middle rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[9px] tracking-widest text-ink">RÉCORD</span>}
                        </div>
                        <div className="font-mono text-[11px] text-bone/45 mt-1">{[pb.event, fmtDate(pb.date)].filter(Boolean).join(" · ")}</div>
                      </div>
                      <span className="font-mono text-2xl md:text-4xl tabular-nums text-bone group-hover:text-accent transition-colors">{pb.value}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
