import { motion, useReducedMotion } from 'motion/react'
import { ArrowUp } from 'lucide-react'
import { NAV_LINKS, PRODUCTS, SLOGAN, SOLUTIONS } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { scrollToId } from '../lib/scroll'
import { requestContact } from '../lib/interest'
import { Logo } from './brand/Logo'

/** Social profiles are not set up yet: placeholders render as disabled items, not dead links. */
const SOCIAL = ['LinkedIn', 'Instagram', 'X', 'YouTube']

export function Footer() {
  const reduce = useReducedMotion()
  const link = 'text-sm text-titanium/65 transition-colors hover:text-arctic'
  return (
    <footer className="relative overflow-hidden border-t border-titanium/10 bg-obsidian pt-20" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">Pie de página</h2>
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="text-[34px]"><Logo descriptor /></span>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-titanium/65">{SLOGAN}</p>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Redes sociales (próximamente)">
              {SOCIAL.map((s) => (
                <li key={s}>
                  <span className="inline-flex cursor-default items-center rounded-full border border-titanium/12 px-3 py-1.5 text-xs text-titanium/45" title={`${s} — próximamente`}>
                    {s}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <nav className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8" aria-label="Pie de página">
            <div>
              <h3 className="eyebrow text-titanium/45">Navegación</h3>
              <ul className="mt-5 space-y-3">
                {NAV_LINKS.map((l) => (
                  <li key={l.id}><a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); scrollToId(l.id) }} className={link}>{l.label}</a></li>
                ))}
              </ul>
            </div>
            <div className="sm:col-span-1">
              <h3 className="eyebrow text-titanium/45">Soluciones</h3>
              <ul className="mt-5 space-y-3">
                {SOLUTIONS.map((s) => (
                  <li key={s.id}><button type="button" onClick={() => requestContact(s.title)} className={`${link} text-left`}>{s.title}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow text-titanium/45">Productos</h3>
              <ul className="mt-5 space-y-3">
                {PRODUCTS.map((p) => (
                  <li key={p.id}><a href="#products" onClick={(e) => { e.preventDefault(); scrollToId('products') }} className={link}>{p.name}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow text-titanium/45">Contacto</h3>
              <ul className="mt-5 space-y-3">
                <li><a href="#contact" onClick={(e) => { e.preventDefault(); scrollToId('contact') }} className={link}>Iniciar una conversación</a></li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Oversized wordmark — the logo's own type, revealed from below */}
        <div className="mt-20 overflow-hidden" aria-hidden="true">
          <motion.p initial={reduce ? false : { y: '60%', opacity: 0 }} whileInView={{ y: '0%', opacity: 1 }} viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE_OUT }}
            className="select-none text-center font-display text-[15vw] font-semibold leading-[0.8] tracking-[0.04em] text-titanium/[0.07] xl:text-[14rem]">
            NEXORA
          </motion.p>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-titanium/10 py-7 text-xs text-titanium/50 sm:flex-row sm:items-center">
          <p>© 2026 NEXORA Technology Group. Todos los derechos reservados.</p>
          <button type="button" onClick={() => scrollToId('home')} className="group inline-flex items-center gap-2 hover:text-arctic">
            Volver arriba
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  )
}
