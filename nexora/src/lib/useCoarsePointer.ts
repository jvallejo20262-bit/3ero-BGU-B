import { useEffect, useState } from 'react'

/** True on touch-first devices — hover-only interactions switch to in-view triggers there. */
export function useCoarsePointer() {
  const [coarse, setCoarse] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: none), (pointer: coarse)')
    setCoarse(mq.matches)
    const h = () => setCoarse(mq.matches)
    mq.addEventListener('change', h)
    return () => mq.removeEventListener('change', h)
  }, [])
  return coarse
}
