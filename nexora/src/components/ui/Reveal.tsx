import { motion, useReducedMotion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { fadeUp, VIEWPORT } from '../../animations/motion'

type Props = {
  children: ReactNode
  className?: string
  variants?: Variants
  delay?: number
  as?: 'div' | 'li' | 'p' | 'span'
}

/** Scroll-triggered reveal. With reduced motion, content is shown immediately. */
export function Reveal({ children, className, variants = fadeUp, delay = 0, as = 'div' }: Props) {
  const reduce = useReducedMotion()
  const Comp = motion[as]
  if (reduce) return <Comp className={className}>{children}</Comp>
  return (
    <Comp
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      transition={{ delay }}
    >
      {children}
    </Comp>
  )
}
