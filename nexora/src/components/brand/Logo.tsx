import { Isotype, TONE_FILLS, type IsotypeTone } from './Isotype'

type Props = {
  className?: string
  tone?: IsotypeTone
  /** Lockup with "TECHNOLOGY GROUP" descriptor (corporate / institutional use) */
  descriptor?: boolean
}

/**
 * Horizontal lockup — Propuesta v1.0 (pending approval).
 * Sizing is driven by font-size: 1em = isotype height. Every ratio below is
 * proportional to it, so the lockup always scales uniformly (never stretch).
 * Wordmark: Sora SemiBold, tracking +80.
 * Minimum on-screen size of the main logo: 120 px wide.
 */
export function Logo({ className = '', tone = 'dark', descriptor = false }: Props) {
  const f = TONE_FILLS[tone]
  return (
    <span className={`inline-flex items-center leading-none ${className}`} style={{ gap: '0.42em' }}>
      <Isotype className="h-[1em] w-[1.0417em] shrink-0" tone={tone} title="" />
      <span className="flex flex-col" aria-hidden="true">
        <span
          className="font-display font-semibold"
          style={{ fontSize: '1.02em', letterSpacing: '0.08em', color: f.word, lineHeight: 0.8 }}
        >
          NEXORA
        </span>
        {descriptor && (
          <span
            className="font-sans font-medium"
            style={{
              fontSize: '0.235em',
              letterSpacing: '0.36em',
              marginTop: '0.9em',
              color: tone === 'dark' ? '#C5CAD1' : f.word,
            }}
          >
            TECHNOLOGY GROUP
          </span>
        )}
      </span>
      <span className="sr-only">NEXORA{descriptor ? ' Technology Group' : ''}</span>
    </span>
  )
}
