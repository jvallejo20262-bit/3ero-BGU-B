/**
 * NEXORA isotype — from "NEXORA-Propuesta-Logo-v1.pdf" (Propuesta v1.0, Dec 2026).
 *
 * STATUS: proposal pending approval — not a final master artwork.
 * Geometry was extracted directly from the PDF vectors and normalized to a
 * 100 × 96 grid (24 modules × 4 units tall). Do not stretch, rotate,
 * add shadows/effects or rearrange pieces (see "Usos incorrectos").
 *
 *   - Column: 6 modules (24 units) wide
 *   - Diagonal: 30 units wide, rising left→right; column cuts run parallel to it
 *
 * When the approved master arrives, update ISOTYPE_PIECES only — every logo
 * usage, including the hero assembly animation, reads from here.
 */
export const ISOTYPE_VIEWBOX = '0 0 100 96'
export const ISOTYPE_RATIO = 100 / 96

export type PieceId = 'column-left' | 'diagonal' | 'column-right'

export type IsotypePiece = {
  id: PieceId
  points: string
  /** Start offset (viewBox units) for the hero assembly animation */
  from: { x: number; y: number }
}

export const ISOTYPE_PIECES: IsotypePiece[] = [
  { id: 'column-left', points: '0,96 24,96 24,44.8 0,11.88', from: { x: -30, y: 22 } },
  { id: 'diagonal', points: '0,0 30,0 100,96 70,96', from: { x: -18, y: -30 } },
  { id: 'column-right', points: '100,0 76,0 76,51.21 100,84.12', from: { x: 30, y: -22 } },
]

/** Official color application (Propuesta v1.0, page 05). Flat inks only — no gradients. */
export type IsotypeTone = 'dark' | 'light' | 'mono-dark' | 'mono-light'

export const TONE_FILLS: Record<IsotypeTone, { column: string; diagonal: string; word: string }> = {
  // On Obsidian Black: columns Titanium Silver · diagonal and wordmark Arctic White
  dark: { column: '#C5CAD1', diagonal: '#F5F6F8', word: '#F5F6F8' },
  // On Arctic White: columns Graphite · diagonal and wordmark Obsidian Black
  light: { column: '#303640', diagonal: '#101217', word: '#101217' },
  // One ink, for print / stamps
  'mono-dark': { column: '#101217', diagonal: '#101217', word: '#101217' },
  // Inverted one ink, for Graphite or dark photography
  'mono-light': { column: '#F5F6F8', diagonal: '#F5F6F8', word: '#F5F6F8' },
}

type Props = {
  className?: string
  tone?: IsotypeTone
  /** Accessible name. Pass '' when decorative (e.g. next to the wordmark). */
  title?: string
}

export function Isotype({ className, tone = 'dark', title = 'NEXORA' }: Props) {
  const f = TONE_FILLS[tone]
  return (
    <svg
      viewBox={ISOTYPE_VIEWBOX}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {ISOTYPE_PIECES.map((p) => (
        <polygon key={p.id} points={p.points} fill={p.id === 'diagonal' ? f.diagonal : f.column} />
      ))}
    </svg>
  )
}
