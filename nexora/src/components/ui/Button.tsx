import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'

type Props = {
  children: ReactNode
  onClick?: () => void
  href?: string
  variant?: 'primary' | 'ghost' | 'light'
  type?: 'button' | 'submit'
  disabled?: boolean
  icon?: boolean
  className?: string
}

const styles = {
  primary: 'bg-blue text-arctic hover:bg-[#3a60bb] border border-blue',
  ghost: 'border border-titanium/25 text-arctic hover:border-titanium/60 bg-arctic/0 hover:bg-arctic/5',
  light: 'bg-obsidian text-arctic border border-obsidian hover:bg-graphite',
}

/** Magnetic button: follows the cursor a few pixels, arrow slides on hover. */
export function Button({ children, onClick, href, variant = 'primary', type = 'button', disabled, icon = true, className = '' }: Props) {
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 250, damping: 18 })

  const move = (e: MouseEvent<HTMLElement>) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.18)
    y.set((e.clientY - r.top - r.height / 2) * 0.3)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  const cls = `group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-full px-6 text-[0.95rem] font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`
  const inner = (
    <>
      <span className="relative">{children}</span>
      {icon && (
        <span className="relative -mr-1 grid h-5 w-5 place-items-center overflow-hidden" aria-hidden="true">
          <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-translate-y-5 group-hover:translate-x-5" />
          <ArrowUpRight className="absolute h-4 w-4 -translate-x-5 translate-y-5 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      )}
    </>
  )

  if (href)
    return (
      <motion.a href={href} style={{ x, y }} onMouseMove={move} onMouseLeave={leave} className={cls} onClick={(e) => { if (onClick) { e.preventDefault(); onClick() } }}>
        {inner}
      </motion.a>
    )
  return (
    <motion.button type={type} disabled={disabled} style={{ x, y }} onMouseMove={move} onMouseLeave={leave} className={cls} onClick={onClick}>
      {inner}
    </motion.button>
  )
}
