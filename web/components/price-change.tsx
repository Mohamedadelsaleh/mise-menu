export function PriceChange({ pct, since }: { pct: number; since?: string }) {
  const flat = Math.abs(pct) < 0.5
  const up = pct > 0
  const cls = flat ? 'bg-bone text-soft' : up ? 'bg-tomato/15 text-tomato' : 'bg-olive/15 text-olive'
  return (
    <span className={`pill ${cls}`} data-testid="price-change">
      {flat ? 'flat' : `${up ? '+' : ''}${pct.toFixed(1)}%`}
      {since ? <span className="font-normal normal-case tracking-normal text-soft">since {since}</span> : null}
    </span>
  )
}
