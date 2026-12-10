import { motion, useReducedMotion } from 'motion/react'
import { ABOUT } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'

/**
 * "International vision" visual: a wireframe sphere whose meridians turn slowly,
 * with connection arcs between nodes. Pure SVG, transform/opacity only.
 */
function Globe() {
  const reduce = useReducedMotion()
  const meridians = [0, 1, 2, 3, 4, 5]
  const nodes = [[70, 92], [150, 70], [132, 150], [92, 160], [176, 118]]
  return (
    <svg viewBox="0 0 240 240" className="h-full w-full" aria-hidden="true" fill="none">
      <circle cx="120" cy="120" r="96" stroke="#C5CAD1" strokeOpacity="0.25" />
      {[-60, -30, 0, 30, 60].map((y) => {
        const ry = Math.sqrt(96 * 96 - y * y)
        return <ellipse key={y} cx="120" cy={120 + y} rx={ry} ry={ry * 0.16} stroke="#C5CAD1" strokeOpacity="0.12" />
      })}
      {meridians.map((m) => (
        <motion.ellipse key={m} cx="120" cy="120" ry="96" stroke="#C5CAD1" strokeOpacity="0.16"
          initial={{ rx: Math.abs(Math.cos((m / 6) * Math.PI)) * 96 }}
          animate={reduce ? undefined : { rx: [0, 1, 2, 3, 4, 5, 6].map((k) => Math.abs(Math.cos(((m + k) / 6) * Math.PI)) * 96) }}
          transition={{ duration: 24, repeat: Infinity, ease: 'linear' }} />
      ))}
      {[[0, 1], [1, 4], [2, 3], [0, 3], [1, 2]].map(([a, b], i) => {
        const [x1, y1] = nodes[a], [x2, y2] = nodes[b]
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 26
        return (
          <motion.path key={i} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} stroke="#416BCE" strokeWidth="1"
            initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 0.8 }} viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.3 + i * 0.2 }} />
        )
      })}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          {!reduce && (
            <motion.circle cx={x} cy={y} r="3" stroke="#416BCE" animate={{ r: [3, 11], opacity: [0.7, 0] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.5, ease: 'easeOut' }} />
          )}
          <circle cx={x} cy={y} r="3" fill="#F5F6F8" />
        </g>
      ))}
    </svg>
  )
}

const WORDS = ['Software', 'SaaS', 'Automation', 'Artificial Intelligence', 'Business Intelligence', 'Applications']

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-obsidian pt-24 outline-none md:pt-36">
      <div className="container-x grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal><Eyebrow index="06">About NEXORA</Eyebrow></Reveal>
          <SplitHeading id="about-title" lines={['Building', 'What Comes Next.']}
            className="mt-6 font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
            lineClassName={(i) => (i === 1 ? 'text-titanium-gradient' : '')} />
          <div className="mt-8 space-y-5">
            {ABOUT.body.map((p, i) => (
              <Reveal key={i} delay={0.1 + i * 0.1}>
                <p className={`max-w-xl leading-relaxed ${i === 0 ? 'text-[1.2rem] text-arctic' : 'text-[1.02rem] text-titanium/75'}`}>{p}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="relative mx-auto aspect-square w-full max-w-[480px] lg:col-span-6" delay={0.15}>
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(65,107,206,0.16),transparent_65%)]" />
          <Globe />
        </Reveal>
      </div>

      <div className="container-x mt-20">
        <motion.ul className="grid border-t border-titanium/10 sm:grid-cols-2 lg:grid-cols-5"
          initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10% 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}>
          {ABOUT.traits.map((t) => (
            <motion.li key={t.k} className="group border-b border-titanium/10 py-7 pr-6 lg:border-b-0"
              variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } } }}>
              <span className="mb-4 block h-1.5 w-1.5 bg-titanium/40 transition-all duration-500 group-hover:w-8 group-hover:bg-blue" />
              <h3 className="font-display text-base font-semibold">{t.k}</h3>
              <p className="mt-2 text-sm text-titanium/65">{t.v}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* Capability marquee */}
      <div className="mt-20 overflow-hidden border-y border-titanium/10 py-8 md:mt-28" aria-hidden="true">
        <div className="flex w-max motion-safe:animate-[marquee_40s_linear_infinite]">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {WORDS.map((w) => (
                <span key={w} className="flex items-center gap-10 pr-10 font-display text-[clamp(2rem,5vw,4.2rem)] font-semibold tracking-[-0.03em] text-titanium/[0.13]">
                  {w}
                  <svg viewBox="0 0 100 96" className="h-[0.5em] w-[0.5em]"><polygon points="0,0 30,0 100,96 70,96" fill="#416BCE" /></svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
