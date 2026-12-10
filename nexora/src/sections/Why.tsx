import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { WHY } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'
import { ISOTYPE_PIECES, ISOTYPE_VIEWBOX } from '../components/brand/Isotype'

/** The isotype builds piece by piece as the four differentiators are read */
function ScrollIsotype({ progress }: { progress: ReturnType<typeof useScroll>['scrollYProgress'] }) {
  const o0 = useTransform(progress, [0.05, 0.3], [0.08, 1])
  const o1 = useTransform(progress, [0.3, 0.55], [0.08, 1])
  const o2 = useTransform(progress, [0.55, 0.8], [0.08, 1])
  const op = [o0, o1, o2]
  const colors = ['#303640', '#101217', '#303640'] // official light version
  return (
    <svg viewBox={ISOTYPE_VIEWBOX} className="h-auto w-full max-w-[220px]" aria-hidden="true">
      {ISOTYPE_PIECES.map((p, i) => (
        <motion.polygon key={p.id} points={p.points} fill={colors[i]} style={{ opacity: op[i] }} />
      ))}
    </svg>
  )
}

export function Why() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 70%'] })

  return (
    <section id="why" ref={ref} aria-labelledby="why-title" className="relative z-10 rounded-t-[32px] bg-arctic py-24 text-obsidian outline-none md:rounded-t-[56px] md:py-36">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Reveal><Eyebrow index="05" tone="light">Why NEXORA</Eyebrow></Reveal>
            <SplitHeading id="why-title" lines={['Technology', 'with a Purpose.']}
              className="mt-6 font-display text-[clamp(2.2rem,5vw,4.4rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
              lineClassName={(i) => (i === 1 ? 'text-graphite/45' : '')} />
            <div className="mt-14 hidden lg:block">
              {reduce ? <ScrollIsotypeStatic /> : <ScrollIsotype progress={scrollYProgress} />}
            </div>
          </div>
        </div>

        <ol className="lg:col-span-7">
          {WHY.items.map((it) => (
            <motion.li key={it.n} className="group relative border-t border-graphite/15 py-10 last:border-b md:py-14"
              initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-15% 0px' }}>
              <motion.span aria-hidden="true" className="absolute -top-px left-0 h-px w-full origin-left bg-obsidian"
                variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease: EASE_OUT } } }} />
              <div className="grid gap-4 sm:grid-cols-[100px_1fr] sm:gap-8">
                <motion.span className="font-display text-[clamp(2.4rem,4vw,3.6rem)] font-semibold leading-none text-graphite/20 transition-colors duration-500 group-hover:text-blue"
                  variants={{ hidden: { opacity: 0, x: -20 }, show: { opacity: 1, x: 0, transition: { duration: 0.8, ease: EASE_OUT, delay: 0.1 } } }}>
                  {it.n}
                </motion.span>
                <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT, delay: 0.2 } } }}>
                  <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold leading-tight transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-2">{it.title}</h3>
                  <p className="mt-3 max-w-md text-[1.02rem] leading-relaxed text-graphite/80">{it.body}</p>
                </motion.div>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function ScrollIsotypeStatic() {
  const colors = ['#303640', '#101217', '#303640']
  return (
    <svg viewBox={ISOTYPE_VIEWBOX} className="h-auto w-full max-w-[220px]" aria-hidden="true">
      {ISOTYPE_PIECES.map((p, i) => <polygon key={p.id} points={p.points} fill={colors[i]} />)}
    </svg>
  )
}
