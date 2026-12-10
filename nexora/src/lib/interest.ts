/**
 * Tiny event channel so "Learn more" / "Discuss" links anywhere on the page can
 * pre-select the topic in the contact form before scrolling to it.
 */
import { scrollToId } from './scroll'

const EVENT = 'nexora:interest'

export function requestContact(interest?: string) {
  if (interest) window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: interest }))
  scrollToId('contact')
}

export function onInterest(cb: (interest: string) => void) {
  const h = (e: Event) => cb((e as CustomEvent<string>).detail)
  window.addEventListener(EVENT, h)
  return () => window.removeEventListener(EVENT, h)
}
