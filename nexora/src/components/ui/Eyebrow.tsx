type Props = { index?: string; children: string; tone?: 'dark' | 'light'; className?: string }

/** Section label: "02 / SOLUTIONS" with a short accent rule */
export function Eyebrow({ index, children, tone = 'dark', className = '' }: Props) {
  return (
    <p className={`eyebrow flex items-center gap-3 ${tone === 'dark' ? 'text-titanium/70' : 'text-graphite/70'} ${className}`}>
      {index && <span className="text-blue">{index}</span>}
      <span aria-hidden="true" className={`h-px w-8 ${tone === 'dark' ? 'bg-titanium/30' : 'bg-graphite/30'}`} />
      {children}
    </p>
  )
}
