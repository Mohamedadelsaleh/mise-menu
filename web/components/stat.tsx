export type StatTone = 'ink' | 'olive' | 'tomato' | 'saffron'

const TONE: Record<StatTone, string> = {
  ink: 'text-ink',
  olive: 'text-olive',
  tomato: 'text-tomato',
  saffron: 'text-saffron',
}

export function Stat({
  label,
  value,
  hint,
  tone = 'ink',
}: {
  label: string
  value: string
  hint?: string
  tone?: StatTone
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="label">{label}</span>
      <span className={`stat-value ${TONE[tone]}`}>{value}</span>
      {hint ? <span className="text-[11px] leading-tight text-soft">{hint}</span> : null}
    </div>
  )
}
