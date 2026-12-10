import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { HERO, SOLUTIONS } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { scrollToId } from '../lib/scroll'
import { ConnectionField } from '../components/hero/ConnectionField'
import { IsotypeAssembly } from '../components/hero/IsotypeAssembly'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Button } from '../components/ui/Button'

const WORD = 'NEXORA'.split('')
const T_WORD = 2.35 // wordmark follows the assembled N
const T_TEXT = 2.0

export function Hero() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 160])
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.86])
  const textY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const appear = (delay: number, y = 18) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, ease: EASE_OUT, delay },
        }

  return (
    <section id="home" ref={ref} aria-label="Introduction" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden outline-none">
      {/* Atmosphere: grid + connection field + a single restrained glow */}
      <div className="grid-lines noise-mask pointer-events-none absolute inset-0 -z-10" />
      <ConnectionField className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-80" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 h-[60vmax] w-[60vmax] rounded-full opacity-[0.16] blur-3xl max-lg:left-1/2 max-lg:top-[10%] max-lg:-translate-x-1/2 lg:right-[-10vmax] lg:top-[5%]"
        style={{ background: 'radial-gradient(circle, #416BCE 0%, transparent 62%)' }}
      />

      <div className="container-x relative flex flex-1 flex-col pt-[96px] lg:pt-[72px]">
        <div className="grid flex-1 items-center gap-y-6 lg:grid-cols-12 lg:gap-x-10">
          {/* Isotype stage — first on mobile, right on desktop */}
          <motion.div
            style={reduce ? undefined : { y: stageY, scale: stageScale, opacity: fade }}
            className="relative order-1 mx-auto w-[min(64vw,300px)] lg:order-2 lg:col-span-5 lg:w-full lg:max-w-[520px]"
          >
            <IsotypeAssembly className="aspect-[128/124] w-full" />
            {/* Wordmark arrives once the N is built */}
            <div className="mt-2 flex flex-col items-center lg:mt-4" aria-hidden="true">
              <div className="flex overflow-hidden font-display text-[clamp(1.25rem,2.4vw,2.1rem)] font-semibold tracking-[0.08em] text-arctic">
                {WORD.map((c, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    initial={reduce ? false : { y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{ duration: 0.9, ease: EASE_OUT, delay: T_WORD + i * 0.05 }}
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
              <motion.span
                className="mt-1.5 text-[clamp(0.5rem,0.7vw,0.62rem)] font-medium tracking-[0.42em] text-titanium/80"
                initial={reduce ? false : { opacity: 0, letterSpacing: '0.9em' }}
                animate={{ opacity: 1, letterSpacing: '0.42em' }}
                transition={{ duration: 1.4, ease: EASE_OUT, delay: T_WORD + 0.35 }}
              >
                TECHNOLOGY GROUP
              </motion.span>
            </div>
          </motion.div>

          {/* Copy */}
          <motion.div style={reduce ? undefined : { y: textY }} className="order-2 lg:order-1 lg:col-span-7">
            <motion.p {...appear(T_TEXT - 0.3)} className="eyebrow mb-6 flex items-center gap-3 text-titanium/70 max-lg:justify-center max-sm:gap-2 max-sm:text-[0.62rem] max-sm:tracking-[0.12em]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-blue" />
              </span>
              {HERO.eyebrow}
            </motion.p>

            <SplitHeading
              as="h1"
              immediate
              delay={T_TEXT}
              lines={HERO.title.map((l) => l.toUpperCase())}
              className="font-display text-[clamp(2.3rem,5.6vw,5.4rem)] font-semibold leading-[0.98] tracking-[-0.035em] max-lg:text-center"
              lineClassName={(i) => (i === 2 ? 'text-titanium-gradient' : 'text-arctic')}
            />

            <motion.p
              {...appear(T_TEXT + 0.55)}
              className="mt-7 max-w-[34rem] text-[clamp(1rem,1.25vw,1.15rem)] leading-relaxed text-titanium/80 max-lg:mx-auto max-lg:text-center"
            >
              {HERO.subtitle}
            </motion.p>

            <motion.div {...appear(T_TEXT + 0.7)} className="mt-9 flex flex-col gap-3 sm:flex-row max-lg:items-center max-lg:justify-center">
              <Button onClick={() => scrollToId('solutions')} className="max-sm:w-full">{HERO.primary}</Button>
              <Button variant="ghost" onClick={() => scrollToId('contact')} className="max-sm:w-full">{HERO.secondary}</Button>
            </motion.div>
          </motion.div>
        </div>

        {/* Footer rail: capabilities + scroll cue */}
        <motion.div
          {...appear(T_TEXT + 1, 0)}
          className="mt-12 flex items-center justify-between gap-6 border-t border-titanium/10 py-5 text-xs text-titanium/60"
        >
          <ul className="hidden flex-wrap gap-x-6 gap-y-2 md:flex" aria-label="Capabilities">
            {SOLUTIONS.map((s) => (
              <li key={s.id} className="tracking-wide">{s.title.replace(' Development', '').replace(' & Operations Management', '')}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => scrollToId('intro')}
            className="group flex items-center gap-3 tracking-[0.2em] uppercase max-md:mx-auto"
          >
            Scroll
            <span className="relative block h-8 w-px overflow-hidden bg-titanium/20">
              <span className="absolute inset-x-0 top-0 h-1/2 bg-arctic motion-safe:animate-[scrollcue_2s_ease-in-out_infinite]" />
            </span>
          </button>
        </motion.div>
      </div>
    </section>
  )
}
