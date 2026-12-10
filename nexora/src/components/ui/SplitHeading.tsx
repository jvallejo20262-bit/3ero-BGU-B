import { motion, useReducedMotion } from 'motion/react'
import { EASE_OUT, VIEWPORT } from '../../animations/motion'

type Props = {
  lines: string[]
  className?: string
  as?: 'h1' | 'h2' | 'h3'
  delay?: number
  /** Animate on mount instead of when scrolled into view */
  immediate?: boolean
  lineClassName?: (i: number) => string
  id?: string
}

/**
 * Editorial heading: each line slides up from behind a mask, staggered.
 * Screen readers get the full sentence once via aria-label.
 */
export function SplitHeading({ lines, className, as = 'h2', delay = 0, immediate, lineClassName, id }: Props) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: VIEWPORT }
  return (
    <Tag
      id={id}
      className={className}
      aria-label={lines.join(' ')}
      initial={reduce ? false : 'hidden'}
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.11, delayChildren: delay } } }}
    >
      {lines.map((l, i) => (
        <span key={i} aria-hidden="true" className="block overflow-hidden pb-[0.08em] -mb-[0.08em] pt-[0.14em] -mt-[0.14em]">
          <motion.span
            className={`block will-change-transform ${lineClassName?.(i) ?? ''}`}
            variants={{
              hidden: { y: '105%' },
              show: { y: '0%', transition: { duration: 1.05, ease: EASE_OUT } },
            }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}
