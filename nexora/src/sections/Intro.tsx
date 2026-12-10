import { motion, useReducedMotion, useScroll, useTransform, type MotionValue, type Variants } from 'motion/react'
import { useRef } from 'react'
import { INTRO } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'
import { useCoarsePointer } from '../lib/useCoarsePointer'

/** Scroll-linked reading: each word brightens as the paragraph passes through the viewport */
function ScrollText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 45%'] })
  const words = text.split(' ')
  if (reduce)
    return <p className="font-display text-[clamp(1.5rem,3.2vw,2.9rem)] font-medium leading-[1.22] tracking-[-0.02em] text-arctic">{text}</p>
  return (
    <p ref={ref} className="font-display text-[clamp(1.5rem,3.2vw,2.9rem)] font-medium leading-[1.22] tracking-[-0.02em]">
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </p>
  )
}
function Word({ children, p, range }: { children: string; p: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(p, range, [0.16, 1])
  return (
    <>
      <motion.span style={{ opacity }} className="text-arctic">{children}</motion.span>{' '}
    </>
  )
}

/* ---------- Pillar glyphs: each one has its own behaviour ---------- */
const draw: Variants = {
  rest: { pathLength: 0, opacity: 0 },
  active: { pathLength: 1, opacity: 1, transition: { duration: 0.8, ease: EASE_OUT } },
}

function InnovationGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true" fill="none">
      <rect x="20" y="20" width="24" height="24" stroke="#C5CAD1" strokeOpacity={0.35} />
      <motion.rect
        x="20" y="20" width="24" height="24" stroke="#F5F6F8"
        style={{ originX: '32px', originY: '32px' }}
        variants={{ rest: { rotate: 0, scale: 1 }, active: { rotate: 45, scale: 0.78, transition: { type: 'spring', stiffness: 160, damping: 14 } } }}
      />
      <motion.circle cx="32" cy="32" r="2.5" fill="#416BCE"
        variants={{ rest: { scale: 0 }, active: { scale: 1, transition: { delay: 0.15, type: 'spring', stiffness: 300, damping: 12 } } }}
        style={{ originX: '32px', originY: '32px' }}
      />
    </svg>
  )
}

const NODES = [[12, 46], [24, 18], [40, 34], [52, 14], [54, 50]] as const
const EDGES = [[0, 1], [1, 2], [2, 3], [2, 4], [0, 2]] as const
function IntelligenceGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true" fill="none">
      {EDGES.map(([a, b], i) => (
        <motion.line key={i} x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} stroke="#C5CAD1"
          variants={{ ...draw, active: { ...(draw.active as object), transition: { duration: 0.5, delay: i * 0.08, ease: EASE_OUT } } }}
        />
      ))}
      {NODES.map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r={3}
          variants={{ rest: { fill: '#303640' }, active: { fill: i === 2 ? '#416BCE' : '#F5F6F8', transition: { delay: 0.1 + i * 0.06 } } }}
          stroke="#C5CAD1" strokeOpacity={0.5}
        />
      ))}
    </svg>
  )
}

function EvolutionGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.rect key={i} x={8 + i * 13} width={9} y={8} height={48} fill={i === 3 ? '#416BCE' : '#C5CAD1'}
          style={{ originY: '56px' }}
          variants={{
            rest: { scaleY: 0.15 + i * 0.05, opacity: 0.35 },
            active: { scaleY: 0.3 + i * 0.23, opacity: 1, transition: { type: 'spring', stiffness: 140, damping: 15, delay: i * 0.07 } },
          }}
        />
      ))}
    </svg>
  )
}

function PrecisionGlyph() {
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true" fill="none">
      <motion.circle cx="32" cy="32" stroke="#C5CAD1"
        variants={{ rest: { r: 24, strokeOpacity: 0.3 }, active: { r: 13, strokeOpacity: 1, transition: { duration: 0.7, ease: EASE_OUT } } }}
      />
      {[[32, 4, 32, 18], [32, 46, 32, 60], [4, 32, 18, 32], [46, 32, 60, 32]].map(([x1, y1, x2, y2], i) => (
        <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F5F6F8"
          variants={{ rest: { opacity: 0.25 }, active: { opacity: 1, transition: { delay: 0.2 } } }}
        />
      ))}
      <motion.circle cx="32" cy="32" r="2" fill="#416BCE"
        variants={{ rest: { x: 7, y: -5 }, active: { x: 0, y: 0, transition: { type: 'spring', stiffness: 200, damping: 12, delay: 0.25 } } }}
      />
    </svg>
  )
}

const GLYPHS = [InnovationGlyph, IntelligenceGlyph, EvolutionGlyph, PrecisionGlyph]

export function Intro() {
  const coarse = useCoarsePointer()
  return (
    <section id="intro" aria-labelledby="intro-title" className="relative py-28 outline-none md:py-40">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal><Eyebrow index="01">{INTRO.eyebrow}</Eyebrow></Reveal>
            <SplitHeading
              id="intro-title"
              lines={['Beyond Technology.', 'Business Evolution.']}
              className="mt-6 font-display text-[clamp(1.9rem,3vw,2.6rem)] font-semibold leading-[1.08]"
              lineClassName={(i) => (i === 1 ? 'text-titanium/60' : '')}
            />
          </div>
          <div className="lg:col-span-8">
            <ScrollText text={INTRO.body} />
          </div>
        </div>

        <motion.ol
          className="mt-24 grid border-t border-titanium/10 sm:grid-cols-2 lg:mt-32 lg:grid-cols-4"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-10% 0px' }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        >
          {INTRO.pillars.map((p, i) => {
            const Glyph = GLYPHS[i]
            return (
              <motion.li
                key={p.n}
                variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE_OUT } } }}
                className="border-b border-titanium/10 sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0"
              >
                <motion.div
                  tabIndex={0}
                  initial="rest"
                  animate="rest"
                  whileHover="active"
                  whileFocus="active"
                  {...(coarse ? { whileInView: 'active', viewport: { amount: 0.8 } } : {})}
                  className="group relative flex h-full min-h-[230px] flex-col justify-between overflow-hidden p-7 outline-none focus-visible:ring-2 focus-visible:ring-blue lg:min-h-[360px]"
                >
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-blue"
                    variants={{ rest: { scaleX: 0 }, active: { scaleX: 1, transition: { duration: 0.6, ease: EASE_OUT } } }}
                  />
                  <div className="flex items-start justify-between">
                    <span className="font-display text-sm text-titanium/50">{p.n}</span>
                    <Glyph />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold">{p.name}</h3>
                    <p className="mt-3 max-w-[22ch] text-sm leading-relaxed text-titanium/70">{p.line}</p>
                  </div>
                </motion.div>
              </motion.li>
            )
          })}
        </motion.ol>
      </div>
    </section>
  )
}
