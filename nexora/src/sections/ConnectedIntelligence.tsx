import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FLOW } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'

const N = 28
const CYCLE = 5200

/** Deterministic pseudo-random so layouts are stable between renders */
function rand(i: number) {
  const x = Math.sin(i * 999.13) * 43758.5453
  return x - Math.floor(x)
}

/**
 * One set of 28 particles that morphs between four formations:
 * scattered data → clustered insight → ordered automation → ascending growth
 * (the growth staircase follows the isotype diagonal).
 */
function useFormations() {
  return useMemo(() => {
    const data = Array.from({ length: N }, (_, i) => ({ x: 8 + rand(i) * 184, y: 8 + rand(i + 50) * 104 }))
    const centers = [{ x: 50, y: 40 }, { x: 140, y: 34 }, { x: 98, y: 88 }]
    const intelligence = Array.from({ length: N }, (_, i) => {
      const c = centers[i % 3], a = rand(i + 7) * Math.PI * 2, r = 4 + rand(i + 90) * 15
      return { x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }
    })
    const automation = Array.from({ length: N }, (_, i) => ({ x: 20 + (i % 7) * 26.7, y: 22 + Math.floor(i / 7) * 25 }))
    const growth = Array.from({ length: N }, (_, i) => {
      const col = i % 7, row = Math.floor(i / 7)
      return { x: 22 + col * 26, y: 104 - row * 9 - col * 11.5 }
    })
    return [data, intelligence, automation, growth]
  }, [])
}

function Formation({ stage, reduce }: { stage: number; reduce: boolean }) {
  const f = useFormations()
  const pts = f[stage]
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden="true">
      {/* links appear when data is clustered into insight */}
      {pts.map((p, i) => {
        const q = pts[(i + 3) % N]
        const show = stage === 1 // same-cluster links (i and i+3 share a cluster)
        return (
          <motion.line key={`l${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#C5CAD1" strokeWidth={0.25}
            animate={{ x1: p.x, y1: p.y, x2: q.x, y2: q.y, opacity: show ? 0.35 : 0 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 60, damping: 16, delay: i * 0.008 }} />
        )
      })}
      {stage === 2 && [0, 1, 2, 3].map((r) => (
        <motion.line key={`r${r}`} x1={20} x2={180} y1={22 + r * 25} y2={22 + r * 25} stroke="#416BCE" strokeWidth={0.4}
          strokeDasharray="2 3" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} style={{ animation: reduce ? undefined : 'dash-flow 1.4s linear infinite' }} />
      ))}
      {stage === 3 && (
        <motion.line x1={10} y1={96} x2={190} y2={16.4} stroke="#416BCE" strokeWidth={0.5}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: EASE_OUT, delay: 0.4 }} />
      )}
      {pts.map((p, i) => (
        <motion.rect key={i} width={4} height={4} rx={stage === 0 ? 2 : 0.4}
          initial={false}
          animate={{ x: p.x - 2, y: p.y - 2, fill: (stage === 1 && i % 3 === 0) || (stage === 3 && i >= 21) ? '#416BCE' : i % 4 === 0 ? '#F5F6F8' : '#C5CAD1' }}
          transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 15, delay: (i % 7) * 0.025 }} />
      ))}
    </svg>
  )
}

export function ConnectedIntelligence() {
  const reduce = !!useReducedMotion()
  const [stage, setStage] = useState(0)
  const [touched, setTouched] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.45 })

  useEffect(() => {
    if (reduce || touched || !inView) return
    const t = setTimeout(() => setStage((s) => (s + 1) % FLOW.length), CYCLE)
    return () => clearTimeout(t)
  }, [stage, touched, inView, reduce])

  const s = FLOW[stage]

  return (
    <section id="connected" aria-labelledby="connected-title" className="relative overflow-hidden border-t border-titanium/10 bg-obsidian py-24 outline-none md:py-36">
      <div className="container-x">
        <div className="text-center">
          <Reveal className="flex justify-center"><Eyebrow index="04">Cómo se conecta</Eyebrow></Reveal>
          <SplitHeading id="connected-title" lines={['Inteligencia conectada.']}
            className="mt-6 font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]" />
        </div>

        <div ref={ref} className="mt-16 md:mt-20">
          {/* Pipeline */}
          <ol className="relative grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-0" aria-label="De los datos del negocio al crecimiento">
            {/* connector rail (desktop) */}
            <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[34px] hidden h-px bg-titanium/15 md:block">
              <motion.span className="absolute inset-y-0 left-0 bg-blue" animate={{ width: `${(stage / (FLOW.length - 1)) * 100}%` }}
                transition={{ duration: reduce ? 0 : 0.9, ease: EASE_OUT }} />
              {!reduce && (
                <motion.span className="absolute -top-[2px] h-[5px] w-[5px] rounded-full bg-arctic"
                  animate={{ left: ['0%', '100%'] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }} />
              )}
            </span>
            {FLOW.map((f, i) => {
              const on = i === stage, done = i < stage
              return (
                <li key={f.id} className="relative flex justify-center">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => { setTouched(true); setStage(i) }}
                    onMouseEnter={() => { setTouched(true); setStage(i) }}
                    className="group flex w-full flex-col items-center gap-4 rounded-2xl px-2 py-1 text-center"
                  >
                    <span className={`relative grid h-[68px] w-[68px] place-items-center rounded-[18px] border transition-all duration-500 ${
                      on ? 'border-blue bg-blue/15' : done ? 'border-titanium/30 bg-obsidian-3' : 'border-titanium/15 bg-obsidian-2 group-hover:border-titanium/35'
                    }`}>
                      {on && !reduce && (
                        <motion.span layoutId="flow-ring" className="absolute -inset-2 rounded-[22px] border border-blue/40"
                          transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                      )}
                      <span className={`font-display text-sm font-semibold ${on ? 'text-arctic' : 'text-titanium/60'}`}>0{i + 1}</span>
                    </span>
                    <span className={`eyebrow transition-colors ${on ? 'text-arctic' : 'text-titanium/55'}`}>{f.label}</span>
                  </button>
                  {i < FLOW.length - 1 && <span aria-hidden="true" className="absolute right-[-10px] top-[24px] hidden text-titanium/30 md:block">→</span>}
                </li>
              )
            })}
          </ol>

          {/* Context + formation */}
          <div className="mt-14 grid overflow-hidden rounded-[28px] border border-titanium/10 bg-obsidian-2 lg:grid-cols-12">
            <div className="relative flex flex-col justify-center p-7 sm:p-10 lg:col-span-5" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={s.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -12 }} transition={{ duration: 0.45, ease: EASE_OUT }}>
                  <p className="eyebrow text-blue">0{stage + 1} — {s.label}</p>
                  <h3 className="mt-4 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] font-semibold leading-tight">{s.title}</h3>
                  <p className="mt-4 max-w-md leading-relaxed text-titanium/75">{s.body}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="relative aspect-[200/120] border-t border-titanium/10 bg-obsidian p-6 lg:col-span-7 lg:aspect-auto lg:min-h-[380px] lg:border-l lg:border-t-0">
              <div className="grid-lines absolute inset-0 opacity-60" />
              <div className="relative h-full w-full"><Formation stage={stage} reduce={reduce} /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
