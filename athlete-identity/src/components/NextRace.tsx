/** G. NEXT RACE — próximas competencias con cuenta regresiva en vivo. */
import { motion } from "framer-motion";
import { Calendar, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { useProfile } from "../store/profile";
import { EASE, Empty, SectionHeader, fmtDate } from "./ui/primitives";

const parse = (iso: string) => new Date(iso.length === 10 ? iso + "T00:00" : iso).getTime();

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function Countdown({ target }: { target: number }) {
  const now = useNow();
  const left = Math.max(0, target - now);
  const parts = [
    { v: Math.floor(left / 864e5), l: "Días" },
    { v: Math.floor((left / 36e5) % 24), l: "Horas" },
    { v: Math.floor((left / 6e4) % 60), l: "Min" },
    { v: Math.floor((left / 1e3) % 60), l: "Seg" },
  ];
  if (left === 0) return <div className="font-display text-5xl font-black uppercase text-accent">Race day</div>;
  return (
    <div className="grid grid-cols-4 gap-2 md:gap-6" role="timer" aria-label={`Faltan ${parts[0].v} días`}>
      {parts.map((p) => (
        <div key={p.l} className="border-t border-bone/20 pt-3">
          <div className="font-mono text-4xl sm:text-6xl md:text-7xl xl:text-8xl tabular-nums leading-none">{String(p.v).padStart(2, "0")}</div>
          <div className="mt-2 font-mono text-[10px] tracking-[0.3em] uppercase text-bone/45">{p.l}</div>
        </div>
      ))}
    </div>
  );
}

export function NextRace() {
  const { profile } = useProfile();
  const now = useNow(60000);
  const upcoming = profile.races.filter((r) => parse(r.date) > now - 864e5).sort((a, b) => parse(a.date) - parse(b.date));
  const [main, ...rest] = upcoming;

  return (
    <section id="races" className="relative px-5 md:px-10 py-28 md:py-40 bg-ink-800 overflow-hidden">
      <SectionHeader index="07" kicker="Next Race" title={<>Next<br />start line</>}>
        Las próximas salidas en el calendario.
      </SectionHeader>

      {!main ? (
        <Empty>Agrega tus próximas competencias en el panel admin</Empty>
      ) : (
        <>
          <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] tracking-[0.2em] uppercase text-bone/60">
              <span className="text-accent">{main.discipline}</span>
              <span>{main.distance}</span>
              <span className="inline-flex items-center gap-1.5"><Calendar size={13} /> {fmtDate(main.date, { weekday: "short", day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin size={13} /> {main.location}</span>
            </div>
            <h3 className="mt-5 mb-10 font-display font-black uppercase leading-[0.9] tracking-tight [font-stretch:80%] text-5xl md:text-7xl">{main.name}</h3>
            <Countdown target={parse(main.date)} />
          </motion.div>

          {rest.length > 0 && (
            <ul className="mt-20 border-t border-bone/15">
              {rest.map((r, i) => (
                <motion.li
                  key={r.id}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE, delay: i * 0.06 }}
                  className="grid grid-cols-[auto_1fr_auto] md:grid-cols-[10rem_1fr_10rem_8rem] items-baseline gap-4 border-b border-bone/10 py-5"
                >
                  <span className="font-mono text-sm tabular-nums text-bone/60">{fmtDate(r.date)}</span>
                  <span className="font-display text-xl md:text-2xl font-bold uppercase [font-stretch:85%]">{r.name}</span>
                  <span className="hidden md:block text-bone/50 text-sm">{r.location}</span>
                  <span className="font-mono text-sm text-accent text-right">{r.distance}</span>
                </motion.li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
