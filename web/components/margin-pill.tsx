export function marginTone(pct: number): 'olive' | 'saffron' | 'tomato' {
  if (pct >= 65) return 'olive'
  if (pct >= 50) return 'saffron'
  return 'tomato'
}

const CLASSES = {
  olive: 'bg-olive/15 text-olive',
  saffron: 'bg-saffron/25 text-[#7a5a00]',
  tomato: 'bg-tomato/15 text-tomato',
}

export function MarginPill({ pct, label }: { pct: number; label?: string }) {
  const tone = marginTone(pct)
  return (
    <span className={`pill ${CLASSES[tone]}`} data-testid="margin-pill">
      {pct.toFixed(1)}%
      {label ? <span className="font-normal normal-case tracking-normal text-soft">{label}</span> : null}
    </span>
  )
}
