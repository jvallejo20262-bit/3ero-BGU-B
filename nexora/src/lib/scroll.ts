import Lenis from 'lenis'

let lenis: Lenis | null = null

/** Smooth scrolling (disabled automatically when the user prefers reduced motion). */
export function initSmoothScroll() {
  if (typeof window === 'undefined') return () => {}
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.2 })
  let raf = 0
  const loop = (time: number) => {
    lenis?.raf(time)
    raf = requestAnimationFrame(loop)
  }
  raf = requestAnimationFrame(loop)
  return () => {
    cancelAnimationFrame(raf)
    lenis?.destroy()
    lenis = null
  }
}

/** Scroll to a section id and move keyboard focus there for accessibility. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const offset = id === 'home' ? 0 : -72
  if (lenis) lenis.scrollTo(el, { offset })
  else el.scrollIntoView({ behavior: 'auto' })
  history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`)
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

/** Lock/unlock page scroll (mobile menu). */
export function setScrollLocked(locked: boolean) {
  if (lenis) locked ? lenis.stop() : lenis.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
