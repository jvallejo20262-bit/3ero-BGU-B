import type { SolutionId } from '../data/content'

/**
 * Geometric icon set for the six solutions. Built from the isotype's vocabulary:
 * solid blocks, hairlines and diagonals parallel to the N (slope 96/70).
 * One element per icon is Intelligence Blue and moves on card hover (via .group).
 */
const base = 'transition-transform duration-700 ease-[var(--ease-out-expo)]'

export function SolutionIcon({ id }: { id: SolutionId }) {
  return (
    <svg viewBox="0 0 48 48" className="h-12 w-12 overflow-visible" aria-hidden="true">
      {ICONS[id]}
    </svg>
  )
}

const ICONS: Record<SolutionId, React.ReactNode> = {
  software: (
    <>
      <rect x="6" y="10" width="22" height="5" fill="#303640" />
      <rect x="12" y="21.5" width="30" height="5" className={`fill-blue ${base} group-hover:-translate-x-1.5`} />
      <rect x="6" y="33" width="16" height="5" fill="#303640" className={`${base} group-hover:translate-x-2`} />
      <rect x="34" y="10" width="8" height="5" fill="#C5CAD1" />
    </>
  ),
  apps: (
    <>
      <rect x="9" y="5" width="20" height="38" rx="3" fill="none" stroke="#303640" strokeWidth="2.5" />
      <rect x="14" y="12" width="10" height="10" className={`fill-blue ${base} group-hover:translate-x-[18px] group-hover:translate-y-[10px]`} />
      <rect x="33" y="22" width="10" height="10" fill="#C5CAD1" />
      <rect x="14" y="27" width="10" height="3" fill="#303640" />
    </>
  ),
  inventory: (
    <>
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} x={6 + c * 13} y={6 + r * 13} width="10" height="10" fill={r === 1 && c === 1 ? 'transparent' : '#303640'} fillOpacity={r + c > 2 ? 0.35 : 1} />
        )),
      )}
      <rect x="19" y="19" width="10" height="10" className={`fill-blue ${base} group-hover:-translate-y-[13px] group-hover:translate-x-[13px]`} />
    </>
  ),
  ai: (
    <>
      <polygon points="24,4 44,24 24,44 4,24" fill="none" stroke="#303640" strokeWidth="2.5" />
      <polygon points="24,14 34,24 24,34 14,24" fill="#C5CAD1" className={`${base} origin-center [transform-box:fill-box] group-hover:rotate-90`} />
      <circle cx="24" cy="24" r="3.5" className={`fill-blue ${base} origin-center [transform-box:fill-box] group-hover:scale-150`} />
    </>
  ),
  bi: (
    <>
      <rect x="6" y="28" width="7" height="14" fill="#C5CAD1" />
      <rect x="17" y="20" width="7" height="22" fill="#303640" className={`${base} origin-bottom [transform-box:fill-box] group-hover:scale-y-75`} />
      <rect x="28" y="12" width="7" height="30" fill="#303640" />
      <rect x="39" y="6" width="5" height="36" className={`fill-blue ${base} origin-bottom [transform-box:fill-box] scale-y-50 group-hover:scale-y-100`} />
    </>
  ),
  automation: (
    <>
      <polygon points="6,8 16,8 42,40 32,40" fill="#303640" />
      <polygon points="32,8 42,8 42,20" fill="#C5CAD1" />
      <polygon points="6,28 6,40 16,40" fill="#C5CAD1" />
      <circle cx="11" cy="8" r="3.5" className={`fill-blue ${base} group-hover:translate-x-[26px] group-hover:translate-y-[32px]`} />
    </>
  ),
}
