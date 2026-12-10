import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { CTA_TALK, NAV_LINKS, SLOGAN } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { scrollToId, setScrollLocked } from '../lib/scroll'
import { Logo } from './brand/Logo'
import { Button } from './ui/Button'

/** Sections tracked for the active-link indicator */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

const SECTION_IDS = ['home', 'intro', 'solutions', 'products', 'connected', 'why', 'about', 'contact'] as const
const SECTION_TO_NAV: Record<string, string> = {
  home: 'home', intro: 'home', solutions: 'solutions', products: 'products', connected: 'products',
  why: 'about', about: 'about', contact: 'contact',
}

export function Navbar() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const active = SECTION_TO_NAV[useActiveSection(SECTION_IDS)]

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 24)
    // Hide while reading downwards, reveal on any upward intent
    setHidden(!open && y > 640 && y > prev + 4)
    if (y < prev - 4) setHidden(false)
  })

  useEffect(() => {
    setScrollLocked(open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    // allow the menu to start closing before scrolling
    setTimeout(() => scrollToId(id), open ? 250 : 0)
  }

  return (
    <>
      <motion.header
        initial={reduce ? false : { y: -40, opacity: 0 }}
        animate={{ y: hidden ? -100 : 0, opacity: 1 }}
        transition={{ duration: hidden ? 0.35 : 0.8, ease: EASE_OUT, delay: hidden ? 0 : 0.2 }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={`transition-[background-color,border-color,backdrop-filter] duration-500 ${
            solid || open
              ? 'border-b border-titanium/10 bg-obsidian/90 backdrop-blur-xl backdrop-saturate-150'
              : 'border-b border-transparent bg-transparent'
          }`}
        >
          <nav aria-label="Principal" className="container-x flex h-[72px] items-center justify-between">
            <a
              href="#home"
              onClick={(e) => { e.preventDefault(); go('home') }}
              className="relative z-10 -m-2 rounded p-2 text-[22px] sm:text-[26px]"
              aria-label="NEXORA — volver al inicio"
            >
              <Logo />
            </a>

            <ul className="hidden items-center gap-1 rounded-full border border-titanium/10 bg-obsidian-2/40 p-1 lg:flex">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => { e.preventDefault(); go(l.id) }}
                    aria-current={active === l.id ? 'true' : undefined}
                    className={`relative block rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                      active === l.id ? 'text-arctic' : 'text-titanium/70 hover:text-arctic'
                    }`}
                  >
                    {active === l.id && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-arctic/[0.08] ring-1 ring-titanium/15"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-3">
              <div className="hidden md:block">
                <Button onClick={() => go('contact')} className="!min-h-10 !px-5 text-sm">{CTA_TALK}</Button>
              </div>
              <button
                type="button"
                className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-titanium/20 lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
                onClick={() => setOpen((o) => !o)}
              >
                <span className="relative block h-3 w-5">
                  <span className={`absolute left-0 h-px w-5 bg-arctic transition-all duration-500 ease-[var(--ease-out-expo)] ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                  <span className={`absolute left-0 h-px w-5 bg-arctic transition-all duration-500 ease-[var(--ease-out-expo)] ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            className="fixed inset-0 z-40 flex flex-col bg-obsidian lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
            <motion.ul
              className="container-x relative mt-28 flex flex-col"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } } }}
            >
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.id}
                  className="overflow-hidden border-b border-titanium/10"
                  variants={{ hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } } }}
                >
                  <a
                    href={`#${l.id}`}
                    onClick={(e) => { e.preventDefault(); go(l.id) }}
                    className="flex items-baseline justify-between py-5 font-display text-4xl font-medium tracking-tight sm:text-5xl"
                  >
                    {l.label}
                    <span className="font-sans text-xs tracking-[0.2em] text-titanium/50">0{i + 1}</span>
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <motion.div
              className="container-x relative mt-auto flex flex-col gap-6 pb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
            >
              <Button onClick={() => go('contact')} className="w-full">{CTA_TALK}</Button>
              <p className="text-sm text-titanium/60">{SLOGAN}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
