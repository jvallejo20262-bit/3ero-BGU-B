import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { PRODUCTS, PRODUCTS_INTEREST, type ProductId } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { requestContact } from '../lib/interest'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'
import { Button } from '../components/ui/Button'
import { MOCKUPS } from '../components/products/Mockups'

const CYCLE = 7000

/** Product mark: the isotype's column + diagonal language, one variation per line */
function ProductMark({ id, active }: { id: ProductId; active: boolean }) {
  const fill = active ? '#F5F6F8' : '#C5CAD1'
  const accent = active ? '#416BCE' : '#303640'
  const marks: Record<ProductId, React.ReactNode> = {
    inventory: (<><rect x="2" y="2" width="9" height="9" fill={fill} /><rect x="13" y="2" width="9" height="9" fill={accent} /><rect x="2" y="13" width="9" height="9" fill={accent} /><rect x="13" y="13" width="9" height="9" fill={fill} /></>),
    mobile: (<><rect x="6" y="1" width="12" height="22" rx="2.5" fill="none" stroke={fill} strokeWidth="2" /><rect x="10" y="17" width="4" height="2" fill={accent} /></>),
    intelligence: (<><rect x="2" y="14" width="5" height="8" fill={fill} /><rect x="9.5" y="8" width="5" height="14" fill={fill} /><rect x="17" y="2" width="5" height="20" fill={accent} /></>),
    ai: (<><polygon points="2,2 9,2 22,22 15,22" fill={fill} /><circle cx="18" cy="6" r="3.2" fill={accent} /><circle cx="6" cy="18" r="3.2" fill={accent} /></>),
  }
  return <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0 transition-colors" aria-hidden="true">{marks[id]}</svg>
}

export function Products() {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [touched, setTouched] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { amount: 0.4 })
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const autoplay = !reduce && inView && !paused && !touched
  const active = PRODUCTS[index]
  const Mock = MOCKUPS[active.id]

  useEffect(() => {
    if (!autoplay) return
    const t = setTimeout(() => setIndex((i) => (i + 1) % PRODUCTS.length), CYCLE)
    return () => clearTimeout(t)
  }, [autoplay, index])

  const select = (i: number) => { setTouched(true); setIndex(i) }
  const onKey = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const n = (index + d + PRODUCTS.length) % PRODUCTS.length
    select(n)
    tabs.current[n]?.focus()
  }

  return (
    <section id="products" aria-labelledby="products-title" className="relative z-10 overflow-hidden bg-obsidian py-24 outline-none md:py-36">
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
      <div className="container-x relative">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal><Eyebrow index="03">Productos · Ecosistema NEXORA</Eyebrow></Reveal>
            <SplitHeading
              id="products-title"
              lines={['Un ecosistema.', 'Múltiples posibilidades.']}
              className="mt-6 font-display text-[clamp(2.2rem,5.4vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
              lineClassName={(i) => (i === 1 ? 'text-titanium/45' : '')}
            />
          </div>
          <Reveal className="lg:col-span-4" delay={0.2}>
            <p className="max-w-sm text-[1.02rem] leading-relaxed text-titanium/75 lg:ml-auto">
              Tecnología conectada, diseñada para simplificar, optimizar y transformar las operaciones empresariales.
            </p>
          </Reveal>
        </div>

        <div
          ref={stageRef}
          className="mt-16 grid gap-6 md:mt-20 lg:grid-cols-12 lg:gap-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Product list (tabs) */}
          <div role="tablist" aria-label="Productos NEXORA" aria-orientation="vertical" onKeyDown={onKey}
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:col-span-4 lg:flex-col lg:overflow-visible lg:pb-0">
            {PRODUCTS.map((p, i) => {
              const on = i === index
              return (
                <button
                  key={p.id}
                  ref={(el) => { tabs.current[i] = el }}
                  role="tab"
                  id={`tab-${p.id}`}
                  aria-selected={on}
                  aria-controls="product-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  className={`group relative min-w-[230px] shrink-0 overflow-hidden rounded-2xl border p-5 text-left transition-colors duration-500 lg:min-w-0 ${
                    on ? 'border-titanium/25 bg-obsidian-3' : 'border-titanium/10 hover:border-titanium/20 hover:bg-obsidian-2'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ProductMark id={p.id} active={on} />
                    <span className={`font-display text-[0.95rem] font-semibold tracking-[0.06em] ${on ? 'text-arctic' : 'text-titanium/70'}`}>{p.name}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_OUT }} className="overflow-hidden">
                        <p className="pt-3 text-sm leading-relaxed text-titanium/75">{p.body}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-titanium/15 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-titanium/70">
                    <span className="h-1 w-1 rounded-full bg-blue" /> {p.status}
                  </span>
                  {/* autoplay progress */}
                  {on && (
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-titanium/10">
                      <motion.span key={`${index}-${autoplay}`} className="block h-full origin-left bg-blue"
                        initial={{ scaleX: 0 }} animate={{ scaleX: autoplay ? 1 : 0 }}
                        transition={{ duration: autoplay ? CYCLE / 1000 : 0.3, ease: 'linear' }} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Interface concept */}
          <div className="lg:col-span-8">
            <div id="product-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`}
              className="relative overflow-hidden rounded-[28px] border border-titanium/10 bg-[radial-gradient(ellipse_at_top_right,rgba(65,107,206,0.14),transparent_60%)] p-4 sm:p-8">
              <div className="relative h-[440px] sm:h-[480px]">
                <AnimatePresence mode="wait">
                  <motion.div key={active.id} className="absolute inset-0"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98, filter: 'blur(6px)' }}
                    transition={{ duration: 0.55, ease: EASE_OUT }}>
                    <Mock />
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="mt-6 flex flex-col gap-4 border-t border-titanium/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-display text-lg font-semibold">{active.name}</p>
                  <p className="mt-1 text-xs text-titanium/50">Concepto de interfaz · datos ilustrativos · en desarrollo</p>
                </div>
                <Button variant="ghost" onClick={() => requestContact(PRODUCTS_INTEREST)}>Saber más</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
