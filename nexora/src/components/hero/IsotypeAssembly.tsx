import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef } from 'react'
import { ISOTYPE_PIECES, TONE_FILLS, type IsotypePiece } from '../brand/Isotype'
import { EASE_IN_OUT, EASE_OUT } from '../../animations/motion'

/**
 * Hero centrepiece. Narrative sequence, based on the construction sheet of the
 * logo proposal (24-module grid, 6-module columns):
 *   1. The construction grid draws itself
 *   2. The three pieces appear as separate outlines, far apart
 *   3. They travel along the diagonal axis and lock into the N
 *   4. Fill resolves to the official dark-version inks
 * Afterwards each piece answers the cursor at its own depth (layered parallax).
 * The logo itself gets no shadows / effects, per the usage rules.
 */

const START = 0.35 // s — after the navbar enters
const MODULE = 4
const COLS = 25
const ROWS = 24

export function IsotypeAssembly({ className = '' }: { className?: string }) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const rotY = useTransform(mx, [-1, 1], [-9, 9])
  const rotX = useTransform(my, [-1, 1], [7, -7])

  useEffect(() => {
    if (reduce) return
    const fine = window.matchMedia('(pointer: fine)').matches
    if (!fine) return
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1)
      my.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reduce, mx, my])

  const f = TONE_FILLS.dark

  return (
    <div ref={ref} className={`relative [perspective:1200px] ${className}`}>
      <motion.div style={reduce ? undefined : { rotateX: rotX, rotateY: rotY }} className="relative h-full w-full [transform-style:preserve-3d]">
        <svg viewBox="-14 -14 128 124" className="h-full w-full overflow-visible" role="img" aria-label="NEXORA isotype">
          {/* Construction grid */}
          <g aria-hidden="true">
            <motion.rect
              x={0} y={0} width={100} height={96} fill="none" stroke="#C5CAD1" strokeOpacity={0.18} strokeWidth={0.2}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: EASE_IN_OUT, delay: START }}
            />
            {Array.from({ length: COLS - 1 }, (_, i) => (
              <motion.line
                key={`v${i}`} x1={(i + 1) * MODULE} x2={(i + 1) * MODULE} y1={0} y2={96}
                stroke="#C5CAD1" strokeWidth={0.12}
                initial={reduce ? { opacity: 0.08 } : { pathLength: 0, opacity: 0.14 }}
                animate={{ pathLength: 1, opacity: 0.08 }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: START + 0.1 + i * 0.018 }}
              />
            ))}
            {Array.from({ length: ROWS - 1 }, (_, i) => (
              <motion.line
                key={`h${i}`} y1={(i + 1) * MODULE} y2={(i + 1) * MODULE} x1={0} x2={100}
                stroke="#C5CAD1" strokeWidth={0.12}
                initial={reduce ? { opacity: 0.08 } : { pathLength: 0, opacity: 0.14 }}
                animate={{ pathLength: 1, opacity: 0.08 }}
                transition={{ duration: 0.9, ease: EASE_OUT, delay: START + 0.15 + i * 0.018 }}
              />
            ))}
            {/* Dimension annotations from the construction sheet */}
            <motion.g
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: START + 2.1 }}
              fill="#C5CAD1" fillOpacity={0.55} fontSize={2.6} fontFamily="Inter Variable, Inter, sans-serif" letterSpacing={0.3}
            >
              <line x1={-6} x2={-6} y1={0} y2={96} stroke="#416BCE" strokeWidth={0.3} />
              <line x1={-7.5} x2={-4.5} y1={0} y2={0} stroke="#416BCE" strokeWidth={0.3} />
              <line x1={-7.5} x2={-4.5} y1={96} y2={96} stroke="#416BCE" strokeWidth={0.3} />
              <text x={-9} y={48} transform="rotate(-90 -9 48)" textAnchor="middle">24 MODULES</text>
              <line x1={0} x2={24} y1={102} y2={102} stroke="#416BCE" strokeWidth={0.3} />
              <line x1={0} x2={0} y1={100.5} y2={103.5} stroke="#416BCE" strokeWidth={0.3} />
              <line x1={24} x2={24} y1={100.5} y2={103.5} stroke="#416BCE" strokeWidth={0.3} />
              <text x={12} y={107.5} textAnchor="middle">6 MODULES</text>
              <text x={100} y={107.5} textAnchor="end" fillOpacity={0.4}>NEXORA · ISOTYPE v1.0</text>
            </motion.g>
          </g>

          {ISOTYPE_PIECES.map((p, i) => (
            <Piece key={p.id} piece={p} index={i} fill={p.id === 'diagonal' ? f.diagonal : f.column} mx={mx} my={my} reduce={!!reduce} />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}

/** Depth per piece: diagonal floats "in front", columns behind, in opposite directions */
const DEPTH: Record<IsotypePiece['id'], number> = { 'column-left': -2.2, diagonal: 3.2, 'column-right': -2.2 }

function Piece({ piece, index, fill, mx, my, reduce }: {
  piece: IsotypePiece; index: number; fill: string; mx: MotionValue<number>; my: MotionValue<number>; reduce: boolean
}) {
  const d = DEPTH[piece.id]
  const px = useTransform(mx, (v) => v * d)
  const py = useTransform(my, (v) => v * d)
  const t0 = START + 0.5 + index * 0.12
  return (
    <motion.g style={reduce ? undefined : { x: px, y: py }}>
      {/* Outline that leads the piece in */}
      <motion.polygon
        points={piece.points}
        fill="none"
        stroke="#C5CAD1"
        strokeWidth={0.35}
        initial={reduce ? { opacity: 0 } : { pathLength: 0, opacity: 0, x: piece.from.x, y: piece.from.y }}
        animate={reduce ? { opacity: 0 } : { pathLength: 1, opacity: [0, 0.9, 0.9, 0], x: 0, y: 0 }}
        transition={{
          pathLength: { duration: 0.9, ease: EASE_OUT, delay: t0 },
          opacity: { duration: 1.9, times: [0, 0.2, 0.75, 1], delay: t0 },
          x: { duration: 1.25, ease: EASE_IN_OUT, delay: t0 + 0.45 },
          y: { duration: 1.25, ease: EASE_IN_OUT, delay: t0 + 0.45 },
        }}
      />
      <motion.polygon
        points={piece.points}
        fill={fill}
        initial={reduce ? false : { opacity: 0, x: piece.from.x, y: piece.from.y }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{
          opacity: { duration: 0.7, ease: 'easeOut', delay: t0 + 1.2 },
          x: { duration: 1.25, ease: EASE_IN_OUT, delay: t0 + 0.45 },
          y: { duration: 1.25, ease: EASE_IN_OUT, delay: t0 + 0.45 },
        }}
      />
    </motion.g>
  )
}
