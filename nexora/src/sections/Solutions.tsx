import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import type { PointerEvent } from 'react'
import { SOLUTIONS } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { requestContact } from '../lib/interest'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'
import { SolutionIcon } from '../components/SolutionIcon'

function SolutionCard({ s, i }: { s: (typeof SOLUTIONS)[number]; i: number }) {
  const reduce = useReducedMotion()
  const mx = useMotionValue(-400)
  const my = useMotionValue(-400)
  const rx = useSpring(0, { stiffness: 180, damping: 20 })
  const ry = useSpring(0, { stiffness: 180, damping: 20 })
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(65,107,206,0.10), transparent 60%)`

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    mx.set(e.clientX - r.left)
    my.set(e.clientY - r.top)
    if (reduce) return
    rx.set(((e.clientY - r.top) / r.height - 0.5) * -5)
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 6)
  }
  const onLeave = () => { rx.set(0); ry.set(0); mx.set(-400); my.set(-400) }

  return (
    <motion.li
      className="[perspective:1000px]"
      initial={reduce ? false : { opacity: 0, y: 60, rotateX: 8 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 1, ease: EASE_OUT, delay: (i % 3) * 0.1 }}
    >
      <motion.article
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX: rx, rotateY: ry }}
        className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-graphite/10 bg-arctic p-7 transition-[border-color,box-shadow] duration-500 hover:border-graphite/20 hover:shadow-[0_30px_60px_-30px_rgba(16,18,23,0.25)] md:p-8"
      >
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
        {/* Corner cut echoing the isotype diagonal */}
        <span aria-hidden="true" className="absolute right-0 top-0 h-16 w-16 origin-top-right scale-0 bg-obsidian transition-transform duration-700 ease-[var(--ease-out-expo)] [clip-path:polygon(0_0,100%_0,100%_100%)] group-hover:scale-100" />
        <div className="relative flex items-start justify-between">
          <SolutionIcon id={s.id} />
          <span className="font-display text-sm text-graphite/40 transition-colors duration-500 group-hover:text-arctic">0{i + 1}</span>
        </div>
        <h3 className="relative mt-14 font-display text-[1.4rem] font-semibold leading-tight text-obsidian md:mt-20">{s.title}</h3>
        <p className="relative mt-3 flex-1 text-[0.95rem] leading-relaxed text-graphite/80">{s.body}</p>
        <button
          type="button"
          onClick={() => requestContact(s.title)}
          className="relative mt-8 inline-flex w-fit items-center gap-2 text-sm font-medium text-obsidian after:absolute after:inset-0 after:content-['']"
          aria-label={`Conversar con NEXORA sobre ${s.title}`}
        >
          <span className="relative">
            Descubrir más
            <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-blue transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
          </span>
          <ArrowRight className="h-4 w-4 text-blue transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true" />
        </button>
      </motion.article>
    </motion.li>
  )
}

export function Solutions() {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-title"
      className="relative z-10 rounded-t-[32px] bg-arctic-2 py-24 text-obsidian outline-none md:rounded-t-[56px] md:py-36"
    >
      <div className="grid-lines-light pointer-events-none absolute inset-0 rounded-t-[inherit] [mask-image:linear-gradient(to_bottom,black,transparent_40%)]" />
      <div className="container-x relative">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal><Eyebrow index="02" tone="light">Soluciones</Eyebrow></Reveal>
            <SplitHeading
              id="solutions-title"
              lines={['Tecnología creada', 'en torno a tu negocio.']}
              className="mt-6 font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
              lineClassName={(i) => (i === 1 ? 'text-graphite/45' : '')}
            />
          </div>
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="max-w-sm text-[1.02rem] leading-relaxed text-graphite/80 lg:ml-auto">
              Seis disciplinas, un mismo enfoque: primero entender la operación y después diseñar la tecnología a su medida.
            </p>
          </Reveal>
        </div>
        <ul className="mt-16 grid gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-3 lg:gap-5">
          {SOLUTIONS.map((s, i) => <SolutionCard key={s.id} s={s} i={i} />)}
        </ul>
      </div>
    </section>
  )
}
